package com.medvault.backend.service;

import com.medvault.backend.models.Appointment;
import com.medvault.backend.models.Notification;
import com.medvault.backend.repository.AppointmentRepository;
import com.medvault.backend.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class AppointmentReminderService {

    private static final Logger logger = LoggerFactory.getLogger(AppointmentReminderService.class);

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private RealTimeNotificationService realTimeNotificationService;

    @Autowired
    private EmailService emailService;

    // Track sent reminders to avoid duplicates
    private Set<String> sentReminders = new HashSet<>();

    // Run every minute
    @Scheduled(fixedRate = 60000)
    public void checkAndSendReminders() {
        try {
            LocalDate today = LocalDate.now();
            LocalDateTime now = LocalDateTime.now();
            
            logger.info("Checking for appointment reminders at {}", now);

            // Get today's approved appointments (status is APPROVED not CONFIRMED)
            List<Appointment> appointments = appointmentRepository.findByAppointmentDateAndStatus(today, "APPROVED");
            
            logger.info("Found {} approved appointments for today", appointments.size());

            for (Appointment appointment : appointments) {
                try {
                    LocalDateTime appointmentDateTime = parseAppointmentDateTime(appointment);
                    
                    if (appointmentDateTime == null) {
                        logger.warn("Could not parse appointment time for appointment {}", appointment.getId());
                        continue;
                    }
                    
                    long minutesUntil = java.time.Duration.between(now, appointmentDateTime).toMinutes();
                    logger.info("Appointment {} (ID: {}) is in {} minutes (Time: {})", 
                        appointment.getPatient().getName(), 
                        appointment.getId(), 
                        minutesUntil,
                        appointmentDateTime);

                    // Check for 30-minute reminder
                    if (shouldSend30MinReminder(now, appointmentDateTime, appointment.getId())) {
                        logger.info("Sending 30-minute reminder for appointment {}", appointment.getId());
                        send30MinuteReminder(appointment, appointmentDateTime);
                    }

                    // Check for 15-minute reminder
                    if (shouldSend15MinReminder(now, appointmentDateTime, appointment.getId())) {
                        logger.info("Sending 15-minute reminder for appointment {}", appointment.getId());
                        send15MinuteReminder(appointment, appointmentDateTime);
                    }

                } catch (Exception e) {
                    logger.error("Error processing appointment {}: {}", appointment.getId(), e.getMessage(), e);
                }
            }

            // Clean up old reminder tracking (older than 24 hours)
            cleanupOldReminders();

        } catch (Exception e) {
            logger.error("Error in reminder service: {}", e.getMessage(), e);
        }
    }

    private LocalDateTime parseAppointmentDateTime(Appointment appointment) {
        try {
            // Parse time slot (format: "09:00 AM" or "14:30")
            String timeSlot = appointment.getTimeSlot();
            LocalTime time = parseTimeSlot(timeSlot);
            
            if (time == null) {
                return null;
            }

            return LocalDateTime.of(appointment.getAppointmentDate(), time);
        } catch (Exception e) {
            logger.error("Error parsing appointment time: {}", e.getMessage());
            return null;
        }
    }

    private LocalTime parseTimeSlot(String timeSlot) {
        try {
            timeSlot = timeSlot.trim();
            String timeSlotUpper = timeSlot.toUpperCase();
            
            // Try parsing "09:00 AM" or "9:00 AM" format
            if (timeSlotUpper.contains("AM") || timeSlotUpper.contains("PM")) {
                // Try with double digit hours first (09:00 AM)
                try {
                    DateTimeFormatter formatter = DateTimeFormatter.ofPattern("hh:mm a", java.util.Locale.ENGLISH);
                    return LocalTime.parse(timeSlotUpper, formatter);
                } catch (Exception e1) {
                    // Try with single digit hours (9:00 AM)
                    try {
                        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("h:mm a", java.util.Locale.ENGLISH);
                        return LocalTime.parse(timeSlotUpper, formatter);
                    } catch (Exception e2) {
                        logger.error("Could not parse 12-hour time format '{}': {}", timeSlot, e2.getMessage());
                        return null;
                    }
                }
            } else {
                // Try parsing "14:30" format (24-hour)
                return LocalTime.parse(timeSlot);
            }
        } catch (Exception e) {
            logger.error("Could not parse time slot '{}': {}", timeSlot, e.getMessage());
            return null;
        }
    }

    private boolean shouldSend30MinReminder(LocalDateTime now, LocalDateTime appointmentTime, Long appointmentId) {
        long minutesUntil = java.time.Duration.between(now, appointmentTime).toMinutes();
        String key = appointmentId + "_30";
        
        // Send if less than 30 minutes and more than 15 minutes before appointment and not already sent
        return minutesUntil <= 30 && minutesUntil > 15 && !sentReminders.contains(key);
    }

    private boolean shouldSend15MinReminder(LocalDateTime now, LocalDateTime appointmentTime, Long appointmentId) {
        long minutesUntil = java.time.Duration.between(now, appointmentTime).toMinutes();
        String key = appointmentId + "_15";
        
        // Send if 15 minutes or less before appointment and not already sent
        return minutesUntil <= 15 && minutesUntil > 0 && !sentReminders.contains(key);
    }

    private void send30MinuteReminder(Appointment appointment, LocalDateTime appointmentTime) {
        String key = appointment.getId() + "_30";
        
        if (sentReminders.contains(key)) {
            return;
        }

        String timeStr = appointmentTime.toLocalTime().format(DateTimeFormatter.ofPattern("h:mm a"));
        String dateStr = appointment.getAppointmentDate().toString();
        
        // Send to patient - Web notification
        String patientMessage = "Your appointment with Dr. " + appointment.getDoctor().getName() + 
            " is starting in 30 minutes at " + timeStr;
        Notification patientNotif = createNotification(
            appointment.getPatient(),
            "Appointment Reminder",
            patientMessage,
            "APPOINTMENT_REMINDER"
        );
        notificationRepository.save(patientNotif);
        realTimeNotificationService.sendNotificationToUser(
            appointment.getPatient().getId(), 
            "APPOINTMENT_REMINDER", 
            patientMessage
        );
        
        // Send email to patient
        try {
            emailService.sendAppointmentReminderToPatient(
                appointment.getPatient().getEmail(),
                appointment.getPatient().getName(),
                appointment.getDoctor().getName(),
                dateStr,
                appointment.getTimeSlot(),
                appointment.getConsultationType()
            );
        } catch (Exception e) {
            logger.error("Failed to send email to patient: {}", e.getMessage());
        }

        // Send to doctor - Web notification
        String doctorMessage = "Appointment with " + appointment.getPatient().getName() + 
            " is starting in 30 minutes at " + timeStr;
        Notification doctorNotif = createNotification(
            appointment.getDoctor(),
            "Appointment Reminder",
            doctorMessage,
            "APPOINTMENT_REMINDER"
        );
        notificationRepository.save(doctorNotif);
        realTimeNotificationService.sendNotificationToUser(
            appointment.getDoctor().getId(), 
            "APPOINTMENT_REMINDER", 
            doctorMessage
        );
        
        // Send email to doctor
        try {
            emailService.sendAppointmentReminderToDoctor(
                appointment.getDoctor().getEmail(),
                appointment.getDoctor().getName(),
                appointment.getPatient().getName(),
                dateStr,
                appointment.getTimeSlot()
            );
            logger.info("Sent 30-min reminder email to doctor: {}", appointment.getDoctor().getEmail());
        } catch (Exception e) {
            logger.error("Failed to send 30-min email to doctor {}: {}", 
                appointment.getDoctor().getEmail(), e.getMessage(), e);
        }

        sentReminders.add(key);
        logger.info("✓ Sent 30-minute reminder (web + email) for appointment {}", appointment.getId());
    }

    private void send15MinuteReminder(Appointment appointment, LocalDateTime appointmentTime) {
        String key = appointment.getId() + "_15";
        
        if (sentReminders.contains(key)) {
            return;
        }

        String timeStr = appointmentTime.toLocalTime().format(DateTimeFormatter.ofPattern("h:mm a"));
        String dateStr = appointment.getAppointmentDate().toString();
        
        // Send to patient - Web notification
        String patientMessage = "Your appointment with Dr. " + appointment.getDoctor().getName() + 
            " is starting in 15 minutes at " + timeStr + ". Please be ready!";
        Notification patientNotif = createNotification(
            appointment.getPatient(),
            "Appointment Starting Soon",
            patientMessage,
            "APPOINTMENT_REMINDER"
        );
        notificationRepository.save(patientNotif);
        realTimeNotificationService.sendNotificationToUser(
            appointment.getPatient().getId(), 
            "APPOINTMENT_REMINDER", 
            patientMessage
        );
        
        // Send email to patient
        try {
            emailService.sendAppointmentReminderToPatient(
                appointment.getPatient().getEmail(),
                appointment.getPatient().getName(),
                appointment.getDoctor().getName(),
                dateStr,
                appointment.getTimeSlot(),
                appointment.getConsultationType()
            );
        } catch (Exception e) {
            logger.error("Failed to send email to patient: {}", e.getMessage());
        }

        // Send to doctor - Web notification
        String doctorMessage = "Appointment with " + appointment.getPatient().getName() + 
            " is starting in 15 minutes at " + timeStr;
        Notification doctorNotif = createNotification(
            appointment.getDoctor(),
            "Appointment Starting Soon",
            doctorMessage,
            "APPOINTMENT_REMINDER"
        );
        notificationRepository.save(doctorNotif);
        realTimeNotificationService.sendNotificationToUser(
            appointment.getDoctor().getId(), 
            "APPOINTMENT_REMINDER", 
            doctorMessage
        );
        
        // Send email to doctor
        try {
            emailService.sendAppointmentReminderToDoctor(
                appointment.getDoctor().getEmail(),
                appointment.getDoctor().getName(),
                appointment.getPatient().getName(),
                dateStr,
                appointment.getTimeSlot()
            );
            logger.info("Sent 15-min reminder email to doctor: {}", appointment.getDoctor().getEmail());
        } catch (Exception e) {
            logger.error("Failed to send 15-min email to doctor {}: {}", 
                appointment.getDoctor().getEmail(), e.getMessage(), e);
        }

        sentReminders.add(key);
        logger.info("✓ Sent 15-minute reminder (web + email) for appointment {}", appointment.getId());
    }

    private Notification createNotification(com.medvault.backend.models.User user, String title, String message, String type) {
        Notification notification = new Notification();
        notification.setUserId(user.getId());
        notification.setMessage(message);
        notification.setType(type);
        notification.setRead(false);
        return notification;
    }

    private void cleanupOldReminders() {
        // Keep only today's reminders
        if (sentReminders.size() > 1000) {
            sentReminders.clear();
            logger.info("Cleared reminder cache to prevent memory issues");
        }
    }
}
