package com.medvault.backend.repository;

import com.medvault.backend.models.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    
    @Query("SELECT c FROM ChatMessage c WHERE c.appointmentId = :appointmentId ORDER BY c.timestamp ASC")
    List<ChatMessage> findByAppointmentId(@Param("appointmentId") Long appointmentId);
    
    @Query("SELECT c FROM ChatMessage c WHERE (c.senderId = :userId OR c.receiverId = :userId) ORDER BY c.timestamp DESC")
    List<ChatMessage> findAllByUser(@Param("userId") Long userId);
    
    @Query("SELECT c FROM ChatMessage c WHERE (c.senderId = :userId1 AND c.receiverId = :userId2) OR (c.senderId = :userId2 AND c.receiverId = :userId1) ORDER BY c.timestamp ASC")
    List<ChatMessage> findBetweenUsers(@Param("userId1") Long userId1, @Param("userId2") Long userId2);
    
    @Query("SELECT c FROM ChatMessage c WHERE (c.senderId = :userId OR c.receiverId = :userId) AND c.isRead = false")
    List<ChatMessage> findUnreadMessages(@Param("userId") Long userId);
    
    @Query("SELECT COUNT(c) FROM ChatMessage c WHERE c.receiverId = :userId AND c.isRead = false")
    Long countUnreadMessages(@Param("userId") Long userId);
}
