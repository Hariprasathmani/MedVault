package com.medvault.backend.controllers;

import com.medvault.backend.dto.ApiResponse;
import com.medvault.backend.models.HealthCheckupReminder;
import com.medvault.backend.models.PrescriptionReminder;
import com.medvault.backend.models.User;
import com.medvault.backend.repository.HealthCheckupReminderRepository;
import com.medvault.backend.repository.PrescriptionReminderRepository;
import com.medvault.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/reminders")
public class ReminderController {

    @Autowired
    private PrescriptionReminderRepository prescriptionReminderRepository;

    @Autowired
    private HealthCheckupReminderRepository healthCheckupReminderRepository;

    @Autowired
    private UserRepository userRepository;

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String currentPrincipalName = authentication.getName();
        return userRepository.findByEmail(currentPrincipalName)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PostMapping("/prescription")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> createPrescriptionReminder(@RequestBody PrescriptionReminder reminder) {
        User patient = getCurrentUser();
        reminder.setPatient(patient);
        reminder.setReminderSent(false);
        PrescriptionReminder saved = prescriptionReminderRepository.save(reminder);
        return ResponseEntity.ok(new ApiResponse<>(true, saved, "Prescription reminder created"));
    }

    @GetMapping("/prescription")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> getMyPrescriptionReminders() {
        User patient = getCurrentUser();
        List<PrescriptionReminder> reminders = prescriptionReminderRepository.findByPatientId(patient.getId());
        return ResponseEntity.ok(new ApiResponse<>(true, reminders, "Fetched prescription reminders"));
    }

    @DeleteMapping("/prescription/{id}")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> deletePrescriptionReminder(@PathVariable Long id) {
        User patient = getCurrentUser();
        PrescriptionReminder reminder = prescriptionReminderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reminder not found"));

        if (!reminder.getPatient().getId().equals(patient.getId())) {
            return ResponseEntity.status(403).body(new ApiResponse<>(false, null, "Unauthorized"));
        }

        prescriptionReminderRepository.delete(reminder);
        return ResponseEntity.ok(new ApiResponse<>(true, null, "Reminder deleted"));
    }

    @PostMapping("/checkup")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> createHealthCheckupReminder(@RequestBody HealthCheckupReminder reminder) {
        User patient = getCurrentUser();
        reminder.setPatient(patient);
        reminder.setReminderSent(false);
        HealthCheckupReminder saved = healthCheckupReminderRepository.save(reminder);
        return ResponseEntity.ok(new ApiResponse<>(true, saved, "Health checkup reminder created"));
    }

    @GetMapping("/checkup")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> getMyHealthCheckupReminders() {
        User patient = getCurrentUser();
        List<HealthCheckupReminder> reminders = healthCheckupReminderRepository.findByPatientId(patient.getId());
        return ResponseEntity.ok(new ApiResponse<>(true, reminders, "Fetched health checkup reminders"));
    }

    @DeleteMapping("/checkup/{id}")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> deleteHealthCheckupReminder(@PathVariable Long id) {
        User patient = getCurrentUser();
        HealthCheckupReminder reminder = healthCheckupReminderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reminder not found"));

        if (!reminder.getPatient().getId().equals(patient.getId())) {
            return ResponseEntity.status(403).body(new ApiResponse<>(false, null, "Unauthorized"));
        }

        healthCheckupReminderRepository.delete(reminder);
        return ResponseEntity.ok(new ApiResponse<>(true, null, "Reminder deleted"));
    }
}
