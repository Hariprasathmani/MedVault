package com.medvault.backend.controllers;

import com.medvault.backend.dto.ApiResponse;
import com.medvault.backend.models.Appointment;
import com.medvault.backend.models.DoctorProfile;
import com.medvault.backend.models.User;
import com.medvault.backend.models.Feedback;
import com.medvault.backend.repository.AppointmentRepository;
import com.medvault.backend.repository.DoctorProfileRepository;
import com.medvault.backend.repository.UserRepository;
import com.medvault.backend.repository.FeedbackRepository;
import com.medvault.backend.repository.NotificationRepository;
import com.medvault.backend.models.Notification;
import com.medvault.backend.models.DoctorAvailability;
import com.medvault.backend.repository.DoctorAvailabilityRepository;
import com.medvault.backend.service.EmailService;
import com.medvault.backend.exception.ResourceNotFoundException;
import com.medvault.backend.exception.BadRequestException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;
import com.medvault.backend.dto.AppointmentDTO;
import java.time.LocalDate;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api")
public class PatientController {

    @Autowired
    UserRepository userRepository;

    @Autowired
    DoctorProfileRepository doctorProfileRepository;

    @Autowired
    AppointmentRepository appointmentRepository;

    @Autowired
    FeedbackRepository feedbackRepository;

    @Autowired
    NotificationRepository notificationRepository;

    @Autowired
    DoctorAvailabilityRepository availabilityRepository;

    @Autowired
    EmailService emailService;

    // GET /api/doctors
    @GetMapping("/doctors")
    public ResponseEntity<?> getAllDoctors() {
        List<User> doctors = userRepository.findByRole("ROLE_DOCTOR");

        // Simple DTO mapping for this example
        List<Object> doctorDetails = doctors.stream().map(doctor -> {
            DoctorProfile profile = doctorProfileRepository.findByUserId(doctor.getId()).orElse(null);
            return new Object() {
                public final Long id = doctor.getId();
                public final String name = doctor.getName();
                public final String email = doctor.getEmail();
                public final String avatar = doctor.getAvatar();
                public final String specialty = profile != null ? profile.getSpecialty() : "General";
                public final String bio = profile != null ? profile.getBio() : "";
            };
        }).collect(Collectors.toList());

        return ResponseEntity.ok(new ApiResponse<>(true, doctorDetails, "Doctors fetched successfully"));
    }

    // GET /api/doctors/{id}/slots
    @GetMapping("/doctors/{id}/slots")
    public ResponseEntity<?> getDoctorSlots(@PathVariable Long id, @RequestParam String date) {
        // Here we ideally generate time slots based on doctor's actual availability
        // configuration.
        // For simplicity now, we return a mock list and filter out already booked slots
        // for this date.

        List<String> allSlots = List.of(
                "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
                "11:00 AM", "11:30 AM", "01:00 PM", "01:30 PM",
                "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM",
                "05:00 PM", "05:30 PM", "06:00 PM", "06:30 PM",
                "07:00 PM", "07:30 PM", "08:00 PM", "08:30 PM");

        List<Appointment> bookedAppointments = appointmentRepository.findByDoctorId(id).stream()
                .filter(a -> a.getAppointmentDate() != null && a.getAppointmentDate().toString().equals(date))
                .filter(a -> !a.getStatus().equals("CANCELLED") && !a.getStatus().equals("REJECTED"))
                .collect(Collectors.toList());

        List<String> bookedTimes = bookedAppointments.stream().map(Appointment::getTimeSlot)
                .collect(Collectors.toList());
        List<String> availableSlots = allSlots.stream().filter(slot -> !bookedTimes.contains(slot))
                .collect(Collectors.toList());

        return ResponseEntity.ok(new ApiResponse<>(true, availableSlots, "Available slots fetched"));
    }

    // POST /api/appointments
    @PreAuthorize("hasRole('PATIENT')")
    @PostMapping("/appointments")
    public ResponseEntity<?> bookAppointment(@RequestBody AppointmentDTO appointmentDto) {
        // Validation
        if (appointmentDto.getDoctorId() == null || appointmentDto.getPatientId() == null) {
            throw new BadRequestException("Doctor ID and Patient ID are required");
        }
        
        if (appointmentDto.getDate() == null || appointmentDto.getTimeSlot() == null) {
            throw new BadRequestException("Date and time slot are required");
        }
        
        LocalDate appointmentDate = LocalDate.parse(appointmentDto.getDate());
        if (appointmentDate.isBefore(LocalDate.now())) {
            throw new BadRequestException("Cannot book appointments in the past");
        }

        User doctor = userRepository.findById(appointmentDto.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with ID: " + appointmentDto.getDoctorId()));
        User patient = userRepository.findById(appointmentDto.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with ID: " + appointmentDto.getPatientId()));

        // Check if slot is already booked
        List<Appointment> existingAppointments = appointmentRepository.findByDoctorIdAndAppointmentDate(
                appointmentDto.getDoctorId(), appointmentDate);
        boolean slotTaken = existingAppointments.stream()
                .anyMatch(a -> a.getTimeSlot().equals(appointmentDto.getTimeSlot()) 
                        && !a.getStatus().equals("CANCELLED") 
                        && !a.getStatus().equals("REJECTED"));
        
        if (slotTaken) {
            throw new BadRequestException("This time slot is already booked");
        }

        Appointment appointment = new Appointment();
        appointment.setDoctor(doctor);
        appointment.setPatient(patient);
        appointment.setAppointmentDate(appointmentDate);
        appointment.setTimeSlot(appointmentDto.getTimeSlot());
        appointment.setConsultationType(appointmentDto.getConsultationType());
        appointment.setReason(appointmentDto.getReason());
        appointment.setStatus("PENDING");

        Appointment savedAppointment = appointmentRepository.save(appointment);

        // Send notification to Doctor
        Notification notification = new Notification();
        notification.setUserId(doctor.getId());
        notification.setMessage("New appointment request from " + patient.getName());
        notification.setType("INFO");
        notificationRepository.save(notification);

        // Send email to patient confirming booking
        emailService.sendAppointmentBookingEmail(
            patient.getEmail(),
            patient.getName(),
            doctor.getName(),
            appointmentDto.getDate(),
            appointmentDto.getTimeSlot()
        );

        // Send email to doctor about new appointment request
        emailService.sendNewAppointmentNotificationToDoctor(
            doctor.getEmail(),
            doctor.getName(),
            patient.getName(),
            appointmentDto.getDate(),
            appointmentDto.getTimeSlot(),
            appointmentDto.getReason()
        );

        return ResponseEntity.ok(new ApiResponse<>(true, savedAppointment, "Appointment booked successfully"));
    }

    // GET /api/patients/{id}/appointments
    @PreAuthorize("hasRole('PATIENT')")
    @GetMapping("/patients/{id}/appointments")
    public ResponseEntity<?> getPatientAppointments(@PathVariable Long id) {
        List<Appointment> appointments = appointmentRepository.findByPatientId(id);
        return ResponseEntity.ok(new ApiResponse<>(true, appointments, "Appointments fetched"));
    }

    // GET /api/patients/{id}/appointments/debug - Debug endpoint
    @GetMapping("/patients/{id}/appointments/debug")
    public ResponseEntity<?> debugPatientAppointments(@PathVariable Long id) {
        List<Appointment> appointments = appointmentRepository.findByPatientId(id);
        List<Appointment> allAppointments = appointmentRepository.findAll();
        
        Map<String, Object> debug = new HashMap<>();
        debug.put("patientId", id);
        debug.put("patientAppointments", appointments);
        debug.put("patientAppointmentsCount", appointments.size());
        debug.put("allAppointments", allAppointments);
        debug.put("allAppointmentsCount", allAppointments.size());
        
        return ResponseEntity.ok(new ApiResponse<>(true, debug, "Debug info"));
    }

    // POST /api/feedback
    @PreAuthorize("hasRole('PATIENT')")
    @PostMapping("/feedback")
    public ResponseEntity<?> submitFeedback(@RequestBody Feedback feedback) {
        Feedback savedFeedback = feedbackRepository.save(feedback);
        return ResponseEntity.ok(new ApiResponse<>(true, savedFeedback, "Feedback submitted successfully"));
    }

    // PUT /api/appointments/{id}/cancel
    @PreAuthorize("hasRole('PATIENT')")
    @PutMapping("/appointments/{id}/cancel")
    public ResponseEntity<?> cancelAppointment(@PathVariable Long id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with ID: " + id));
        
        if (appointment.getStatus().equals("COMPLETED")) {
            throw new BadRequestException("Cannot cancel completed appointment");
        }
        
        if (appointment.getStatus().equals("CANCELLED")) {
            throw new BadRequestException("Appointment is already cancelled");
        }
        
        appointment.setStatus("CANCELLED");
        appointmentRepository.save(appointment);

        // Send notification to Doctor
        Notification notification = new Notification();
        notification.setUserId(appointment.getDoctor().getId());
        notification.setMessage("Appointment cancelled by " + appointment.getPatient().getName() + 
                               " on " + appointment.getAppointmentDate());
        notification.setType("WARNING");
        notificationRepository.save(notification);

        // Send email to doctor about cancellation
        emailService.sendAppointmentCancelledToDoctor(
            appointment.getDoctor().getEmail(),
            appointment.getDoctor().getName(),
            appointment.getPatient().getName(),
            appointment.getAppointmentDate().toString(),
            appointment.getTimeSlot()
        );

        return ResponseEntity.ok(new ApiResponse<>(true, appointment, "Appointment cancelled successfully"));
    }

    // PUT /api/patient/appointments/{id}/reschedule
    @PreAuthorize("hasRole('PATIENT')")
    @PutMapping("/patient/appointments/{id}/reschedule")
    public ResponseEntity<?> rescheduleAppointment(
            @PathVariable Long id,
            @RequestBody Map<String, String> rescheduleData) {
        
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with ID: " + id));
        
        // Only allow rescheduling of rejected appointments
        if (!appointment.getStatus().equals("REJECTED")) {
            throw new BadRequestException("Only rejected appointments can be rescheduled");
        }
        
        String newDate = rescheduleData.get("appointmentDate");
        String newTimeSlot = rescheduleData.get("timeSlot");
        
        if (newDate == null || newTimeSlot == null) {
            throw new BadRequestException("New date and time slot are required");
        }
        
        LocalDate appointmentDate = LocalDate.parse(newDate);
        if (appointmentDate.isBefore(LocalDate.now())) {
            throw new BadRequestException("Cannot reschedule to a past date");
        }
        
        // Check if new slot is available
        List<Appointment> existingAppointments = appointmentRepository.findByDoctorIdAndAppointmentDate(
                appointment.getDoctor().getId(), appointmentDate);
        boolean slotTaken = existingAppointments.stream()
                .filter(a -> !a.getId().equals(id)) // Exclude current appointment
                .anyMatch(a -> a.getTimeSlot().equals(newTimeSlot) 
                        && !a.getStatus().equals("CANCELLED") 
                        && !a.getStatus().equals("REJECTED"));
        
        if (slotTaken) {
            throw new BadRequestException("This time slot is already booked");
        }
        
        // Update appointment with new date/time and reset status to PENDING
        appointment.setAppointmentDate(appointmentDate);
        appointment.setTimeSlot(newTimeSlot);
        appointment.setStatus("PENDING");
        
        Appointment updatedAppointment = appointmentRepository.save(appointment);
        
        // Send notification to Doctor
        Notification notification = new Notification();
        notification.setUserId(appointment.getDoctor().getId());
        notification.setMessage("Appointment rescheduled by " + appointment.getPatient().getName() + 
                               " to " + newDate + " at " + newTimeSlot);
        notification.setType("INFO");
        notificationRepository.save(notification);
        
        // Send email to doctor about rescheduled appointment
        emailService.sendNewAppointmentNotificationToDoctor(
            appointment.getDoctor().getEmail(),
            appointment.getDoctor().getName(),
            appointment.getPatient().getName(),
            newDate,
            newTimeSlot,
            "Rescheduled appointment - " + (appointment.getReason() != null ? appointment.getReason() : "No reason provided")
        );
        
        // Send email to patient confirming reschedule
        emailService.sendAppointmentBookingEmail(
            appointment.getPatient().getEmail(),
            appointment.getPatient().getName(),
            appointment.getDoctor().getName(),
            newDate,
            newTimeSlot
        );
        
        return ResponseEntity.ok(new ApiResponse<>(true, updatedAppointment, "Appointment rescheduled successfully"));
    }
}
