package com.medvault.backend.repository;

import com.medvault.backend.models.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FeedbackRepository extends JpaRepository<Feedback, Long> {

    List<Feedback> findByDoctorId(Long doctorId);

    List<Feedback> findByDoctorIdOrderByCreatedAtDesc(Long doctorId);


    List<Feedback> findByPatientIdOrderByCreatedAtDesc(Long patientId);

}