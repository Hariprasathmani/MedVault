package com.medvault.backend.controllers;

import com.medvault.backend.dto.ApiResponse;
import com.medvault.backend.models.AuditLog;
import com.medvault.backend.models.MedicalRecord;
import com.medvault.backend.models.PatientProfile;
import com.medvault.backend.models.RecordAccess;
import com.medvault.backend.models.User;
import com.medvault.backend.repository.AuditLogRepository;
import com.medvault.backend.repository.MedicalRecordRepository;
import com.medvault.backend.repository.PatientProfileRepository;
import com.medvault.backend.repository.RecordAccessRepository;
import com.medvault.backend.repository.UserRepository;
import com.medvault.backend.service.FileEncryptionService;
import com.medvault.backend.service.FileValidationService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.util.StringUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/records")
public class RecordController {

    private static final Logger logger = LoggerFactory.getLogger(RecordController.class);

    @Autowired
    MedicalRecordRepository recordRepository;

    @Autowired
    RecordAccessRepository accessRepository;

    @Autowired
    AuditLogRepository auditRepository;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PatientProfileRepository patientProfileRepository;

    @Autowired
    FileEncryptionService fileEncryptionService;

    @Autowired
    FileValidationService fileValidationService;

    @Value("${file.upload-dir:./uploads}")
    private String uploadDir;

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String currentPrincipalName = authentication.getName();

        return userRepository.findByEmail(currentPrincipalName)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private void logAction(User user, String action, Long targetId) {
        AuditLog log = new AuditLog();
        log.setUser(user);
        log.setAction(action);
        log.setTargetId(targetId);

        auditRepository.save(log);
    }

    @PostMapping(consumes = {"multipart/form-data"})
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> uploadRecord(
            @RequestParam("file") MultipartFile file,
            @RequestParam("title") String title,
            @RequestParam("category") String category,
            @RequestParam(value = "notes", required = false) String notes,
            @RequestParam(value = "documentDate", required = false) String documentDateStr,
            @RequestParam(value = "healthcareProfessionalId", required = false) Long healthcareProfessionalId) {

        User patient = getCurrentUser();

        try {

            fileValidationService.validateFile(file);

            Path targetLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(targetLocation);

            String fileName = StringUtils.cleanPath(file.getOriginalFilename());
            String uniqueFileName = System.currentTimeMillis() + "_" + fileName;

            Path filePath = targetLocation.resolve(uniqueFileName);

            fileEncryptionService.encryptAndSaveFile(file.getBytes(), filePath);

            MedicalRecord record = new MedicalRecord();
            record.setPatient(patient);
            record.setTitle(title);
            record.setCategory(category);
            record.setNotes(notes);
            record.setFileUrl(uniqueFileName);
            record.setFileSize(String.valueOf(file.getSize()));
            record.setContentType(file.getContentType());

            if (documentDateStr != null && !documentDateStr.isEmpty()) {
                record.setDocumentDate(LocalDate.parse(documentDateStr));
            }

            if (healthcareProfessionalId != null) {
                User healthcareProfessional = userRepository
                        .findById(healthcareProfessionalId)
                        .orElse(null);

                record.setHealthcareProfessional(healthcareProfessional);
            }

            MedicalRecord savedRecord = recordRepository.save(record);

            logAction(patient, "UPLOAD_RECORD", savedRecord.getId());

            return ResponseEntity.ok(
                    new ApiResponse<>(true, savedRecord, "Record uploaded and encrypted successfully"));

        } catch (Exception e) {

            return ResponseEntity.badRequest().body(
                    new ApiResponse<>(false, null, "Could not upload file: " + e.getMessage()));
        }
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> getMyRecords() {

        User patient = getCurrentUser();

        List<MedicalRecord> records =
                recordRepository.findByPatientAndDeletedFalse(patient);

        return ResponseEntity.ok(
                new ApiResponse<>(true, records, "Fetched records successfully"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> deleteRecord(@PathVariable Long id) {

        User patient = getCurrentUser();

        MedicalRecord record =
                recordRepository.findById(id)
                        .orElseThrow(() -> new RuntimeException("Record not found"));

        if (!record.getPatient().getId().equals(patient.getId())) {

            return ResponseEntity.status(403).body(
                    new ApiResponse<>(false, null, "Not authorized to delete this record"));
        }

        record.markAsDeleted();

        recordRepository.save(record);

        List<RecordAccess> activeAccesses =
                accessRepository.findByPatientIdAndRevokedFalse(patient.getId());

        for (RecordAccess access : activeAccesses) {

            access.setRevoked(true);

            accessRepository.save(access);
        }

        logAction(patient, "DELETE_RECORD", id);

        return ResponseEntity.ok(
                new ApiResponse<>(true, null, "Record deleted successfully"));
    }

    @PostMapping("/access/grant")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> grantAccess(@RequestBody Map<String, Object> payload) {

        User patient = getCurrentUser();

        Long doctorId = Long.valueOf(payload.get("doctorId").toString());

        Integer days = (Integer) payload.getOrDefault("days", 30);

        User doctor = userRepository.findById(doctorId)
                .orElseThrow(() -> new RuntimeException("Doctor not found"));

        Optional<RecordAccess> existingAccess =
                accessRepository.findByPatientIdAndDoctorIdAndRevokedFalse(
                        patient.getId(), doctorId);

        RecordAccess access;

        if (existingAccess.isPresent()) {

            access = existingAccess.get();

            access.setExpiresAt(LocalDateTime.now().plusDays(days));

        } else {

            access = new RecordAccess();

            access.setPatient(patient);

            access.setDoctor(doctor);

            access.setExpiresAt(LocalDateTime.now().plusDays(days));

            access.setRevoked(false);
        }

        accessRepository.save(access);

        logAction(patient, "GRANT_ACCESS", doctorId);

        return ResponseEntity.ok(
                new ApiResponse<>(true, access, "Access granted to " + doctor.getName()));
    }

    @PostMapping("/access/revoke")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> revokeAccess(@RequestBody Map<String, Object> payload) {

        User patient = getCurrentUser();

        Long doctorId = Long.valueOf(payload.get("doctorId").toString());

        Optional<RecordAccess> access =
                accessRepository.findByPatientIdAndDoctorIdAndRevokedFalse(
                        patient.getId(), doctorId);

        if (access.isPresent()) {

            RecordAccess acc = access.get();

            acc.setRevoked(true);

            accessRepository.save(acc);

            logAction(patient, "REVOKE_ACCESS", doctorId);

            return ResponseEntity.ok(
                    new ApiResponse<>(true, null, "Access revoked successfully"));
        }

        return ResponseEntity.badRequest().body(
                new ApiResponse<>(false, null, "No active access found"));
    }

    @GetMapping("/access/my")
    public ResponseEntity<?> getMyAccessGrants() {
        try {
            User currentUser = getCurrentUser();
            logger.info("Fetching access grants for patient ID: {}", currentUser.getId());
            
            // Manual role check
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            boolean isPatient = auth.getAuthorities().stream()
                    .anyMatch(grantedAuth -> grantedAuth.getAuthority().contains("PATIENT"));
            
            if (!isPatient) {
                logger.warn("Access denied for user {}: Not a patient", currentUser.getId());
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(new ApiResponse<>(false, null, "Access denied. Patient role required."));
            }
            
            // Get all access grants for this patient
            List<RecordAccess> accessList = accessRepository.findByPatientId(currentUser.getId());
            logger.info("Found {} access records for patient {}", accessList.size(), currentUser.getId());
            
            // Build response with doctor information
            List<Map<String, Object>> result = new ArrayList<>();
            
            for (RecordAccess access : accessList) {
                logger.info("Processing access: ID={}, DoctorID={}, Revoked={}, ExpiresAt={}", 
                    access.getId(), access.getDoctor().getId(), access.isRevoked(), access.getExpiresAt());
                
                // Only include non-revoked and non-expired grants
                if (!access.isRevoked() && 
                    (access.getExpiresAt() == null || access.getExpiresAt().isAfter(LocalDateTime.now()))) {
                    
                    Map<String, Object> grantInfo = new HashMap<>();
                    grantInfo.put("id", access.getId());
                    grantInfo.put("doctorId", access.getDoctor().getId());
                    grantInfo.put("doctorName", access.getDoctor().getName());
                    grantInfo.put("grantedAt", access.getGrantedAt());
                    grantInfo.put("expiresAt", access.getExpiresAt());
                    grantInfo.put("daysRemaining", access.getExpiresAt() != null ? 
                        java.time.temporal.ChronoUnit.DAYS.between(LocalDateTime.now(), access.getExpiresAt()) : null);
                    
                    result.add(grantInfo);
                    logger.info("Added grant to result: DoctorName={}, DaysRemaining={}", 
                        access.getDoctor().getName(), grantInfo.get("daysRemaining"));
                } else {
                    logger.info("Skipped access (revoked or expired): ID={}", access.getId());
                }
            }
            
            logger.info("Returning {} active grants", result.size());
            return ResponseEntity.ok(new ApiResponse<>(true, result, "Access grants fetched successfully"));
            
        } catch (Exception e) {
            logger.error("Error fetching access grants for patient: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>(false, null, "Error fetching access grants: " + e.getMessage()));
        }
    }

    @GetMapping("/download/{id}")
    public ResponseEntity<?> downloadRecord(@PathVariable Long id) {
        try {
            logger.info("=== Download record request for ID: {} ===", id);
            
            User currentUser = getCurrentUser();
            logger.info("Current user: ID={}, Role={}", currentUser.getId(), currentUser.getRole());

            MedicalRecord record =
                    recordRepository.findById(id)
                            .orElseThrow(() -> new RuntimeException("Record not found"));
            
            logger.info("Record found: ID={}, PatientID={}", record.getId(), record.getPatient().getId());

            boolean hasAccess = false;

            // Check if current user is the patient who owns the record
            if (currentUser.getId().equals(record.getPatient().getId())) {
                hasAccess = true;
                logger.info("Access granted: User is the patient");
            } 
            // Check if current user is a doctor with granted access
            else if (currentUser.getRole().contains("DOCTOR")) {
                logger.info("Checking doctor access for PatientID={}, DoctorID={}", 
                    record.getPatient().getId(), currentUser.getId());
                    
                Optional<RecordAccess> access =
                        accessRepository.findByPatientIdAndDoctorIdAndRevokedFalse(
                                record.getPatient().getId(),
                                currentUser.getId());

                if (access.isPresent()) {
                    logger.info("Access record found: Revoked={}, ExpiresAt={}", 
                        access.get().isRevoked(), access.get().getExpiresAt());
                    hasAccess = access.get().getExpiresAt() == null ||
                            access.get().getExpiresAt().isAfter(LocalDateTime.now());
                    logger.info("Access granted: {}", hasAccess);
                } else {
                    logger.warn("No access record found for this doctor-patient pair");
                }
            }

            if (!hasAccess) {
                logger.warn("Access denied for user {} to record {}", currentUser.getId(), id);
                return ResponseEntity.status(403).body(
                        new ApiResponse<>(false, null, "Not authorized to access this record"));
            }

            Path filePath = Paths.get(uploadDir).toAbsolutePath().normalize().resolve(record.getFileUrl());
            logger.info("File path: {}", filePath);
            
            if (!Files.exists(filePath)) {
                logger.error("File not found at path: {}", filePath);
                return ResponseEntity.badRequest().body(
                        new ApiResponse<>(false, null, "File not found on server"));
            }

            byte[] decryptedData =
                    fileEncryptionService.loadAndDecryptFile(filePath);
            
            logger.info("File decrypted successfully, size: {} bytes", decryptedData.length);

            logAction(currentUser, "DOWNLOAD_RECORD", id);

            return ResponseEntity.ok()
                    .header("Content-Disposition",
                            "attachment; filename=\"" + record.getTitle() + "\"")
                    .header("Content-Type", record.getContentType())
                    .body(decryptedData);

        } catch (Exception e) {
            logger.error("Error downloading file: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body(
                    new ApiResponse<>(false, null, "Could not download file: " + e.getMessage()));
        }
    }
    @GetMapping("/view/{id}")
    public ResponseEntity<?> viewRecord(@PathVariable Long id) {
        try {
            logger.info("=== View record request for ID: {} ===", id);
            
            User currentUser = getCurrentUser();
            logger.info("Current user: ID={}, Role={}", currentUser.getId(), currentUser.getRole());

            MedicalRecord record =
                    recordRepository.findById(id)
                            .orElseThrow(() -> new RuntimeException("Record not found"));
            
            logger.info("Record found: ID={}, PatientID={}", record.getId(), record.getPatient().getId());

            boolean hasAccess = false;

            // Check if current user is the patient who owns the record
            if (currentUser.getId().equals(record.getPatient().getId())) {
                hasAccess = true;
                logger.info("Access granted: User is the patient");
            }
            // Check if current user is a doctor with granted access
            else if (currentUser.getRole().contains("DOCTOR")) {
                logger.info("Checking doctor access for PatientID={}, DoctorID={}", 
                    record.getPatient().getId(), currentUser.getId());
                    
                Optional<RecordAccess> access =
                        accessRepository.findByPatientIdAndDoctorIdAndRevokedFalse(
                                record.getPatient().getId(),
                                currentUser.getId());

                if (access.isPresent()) {
                    logger.info("Access record found: Revoked={}, ExpiresAt={}", 
                        access.get().isRevoked(), access.get().getExpiresAt());
                    hasAccess = access.get().getExpiresAt() == null ||
                            access.get().getExpiresAt().isAfter(LocalDateTime.now());
                    logger.info("Access granted: {}", hasAccess);
                } else {
                    logger.warn("No access record found for this doctor-patient pair");
                }
            }

            if (!hasAccess) {
                logger.warn("Access denied for user {} to record {}", currentUser.getId(), id);
                return ResponseEntity.status(403).body(
                        new ApiResponse<>(false, null, "Not authorized to access this record"));
            }

            Path filePath = Paths.get(uploadDir).toAbsolutePath().normalize().resolve(record.getFileUrl());
            logger.info("File path: {}", filePath);

            if (!Files.exists(filePath)) {
                logger.error("File not found at path: {}", filePath);
                return ResponseEntity.badRequest().body(
                        new ApiResponse<>(false, null, "File not found on server"));
            }

            byte[] decryptedData =
                    fileEncryptionService.loadAndDecryptFile(filePath);
            
            logger.info("File decrypted successfully, size: {} bytes", decryptedData.length);

            logAction(currentUser, "VIEW_RECORD", id);

            return ResponseEntity.ok()
                    .header("Content-Type", record.getContentType())
                    .body(decryptedData);

        } catch (Exception e) {
            logger.error("Error viewing file: {}", e.getMessage(), e);
            return ResponseEntity.badRequest().body(
                    new ApiResponse<>(false, null, "Could not view file: " + e.getMessage()));
        }
    }


    @GetMapping("/search")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> searchRecords(
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String healthcareProfessional,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {

        User patient = getCurrentUser();

        List<MedicalRecord> records =
                recordRepository.findByPatientAndDeletedFalse(patient);

        if (title != null && !title.isEmpty()) {

            records = records.stream()
                    .filter(r ->
                            r.getTitle().toLowerCase()
                                    .contains(title.toLowerCase()))
                    .collect(Collectors.toList());
        }

        return ResponseEntity.ok(
                new ApiResponse<>(true, records, "Search completed successfully"));
    }

    // GET /api/records/shared/{doctorId}
    @GetMapping("/shared/{doctorId}")
    @Transactional
    public ResponseEntity<?> getSharedRecords(@PathVariable Long doctorId) {
        try {
            logger.info("=== Fetching shared records for doctor ID: {} ===", doctorId);
            
            // Get all access records for this doctor
            List<RecordAccess> accessList = accessRepository.findByDoctorId(doctorId);
            logger.info("Total access records found: {}", accessList.size());
            
            if (accessList.isEmpty()) {
                logger.warn("No access records found for doctor {}", doctorId);
                return ResponseEntity.ok(new ApiResponse<>(true, new ArrayList<>(), "No shared records found"));
            }
            
            // Build response
            List<Map<String, Object>> result = new ArrayList<>();
            
            for (RecordAccess access : accessList) {
                try {
                    logger.info("Processing access ID: {}", access.getId());
                    logger.info("  - Revoked: {}", access.isRevoked());
                    logger.info("  - Expires at: {}", access.getExpiresAt());
                    
                    // Check if access is valid
                    boolean isExpired = access.getExpiresAt() != null && access.getExpiresAt().isBefore(LocalDateTime.now());
                    logger.info("  - Is expired: {}", isExpired);
                    
                    if (access.isRevoked()) {
                        logger.info("  - Skipping: Access is revoked");
                        continue;
                    }
                    
                    if (isExpired) {
                        logger.info("  - Skipping: Access is expired");
                        continue;
                    }
                    
                    // Get patient
                    User patient = access.getPatient();
                    Long patientId = patient.getId();
                    String patientName = patient.getName();
                    logger.info("  - Patient ID: {}, Name: {}", patientId, patientName);
                    
                    // Get patient's medical records
                    List<MedicalRecord> records = recordRepository.findByPatientIdAndDeletedFalse(patientId);
                    logger.info("  - Found {} medical records", records.size());
                    
                    // Convert records to simple maps to avoid serialization issues
                    List<Map<String, Object>> recordMaps = new ArrayList<>();
                    for (MedicalRecord record : records) {
                        Map<String, Object> recordMap = new HashMap<>();
                        recordMap.put("id", record.getId());
                        recordMap.put("title", record.getTitle());
                        recordMap.put("category", record.getCategory());
                        recordMap.put("uploadDate", record.getUploadDate());
                        recordMap.put("documentDate", record.getDocumentDate());
                        recordMap.put("notes", record.getNotes());
                        recordMap.put("fileName", record.getFileUrl());
                        recordMaps.add(recordMap);
                    }
                    
                    // Build patient data
                    Map<String, Object> patientData = new HashMap<>();
                    
                    Map<String, Object> patientInfo = new HashMap<>();
                    patientInfo.put("id", patientId);
                    patientInfo.put("name", patientName);
                    
                    patientData.put("patientInfo", patientInfo);
                    patientData.put("records", recordMaps);
                    
                    result.add(patientData);
                    logger.info("  - Added patient {} to result", patientName);
                    
                } catch (Exception e) {
                    logger.error("Error processing access record: {}", e.getMessage(), e);
                }
            }
            
            logger.info("=== Returning {} patients with shared records ===", result.size());
            return ResponseEntity.ok(new ApiResponse<>(true, result, "Shared records fetched successfully"));
            
        } catch (Exception e) {
            logger.error("=== ERROR fetching shared records: {} ===", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>(false, null, "Error: " + e.getMessage()));
        }
    }
}