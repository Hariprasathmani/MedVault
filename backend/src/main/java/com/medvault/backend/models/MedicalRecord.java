package com.medvault.backend.models;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "medical_records")
@Data
@NoArgsConstructor
public class MedicalRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private User patient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "healthcare_professional_id")
    private User healthcareProfessional;

    private String title;

    private String category; // e.g., "Lab Report", "Prescription", "Diagnosis", "Vaccination", "Imaging"

    private String fileUrl; // Path to the encrypted document

    private LocalDateTime uploadDate;

    private LocalDate documentDate; // Date when the medical document was created/issued

    @Column(columnDefinition = "TEXT")
    private String notes;

    private boolean deleted = false; // Soft delete flag

    private LocalDateTime deletedAt;

    private String fileSize; // Store original file size

    private String contentType; // Store original content type

    @PrePersist
    protected void onCreate() {
        if (uploadDate == null) {
            uploadDate = LocalDateTime.now();
        }
    }

    public void markAsDeleted() {
        this.deleted = true;
        this.deletedAt = LocalDateTime.now();
    }
}
