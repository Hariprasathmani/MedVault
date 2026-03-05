package com.medvault.backend.service;

import com.medvault.backend.models.Appointment;
import com.medvault.backend.models.HealthCheckupReminder;
import com.medvault.backend.models.Notification;
import com.medvault.backend.models.PrescriptionReminder;
import com.medvault.backend.repository.AppointmentRepository;
import com.medvault.backend.repository.HealthCheckupReminderRepository;
import com.medvault.backend.repository.NotificationRepository;
import com.medvault.backend.repository.PrescriptionReminderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class ReminderService {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private PrescriptionReminderRepository prescriptionReminderRepository;

    @Autowired
    private HealthCheckupReminderRepository healthCheckupReminderRepository;

    @Autowired
    private EmailService emailService;

    // Runs every day at 8 AM for appointment reminders
    @Scheduled(cron = "0 0 8 * * ?")
    public void sendAppointmentReminders() {
        LocalDate tomorrow = LocalDate.now().plusDays(1);

        List<Appointment> upcomingAppointments = appointmentRepository.findAll().stream()
                .filter(a -> tomorrow.equals(a.getAppointmentDate()) &&
                        ("APPROVED".equals(a.getStatus()) || "PENDING".equals(a.getStatus())))
                .toList();

        for (Appointment appointment : upcomingAppointments) {
            // Notify Patient
            Notification patientNotification = new Notification();
            patientNotification.setUserId(appointment.getPatient().getId());
            patientNotification
                    .setMessage("Reminder: You have an appointment tomorrow at " + appointment.getTimeSlot() +
                            " with Dr. " + appointment.getDoctor().getName());
            patientNotification.setType("INFO");
            notificationRepository.save(patientNotification);

            // Send email reminder to patient
            emailService.sendAppointmentReminderToPatient(
                appointment.getPatient().getEmail(),
                appointment.getPatient().getName(),
                appointment.getDoctor().getName(),
                appointment.getAppointmentDate().toString(),
                appointment.getTimeSlot(),
                appointment.getConsultationType()
            );

            // Notify Doctor
            Notification doctorNotification = new Notification();
            doctorNotification.setUserId(appointment.getDoctor().getId());
            doctorNotification.setMessage("Reminder: You have an appointment tomorrow at " + appointment.getTimeSlot() +
                    " with Patient " + appointment.getPatient().getName());
            doctorNotification.setType("INFO");
            notificationRepository.save(doctorNotification);

            // Send email reminder to doctor
            emailService.sendAppointmentReminderToDoctor(
                appointment.getDoctor().getEmail(),
                appointment.getDoctor().getName(),
                appointment.getPatient().getName(),
                appointment.getAppointmentDate().toString(),
                appointment.getTimeSlot()
            );
        }
    }

    // Runs every day at 9 AM for prescription refill reminders
    @Scheduled(cron = "0 0 9 * * ?")
    public void sendPrescriptionRefillReminders() {
        LocalDate today = LocalDate.now();
        LocalDate threeDaysFromNow = today.plusDays(3);

        List<PrescriptionReminder> upcomingRefills = prescriptionReminderRepository
                .findByRefillDateAndReminderSentFalse(threeDaysFromNow);

        for (PrescriptionReminder reminder : upcomingRefills) {
            // Create in-app notification
            Notification notification = new Notification();
            notification.setUserId(reminder.getPatient().getId());
            notification.setMessage("Reminder: Your prescription for " + reminder.getMedicationName() +
                    " needs refill on " + reminder.getRefillDate());
            notification.setType("WARNING");
            notificationRepository.save(notification);

            // Send email
            emailService.sendEmail(
                    reminder.getPatient().getEmail(),
                    "Prescription Refill Reminder",
                    "Dear " + reminder.getPatient().getName() + ",\n\n" +
                            "This is a reminder that your prescription for " + reminder.getMedicationName() +
                            " is due for refill on " + reminder.getRefillDate() + ".\n\n" +
                            "Please contact your doctor or pharmacy to arrange a refill.\n\n" +
                            "Best regards,\nMedVault Team"
            );

            // Mark as sent
            reminder.setReminderSent(true);
            prescriptionReminderRepository.save(reminder);
        }
    }

    // Runs every day at 10 AM for health checkup reminders
    @Scheduled(cron = "0 0 10 * * ?")
    public void sendHealthCheckupReminders() {
        LocalDate today = LocalDate.now();
        LocalDate oneWeekFromNow = today.plusDays(7);

        List<HealthCheckupReminder> upcomingCheckups = healthCheckupReminderRepository
                .findByDueDateAndReminderSentFalse(oneWeekFromNow);

        for (HealthCheckupReminder reminder : upcomingCheckups) {
            // Create in-app notification
            Notification notification = new Notification();
            notification.setUserId(reminder.getPatient().getId());
            notification.setMessage("Reminder: Your " + reminder.getCheckupType() +
                    " is due on " + reminder.getDueDate());
            notification.setType("INFO");
            notificationRepository.save(notification);

            // Send email
            emailService.sendEmail(
                    reminder.getPatient().getEmail(),
                    "Health Checkup Reminder",
                    "Dear " + reminder.getPatient().getName() + ",\n\n" +
                            "This is a reminder that your " + reminder.getCheckupType() +
                            " is due on " + reminder.getDueDate() + ".\n\n" +
                            "Please schedule an appointment with your healthcare provider.\n\n" +
                            "Best regards,\nMedVault Team"
            );

            // Mark as sent
            reminder.setReminderSent(true);
            healthCheckupReminderRepository.save(reminder);
        }
    }
}
