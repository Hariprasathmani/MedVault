package com.medvault.backend.repository;

import com.medvault.backend.models.HealthCheckupReminder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface HealthCheckupReminderRepository extends JpaRepository<HealthCheckupReminder, Long> {
    List<HealthCheckupReminder> findByPatientId(Long patientId);
    List<HealthCheckupReminder> findByDueDateAndReminderSentFalse(LocalDate dueDate);
}
