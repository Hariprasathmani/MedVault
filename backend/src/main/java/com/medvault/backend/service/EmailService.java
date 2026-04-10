package com.medvault.backend.service;

import org.springframework.stereotype.Service;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    /**
     * Generic email sender
     */
    public void sendEmail(String toEmail, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject(subject);
            message.setText(body);

            mailSender.send(message);
            logger.info("Email sent successfully to {}", toEmail);
        } catch (Exception e) {
            logger.error("Failed to send email to {}", toEmail, e);
        }
    }

    /**
     * Sends OTP email
     */
    public void sendOtpEmail(String toEmail, String otp) {

        String subject = "MedVault Registration - Your OTP Code";

        String body = "Welcome to MedVault!\n\n"
                + "Your One-Time Password (OTP) is: " + otp + "\n\n"
                + "This code will expire in 5 minutes.\n\n"
                + "Thank you,\nThe MedVault Team";

        sendEmail(toEmail, subject, body);
    }

    /**
     * Sends password reset OTP email
     */
    public void sendPasswordResetOtpEmail(String toEmail, String otp, String userName) {

        String subject = "MedVault - Password Reset Request";

        String body = "Dear " + userName + ",\n\n"
                + "We received a request to reset your password for your MedVault account.\n\n"
                + "Your One-Time Password (OTP) for password reset is: " + otp + "\n\n"
                + "This code will expire in 5 minutes.\n\n"
                + "If you did not request this password reset, please ignore this email.\n\n"
                + "Thank you,\nThe MedVault Team";

        sendEmail(toEmail, subject, body);
    }

    /**
     * Sends password reset confirmation email
     */
    public void sendPasswordResetConfirmationEmail(String toEmail, String userName) {

        String subject = "MedVault - Password Reset Successful";

        String body = "Dear " + userName + ",\n\n"
                + "Your password has been successfully reset for your MedVault account.\n\n"
                + "If you did not make this change, please contact our support team immediately.\n\n"
                + "For security reasons, we recommend:\n"
                + "- Using a strong, unique password\n"
                + "- Not sharing your password with anyone\n"
                + "- Logging out from shared devices\n\n"
                + "Thank you,\nThe MedVault Team";

        sendEmail(toEmail, subject, body);
    }

    /**
     * Appointment booking email
     */
    public void sendAppointmentBookingEmail(String patientEmail, String patientName,
                                            String doctorName, String date, String timeSlot) {

        String subject = "MedVault - Appointment Request Submitted";

        String body = "Dear " + patientName + ",\n\n"
                + "Your appointment request has been submitted successfully.\n\n"
                + "Doctor: Dr. " + doctorName + "\n"
                + "Date: " + date + "\n"
                + "Time: " + timeSlot + "\n"
                + "Status: Pending Approval\n\n"
                + "You will receive confirmation once the doctor approves your request.\n\n"
                + "Thank you,\nThe MedVault Team";

        sendEmail(patientEmail, subject, body);
    }

    /**
     * Doctor notification for new appointment
     */
    public void sendNewAppointmentNotificationToDoctor(String doctorEmail, String doctorName,
                                                       String patientName, String date,
                                                       String timeSlot, String reason) {

        String subject = "MedVault - New Appointment Request";

        String body = "Dear Dr. " + doctorName + ",\n\n"
                + "You have received a new appointment request.\n\n"
                + "Patient: " + patientName + "\n"
                + "Date: " + date + "\n"
                + "Time: " + timeSlot + "\n"
                + "Reason: " + reason + "\n\n"
                + "Please log in to your dashboard to approve or reject this request.\n\n"
                + "Thank you,\nThe MedVault Team";

        sendEmail(doctorEmail, subject, body);
    }

    /**
     * Appointment approved email
     */
    public void sendAppointmentApprovedEmail(String patientEmail, String patientName,
                                             String doctorName, String date,
                                             String timeSlot, String consultationType) {

        String subject = "MedVault - Appointment Approved";

        String body = "Dear " + patientName + ",\n\n"
                + "Your appointment has been approved.\n\n"
                + "Doctor: Dr. " + doctorName + "\n"
                + "Date: " + date + "\n"
                + "Time: " + timeSlot + "\n"
                + "Type: " + consultationType + "\n\n"
                + "Thank you,\nThe MedVault Team";

        sendEmail(patientEmail, subject, body);
    }

    /**
     * Appointment rejected email
     */
    public void sendAppointmentRejectedEmail(String patientEmail, String patientName,
                                             String doctorName, String date, String timeSlot) {

        String subject = "MedVault - Appointment Request Update";

        String body = "Dear " + patientName + ",\n\n"
                + "Your appointment request has not been approved.\n\n"
                + "Doctor: Dr. " + doctorName + "\n"
                + "Date: " + date + "\n"
                + "Time: " + timeSlot + "\n\n"
                + "Please try booking another slot.\n\n"
                + "Thank you,\nThe MedVault Team";

        sendEmail(patientEmail, subject, body);
    }

    /**
     * Appointment completed email
     */
    public void sendAppointmentCompletedEmail(String patientEmail, String patientName,
                                              String doctorName, String date) {

        String subject = "MedVault - Consultation Completed";

        String body = "Dear " + patientName + ",\n\n"
                + "Your consultation with Dr. " + doctorName + " on " + date + " has been completed.\n\n"
                + "Your medical records have been updated.\n\n"
                + "Thank you,\nThe MedVault Team";

        sendEmail(patientEmail, subject, body);
    }

    /**
     * Appointment cancelled notification to doctor
     */
    public void sendAppointmentCancelledToDoctor(String doctorEmail, String doctorName,
                                                 String patientName, String date,
                                                 String timeSlot) {

        String subject = "MedVault - Appointment Cancelled";

        String body = "Dear Dr. " + doctorName + ",\n\n"
                + "An appointment has been cancelled.\n\n"
                + "Patient: " + patientName + "\n"
                + "Date: " + date + "\n"
                + "Time: " + timeSlot + "\n\n"
                + "Thank you,\nThe MedVault Team";

        sendEmail(doctorEmail, subject, body);
    }

    /**
     * Appointment reminder to patient
     */
    public void sendAppointmentReminderToPatient(String patientEmail, String patientName,
                                                 String doctorName, String date,
                                                 String timeSlot, String consultationType) {

        String subject = "MedVault - Appointment Reminder";

        String body = "Dear " + patientName + ",\n\n"
                + "Reminder for your upcoming appointment.\n\n"
                + "Doctor: Dr. " + doctorName + "\n"
                + "Date: " + date + "\n"
                + "Time: " + timeSlot + "\n"
                + "Type: " + consultationType + "\n\n"
                + "Thank you,\nThe MedVault Team";

        sendEmail(patientEmail, subject, body);
    }

    /**
     * Appointment reminder to doctor
     */
    public void sendAppointmentReminderToDoctor(String doctorEmail, String doctorName,
                                                String patientName, String date,
                                                String timeSlot) {

        String subject = "MedVault - Appointment Reminder";

        String body = "Dear Dr. " + doctorName + ",\n\n"
                + "Reminder for your upcoming appointment.\n\n"
                + "Patient: " + patientName + "\n"
                + "Date: " + date + "\n"
                + "Time: " + timeSlot + "\n\n"
                + "Thank you,\nThe MedVault Team";

        sendEmail(doctorEmail, subject, body);
    }
}