package com.medvault.backend.models;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Entity
@Table(name = "health_checkup_reminders")
@Data
@NoArgsConstructor
public class HealthCheckupReminder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private User patient;

    private String checkupType; // e.g., "Annual Physical", "Dental Checkup", "Eye Exam"

    private LocalDate dueDate;

    private boolean reminderSent = false;

    private String notes;
}
