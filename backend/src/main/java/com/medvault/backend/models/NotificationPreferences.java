package com.medvault.backend.models;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalTime;

@Entity
@Table(name = "notification_preferences")
@Data
@NoArgsConstructor
public class NotificationPreferences {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    // Email notification preferences
    private boolean emailAppointmentReminders = true;
    private boolean emailPrescriptionReminders = true;
    private boolean emailHealthCheckupReminders = true;
    private boolean emailAccessAlerts = true;
    private boolean emailAppointmentUpdates = true;

    // In-app notification preferences
    private boolean inAppAppointmentReminders = true;
    private boolean inAppPrescriptionReminders = true;
    private boolean inAppHealthCheckupReminders = true;
    private boolean inAppAccessAlerts = true;
    private boolean inAppAppointmentUpdates = true;

    // Quiet hours
    private boolean enableQuietHours = false;
    private LocalTime quietHoursStart = LocalTime.of(22, 0); // 10 PM
    private LocalTime quietHoursEnd = LocalTime.of(8, 0);    // 8 AM

    // Frequency preferences
    private int appointmentReminderHours = 24; // Hours before appointment
    private int prescriptionReminderDays = 3;  // Days before refill
    private int healthCheckupReminderDays = 7; // Days before checkup
}