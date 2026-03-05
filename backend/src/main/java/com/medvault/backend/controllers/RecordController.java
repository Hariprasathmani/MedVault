package com.medvault.backend.controllers;

import com.medvault.backend.dto.ApiResponse;
import com.medvault.backend.models.AuditLog;
import com.medvault.backend.models.MedicalRecord;
import com.medvault.backend.models.RecordAccess;
import com.medvault.backend.models.User;
import com.medvault.backend.repository.AuditLogRepository;
import com.medvault.backend.repository.MedicalRecordRepository;
import com.medvault.backend.repository.RecordAccessRepository;
import com.medvault.backend.repository.UserRepository;
import com.medvault.backend.service.FileEncryptionService;
import com.medvault.backend.service.FileValidationService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.util.StringUtils;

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

    @Autowired
    MedicalRecordRepository recordRepository;

    @Autowired
    RecordAccessRepository accessRepository;

    @Autowired
    AuditLogRepository auditRepository;

    @Autowired
    UserRepository userRepository;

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

    @GetMapping("/download/{id}")
    @PreAuthorize("hasRole('PATIENT') or hasRole('DOCTOR')")
    public ResponseEntity<?> downloadRecord(@PathVariable Long id) {

        User currentUser = getCurrentUser();

        MedicalRecord record =
                recordRepository.findById(id)
                        .orElseThrow(() -> new RuntimeException("Record not found"));

        boolean hasAccess = false;

        if (currentUser.getRole().equals("PATIENT")
                && record.getPatient().getId().equals(currentUser.getId())) {

            hasAccess = true;

        } else if (currentUser.getRole().equals("DOCTOR")) {

            Optional<RecordAccess> access =
                    accessRepository.findByPatientIdAndDoctorIdAndRevokedFalse(
                            record.getPatient().getId(),
                            currentUser.getId());

            hasAccess = access.isPresent() &&
                    (access.get().getExpiresAt() == null ||
                            access.get().getExpiresAt().isAfter(LocalDateTime.now()));
        }

        if (!hasAccess) {

            return ResponseEntity.status(403).body(
                    new ApiResponse<>(false, null, "Not authorized"));
        }

        try {

            Path filePath = Paths.get(uploadDir).resolve(record.getFileUrl());

            byte[] decryptedData =
                    fileEncryptionService.loadAndDecryptFile(filePath);

            logAction(currentUser, "DOWNLOAD_RECORD", id);

            return ResponseEntity.ok()
                    .header("Content-Disposition",
                            "attachment; filename=\"" + record.getTitle() + "\"")
                    .header("Content-Type", record.getContentType())
                    .body(decryptedData);

        } catch (Exception e) {

            return ResponseEntity.badRequest().body(
                    new ApiResponse<>(false, null, "Could not download file"));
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
}