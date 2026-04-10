package com.medvault.backend.controllers;

import com.medvault.backend.dto.ApiResponse;
import com.medvault.backend.models.Appointment;
import com.medvault.backend.models.DoctorAvailability;
import com.medvault.backend.repository.AppointmentRepository;
import com.medvault.backend.repository.DoctorAvailabilityRepository;
import com.medvault.backend.repository.NotificationRepository;
import com.medvault.backend.models.Notification;
import com.medvault.backend.service.EmailService;
import com.medvault.backend.exception.ResourceNotFoundException;
import com.medvault.backend.exception.BadRequestException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Arrays;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/doctor")
@PreAuthorize("hasRole('DOCTOR')")
public class DoctorController {

    @Autowired
    AppointmentRepository appointmentRepository;

    @Autowired
    DoctorAvailabilityRepository availabilityRepository;

    @Autowired
    NotificationRepository notificationRepository;

    @Autowired
    EmailService emailService;

    // GET /api/doctor/dashboard/stats
    @GetMapping("/dashboard/stats/{doctorId}")
    public ResponseEntity<?> getDashboardStats(@PathVariable Long doctorId) {
        List<Appointment> allAppointments = appointmentRepository.findByDoctorId(doctorId);

        long pending = allAppointments.stream().filter(a -> "PENDING".equals(a.getStatus())).count();
        long completed = allAppointments.stream().filter(a -> "COMPLETED".equals(a.getStatus())).count();
        long total = allAppointments.size();

        Map<String, Long> stats = new HashMap<>();
        stats.put("pending", pending);
        stats.put("completed", completed);
        stats.put("total", total);

        return ResponseEntity.ok(new ApiResponse<>(true, stats, "Stats fetched successfully"));
    }

    // GET /api/doctor/requests
    @GetMapping("/requests/{doctorId}")
    public ResponseEntity<?> getPendingRequests(@PathVariable Long doctorId) {
        List<Appointment> requests = appointmentRepository.findByDoctorIdAndStatus(doctorId, "PENDING");
        return ResponseEntity.ok(new ApiResponse<>(true, requests, "Requests fetched"));
    }

    // GET /api/doctor/appointments
    @GetMapping("/appointments/{doctorId}")
    public ResponseEntity<?> getAllDoctorAppointments(@PathVariable Long doctorId) {
        List<Appointment> appointments = appointmentRepository.findByDoctorId(doctorId);
        return ResponseEntity.ok(new ApiResponse<>(true, appointments, "Appointments fetched"));
    }

    // PUT /api/doctor/requests/{id}
    @PutMapping("/requests/{id}")
    public ResponseEntity<?> updateRequestStatus(@PathVariable Long id, @RequestBody Map<String, String> statusUpdate) {
        String newStatus = statusUpdate.get("status");
        
        if (newStatus == null || newStatus.trim().isEmpty()) {
            throw new BadRequestException("Status is required");
        }
        
        newStatus = newStatus.toUpperCase();
        
        if (!newStatus.equals("APPROVED") && !newStatus.equals("REJECTED")) {
            throw new BadRequestException("Status must be either APPROVED or REJECTED");
        }

        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with ID: " + id));
        
        if (!appointment.getStatus().equals("PENDING")) {
            throw new BadRequestException("Can only approve/reject pending appointments");
        }
        
        appointment.setStatus(newStatus);
        appointmentRepository.save(appointment);

        // Send notification to Patient
        Notification notification = new Notification();
        notification.setUserId(appointment.getPatient().getId());
        notification.setMessage("Your appointment on " + appointment.getAppointmentDate() + " has been " + newStatus);
        notification.setType(newStatus.equals("APPROVED") ? "SUCCESS" : "WARNING");
        notificationRepository.save(notification);

        // Send email to patient based on status
        if (newStatus.equals("APPROVED")) {
            emailService.sendAppointmentApprovedEmail(
                appointment.getPatient().getEmail(),
                appointment.getPatient().getName(),
                appointment.getDoctor().getName(),
                appointment.getAppointmentDate().toString(),
                appointment.getTimeSlot(),
                appointment.getConsultationType()
            );
        } else if (newStatus.equals("REJECTED")) {
            emailService.sendAppointmentRejectedEmail(
                appointment.getPatient().getEmail(),
                appointment.getPatient().getName(),
                appointment.getDoctor().getName(),
                appointment.getAppointmentDate().toString(),
                appointment.getTimeSlot()
            );
        }

        return ResponseEntity.ok(new ApiResponse<>(true, appointment, "Appointment " + newStatus));
    }

    // POST /api/doctor/consultation/{id}
    @PostMapping("/consultation/{id}")
    public ResponseEntity<?> completeConsultation(@PathVariable Long id, @RequestBody String consultationDataJson) {
        if (consultationDataJson == null || consultationDataJson.trim().isEmpty()) {
            throw new BadRequestException("Consultation data is required");
        }
        
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with ID: " + id));
        
        if (!appointment.getStatus().equals("APPROVED")) {
            throw new BadRequestException("Can only complete approved appointments");
        }
        
        appointment.setConsultationDataJson(consultationDataJson);
        appointment.setStatus("COMPLETED");

        appointmentRepository.save(appointment);

        // Send notification to Patient
        Notification notification = new Notification();
        notification.setUserId(appointment.getPatient().getId());
        notification.setMessage("Consultation completed for your visit on " + appointment.getAppointmentDate());
        notification.setType("SUCCESS");
        notificationRepository.save(notification);

        // Send email to patient about completed consultation
        emailService.sendAppointmentCompletedEmail(
            appointment.getPatient().getEmail(),
            appointment.getPatient().getName(),
            appointment.getDoctor().getName(),
            appointment.getAppointmentDate().toString()
        );

        return ResponseEntity.ok(new ApiResponse<>(true, appointment, "Consultation saved successfully"));
    }

    // GET /api/doctor/availability/{doctorId}
    @GetMapping("/availability/{doctorId}")
    public ResponseEntity<?> getAvailability(@PathVariable Long doctorId) {
        DoctorAvailability availability = availabilityRepository.findByDoctorId(doctorId).orElseGet(() -> {
            DoctorAvailability defaultAvail = new DoctorAvailability();
            defaultAvail.setDoctorId(doctorId);
            defaultAvail.setWorkingDays(Arrays.asList("Monday", "Tuesday", "Wednesday", "Thursday", "Friday"));
            defaultAvail.setStartTime("09:00 AM");
            defaultAvail.setEndTime("05:00 PM");
            defaultAvail.setDuration(30);
            return defaultAvail;
        });
        return ResponseEntity.ok(new ApiResponse<>(true, availability, "Availability fetched"));
    }

    // GET /api/doctor/appointments/debug/{doctorId} - Debug endpoint
    @GetMapping("/appointments/debug/{doctorId}")
    public ResponseEntity<?> debugAppointments(@PathVariable Long doctorId) {
        List<Appointment> appointments = appointmentRepository.findByDoctorId(doctorId);
        List<Appointment> allAppointments = appointmentRepository.findAll();
        
        Map<String, Object> debug = new HashMap<>();
        debug.put("doctorId", doctorId);
        debug.put("doctorAppointments", appointments);
        debug.put("doctorAppointmentsCount", appointments.size());
        debug.put("allAppointments", allAppointments);
        debug.put("allAppointmentsCount", allAppointments.size());
        
        return ResponseEntity.ok(new ApiResponse<>(true, debug, "Debug info"));
    }

    // PUT /api/doctor/availability/{doctorId}
    @PutMapping("/availability/{doctorId}")
    public ResponseEntity<?> updateAvailability(@PathVariable Long doctorId, @RequestBody DoctorAvailability newAvail) {
        DoctorAvailability availability = availabilityRepository.findByDoctorId(doctorId)
                .orElse(new DoctorAvailability());
        availability.setDoctorId(doctorId);
        availability.setWorkingDays(newAvail.getWorkingDays());
        availability.setStartTime(newAvail.getStartTime());
        availability.setEndTime(newAvail.getEndTime());
        availability.setDuration(newAvail.getDuration());
        availability.setBlockedDates(newAvail.getBlockedDates());

        availabilityRepository.save(availability);
        return ResponseEntity.ok(new ApiResponse<>(true, availability, "Availability updated"));
    }

    // GET /api/doctor/consultation-history/{doctorId}
    @GetMapping("/consultation-history/{doctorId}")
    public ResponseEntity<?> getConsultationHistory(@PathVariable Long doctorId) {
        List<Appointment> completedAppointments = appointmentRepository.findByDoctorId(doctorId).stream()
                .filter(app -> "COMPLETED".equals(app.getStatus()))
                .collect(java.util.stream.Collectors.toList());
        
        return ResponseEntity.ok(new ApiResponse<>(true, completedAppointments, "Consultation history fetched"));
    }
}
