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

    // Patient who owns the record
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private User patient;

    // Doctor or healthcare professional who uploaded the record
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "healthcare_professional_id")
    private User healthcareProfessional;

    // Title of the medical document
    private String title;

    // Category of record (Lab Report, Prescription, etc.)
    private String category;

    // File location (encrypted file path)
    private String fileUrl;

    // Date when the file was uploaded
    private LocalDateTime uploadDate;

    // Date when the document was created
    private LocalDate documentDate;

    // Additional notes
    @Column(columnDefinition = "TEXT")
    private String notes;

    // Soft delete flag
    private boolean deleted = false;

    // When it was deleted
    private LocalDateTime deletedAt;

    // File size
    private String fileSize;

    // File content type (PDF, JPG etc.)
    private String contentType;

    // Automatically set upload date
    @PrePersist
    protected void onCreate() {
        if (uploadDate == null) {
            uploadDate = LocalDateTime.now();
        }
    }

    // Soft delete method
    public void markAsDeleted() {
        this.deleted = true;
        this.deletedAt = LocalDateTime.now();
    }
}