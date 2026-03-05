package com.medvault.backend.repository;

import com.medvault.backend.models.PrescriptionReminder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface PrescriptionReminderRepository extends JpaRepository<PrescriptionReminder, Long> {
    List<PrescriptionReminder> findByPatientId(Long patientId);
    List<PrescriptionReminder> findByRefillDateAndReminderSentFalse(LocalDate refillDate);
}
