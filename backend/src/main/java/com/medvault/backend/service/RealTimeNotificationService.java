package com.medvault.backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
public class RealTimeNotificationService {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    public void sendNotificationToUser(Long userId, String type, String message) {
        Map<String, Object> notification = new HashMap<>();
        notification.put("type", type);
        notification.put("message", message);
        notification.put("timestamp", LocalDateTime.now());
        notification.put("id", System.currentTimeMillis());

        messagingTemplate.convertAndSendToUser(
            userId.toString(), 
            "/queue/notifications", 
            notification
        );
    }

    public void sendAppointmentUpdate(Long patientId, Long doctorId, String status, String message) {
        Map<String, Object> update = new HashMap<>();
        update.put("type", "APPOINTMENT_UPDATE");
        update.put("status", status);
        update.put("message", message);
        update.put("timestamp", LocalDateTime.now());

        // Send to both patient and doctor
        messagingTemplate.convertAndSendToUser(patientId.toString(), "/queue/appointments", update);
        messagingTemplate.convertAndSendToUser(doctorId.toString(), "/queue/appointments", update);
    }

    public void sendRecordAccessAlert(Long patientId, String doctorName, String action) {
        Map<String, Object> alert = new HashMap<>();
        alert.put("type", "RECORD_ACCESS");
        alert.put("action", action);
        alert.put("doctor", doctorName);
        alert.put("message", "Dr. " + doctorName + " " + action + " your medical records");
        alert.put("timestamp", LocalDateTime.now());

        messagingTemplate.convertAndSendToUser(patientId.toString(), "/queue/alerts", alert);
    }

    public void sendSystemAlert(String message, String level) {
        Map<String, Object> alert = new HashMap<>();
        alert.put("type", "SYSTEM_ALERT");
        alert.put("level", level);
        alert.put("message", message);
        alert.put("timestamp", LocalDateTime.now());

        messagingTemplate.convertAndSend("/topic/system", alert);
    }
}