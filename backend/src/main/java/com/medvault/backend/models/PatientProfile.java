package com.medvault.backend.models;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.Period;
import java.util.Date;

@Entity
@Table(name = "patient_profiles")
@Data
@NoArgsConstructor
public class PatientProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Link to User
    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Temporal(TemporalType.DATE)
    private Date dateOfBirth;

    private String gender;

    private String contactNumber;

    @Column(columnDefinition = "TEXT")
    private String address;

    @Column(columnDefinition = "TEXT")
    private String medicalHistory;

    // =============================
    // Calculate Age from DOB
    // =============================
    @Transient
    public Integer getAge() {
        if (dateOfBirth == null) {
            return null;
        }

        LocalDate dob = new java.sql.Date(dateOfBirth.getTime()).toLocalDate();
        return Period.between(dob, LocalDate.now()).getYears();
    }
}