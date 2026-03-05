package com.medvault.backend.controllers;

import com.medvault.backend.dto.ApiResponse;
import com.medvault.backend.models.User;
import com.medvault.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private MedicalRecordRepository recordRepository;

    @Autowired
    private FeedbackRepository feedbackRepository;

    @Autowired
    private AuditLogRepository auditLogRepository;

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String currentPrincipalName = authentication.getName();
        return userRepository.findByEmail(currentPrincipalName)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping("/patient-dashboard")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> getPatientAnalytics() {
        User patient = getCurrentUser();
        Map<String, Object> analytics = new HashMap<>();

        // Record statistics
        var records = recordRepository.findByPatientAndDeletedFalse(patient);
        analytics.put("totalRecords", records.size());
        
        Map<String, Long> recordsByCategory = records.stream()
                .collect(Collectors.groupingBy(r -> r.getCategory(), Collectors.counting()));
        analytics.put("recordsByCategory", recordsByCategory);

        // Appointment statistics
        var appointments = appointmentRepository.findByPatientId(patient.getId());
        analytics.put("totalAppointments", appointments.size());
        
        long completedAppointments = appointments.stream()
                .filter(a -> "COMPLETED".equals(a.getStatus())).count();
        analytics.put("completedAppointments", completedAppointments);

        // Recent activity
        var recentLogs = auditLogRepository.findByUserId(patient.getId()).stream()
                .filter(log -> log.getTimestamp().isAfter(LocalDateTime.now().minusDays(30)))
                .limit(10)
                .collect(Collectors.toList());
        analytics.put("recentActivity", recentLogs);

        // Health metrics (mock data for demo)
        Map<String, Object> healthMetrics = new HashMap<>();
        healthMetrics.put("lastCheckup", LocalDate.now().minusMonths(6));
        healthMetrics.put("upcomingAppointments", appointments.stream()
                .filter(a -> "APPROVED".equals(a.getStatus()) && 
                           a.getAppointmentDate().isAfter(LocalDate.now())).count());
        analytics.put("healthMetrics", healthMetrics);

        return ResponseEntity.ok(new ApiResponse<>(true, analytics, "Patient analytics retrieved"));
    }

    @GetMapping("/doctor-dashboard")
    @PreAuthorize("hasRole('DOCTOR')")
    public ResponseEntity<?> getDoctorAnalytics() {
        User doctor = getCurrentUser();
        Map<String, Object> analytics = new HashMap<>();

        // Appointment statistics
        var appointments = appointmentRepository.findByDoctorId(doctor.getId());
        analytics.put("totalAppointments", appointments.size());

        Map<String, Long> appointmentsByStatus = appointments.stream()
                .collect(Collectors.groupingBy(a -> a.getStatus(), Collectors.counting()));
        analytics.put("appointmentsByStatus", appointmentsByStatus);

        // Patient statistics
        long uniquePatients = appointments.stream()
                .map(a -> a.getPatient().getId())
                .distinct()
                .count();
        analytics.put("uniquePatients", uniquePatients);

        // Feedback statistics
        var feedbacks = feedbackRepository.findByDoctorId(doctor.getId());
        double averageRating = feedbacks.stream()
                .mapToInt(f -> f.getRating())
                .average()
                .orElse(0.0);
        analytics.put("averageRating", Math.round(averageRating * 10.0) / 10.0);
        analytics.put("totalFeedbacks", feedbacks.size());

        // Monthly appointment trends (last 6 months)
        Map<String, Long> monthlyTrends = new HashMap<>();
        for (int i = 5; i >= 0; i--) {
            LocalDate monthStart = LocalDate.now().minusMonths(i).withDayOfMonth(1);
            LocalDate monthEnd = monthStart.plusMonths(1).minusDays(1);
            
            long monthlyCount = appointments.stream()
                    .filter(a -> !a.getAppointmentDate().isBefore(monthStart) && 
                               !a.getAppointmentDate().isAfter(monthEnd))
                    .count();
            
            monthlyTrends.put(monthStart.getMonth().toString(), monthlyCount);
        }
        analytics.put("monthlyTrends", monthlyTrends);

        return ResponseEntity.ok(new ApiResponse<>(true, analytics, "Doctor analytics retrieved"));
    }

    @GetMapping("/system-stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getSystemAnalytics() {
        Map<String, Object> stats = new HashMap<>();

        // User statistics
        long totalUsers = userRepository.count();
        long totalPatients = userRepository.findByRole("PATIENT").size();
        long totalDoctors = userRepository.findByRole("DOCTOR").size();
        
        stats.put("totalUsers", totalUsers);
        stats.put("totalPatients", totalPatients);
        stats.put("totalDoctors", totalDoctors);

        // Record statistics
        long totalRecords = recordRepository.count();
        stats.put("totalRecords", totalRecords);

        // Appointment statistics
        long totalAppointments = appointmentRepository.count();
        stats.put("totalAppointments", totalAppointments);

        return ResponseEntity.ok(new ApiResponse<>(true, stats, "System analytics retrieved"));
    }
}