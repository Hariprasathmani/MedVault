package com.medvault.backend.controllers;

import com.medvault.backend.dto.ApiResponse;
import com.medvault.backend.models.ChatMessage;
import com.medvault.backend.repository.ChatMessageRepository;
import com.medvault.backend.exception.BadRequestException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/chat")
public class ChatController {

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    private static final String UPLOAD_DIR = "uploads/chat-files/";

    @PostMapping("/send")
    public ResponseEntity<?> sendMessage(@RequestBody ChatMessage message) {
        if (message.getSenderId() == null || message.getReceiverId() == null) {
            throw new BadRequestException("Sender and receiver IDs are required");
        }
        
        // Message can be empty if there's a file attachment
        if ((message.getMessage() == null || message.getMessage().trim().isEmpty()) && 
            message.getFileName() == null) {
            throw new BadRequestException("Message or file attachment is required");
        }

        // Set appointmentId to null if it's 0
        if (message.getAppointmentId() != null && message.getAppointmentId() == 0) {
            message.setAppointmentId(null);
        }

        ChatMessage savedMessage = chatMessageRepository.save(message);
        
        // Send real-time notification via WebSocket (if configured)
        try {
            messagingTemplate.convertAndSend("/topic/chat/" + message.getReceiverId(), savedMessage);
        } catch (Exception e) {
            // WebSocket not configured, skip
        }
        
        return ResponseEntity.ok(new ApiResponse<>(true, savedMessage, "Message sent"));
    }

    @GetMapping("/appointment/{appointmentId}")
    public ResponseEntity<?> getAppointmentChat(@PathVariable Long appointmentId) {
        List<ChatMessage> messages = chatMessageRepository.findByAppointmentId(appointmentId);
        return ResponseEntity.ok(new ApiResponse<>(true, messages, "Chat history fetched"));
    }

    @GetMapping("/between/{userId1}/{userId2}")
    public ResponseEntity<?> getChatBetweenUsers(@PathVariable Long userId1, @PathVariable Long userId2) {
        List<ChatMessage> messages = chatMessageRepository.findBetweenUsers(userId1, userId2);
        return ResponseEntity.ok(new ApiResponse<>(true, messages, "Chat history fetched"));
    }

    @GetMapping("/conversations/{userId}")
    public ResponseEntity<?> getUserConversations(@PathVariable Long userId) {
        // Get all unique users who have messaged or been messaged by this user
        List<ChatMessage> allMessages = chatMessageRepository.findUnreadMessages(userId);
        // For simplicity, return all messages involving this user
        return ResponseEntity.ok(new ApiResponse<>(true, allMessages, "Conversations fetched"));
    }

    @GetMapping("/unread/{userId}")
    public ResponseEntity<?> getUnreadCount(@PathVariable Long userId) {
        Long count = chatMessageRepository.countUnreadMessages(userId);
        return ResponseEntity.ok(new ApiResponse<>(true, count, "Unread count fetched"));
    }

    @PutMapping("/mark-read/{messageId}")
    public ResponseEntity<?> markAsRead(@PathVariable Long messageId) {
        ChatMessage message = chatMessageRepository.findById(messageId)
            .orElseThrow(() -> new BadRequestException("Message not found"));
        
        message.setIsRead(true);
        chatMessageRepository.save(message);
        
        return ResponseEntity.ok(new ApiResponse<>(true, null, "Message marked as read"));
    }

    @PutMapping("/mark-all-read")
    public ResponseEntity<?> markAllAsRead(@RequestBody Map<String, Long> request) {
        Long userId = request.get("userId");
        List<ChatMessage> unreadMessages = chatMessageRepository.findUnreadMessages(userId);
        
        unreadMessages.forEach(msg -> msg.setIsRead(true));
        chatMessageRepository.saveAll(unreadMessages);
        
        return ResponseEntity.ok(new ApiResponse<>(true, null, "All messages marked as read"));
    }

    @PostMapping("/send-with-file")
    public ResponseEntity<?> sendMessageWithFile(
            @RequestParam("senderId") Long senderId,
            @RequestParam("receiverId") Long receiverId,
            @RequestParam(value = "appointmentId", required = false) Long appointmentId,
            @RequestParam("message") String message,
            @RequestParam("file") MultipartFile file) {
        
        if (senderId == null || receiverId == null) {
            throw new BadRequestException("Sender and receiver IDs are required");
        }

        try {
            // Create upload directory if it doesn't exist
            Path uploadPath = Paths.get(UPLOAD_DIR);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Generate unique filename
            String originalFilename = file.getOriginalFilename();
            String fileExtension = originalFilename.substring(originalFilename.lastIndexOf("."));
            String uniqueFilename = UUID.randomUUID().toString() + fileExtension;
            
            // Save file
            Path filePath = uploadPath.resolve(uniqueFilename);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // Create chat message with file info
            ChatMessage chatMessage = new ChatMessage();
            chatMessage.setSenderId(senderId);
            chatMessage.setReceiverId(receiverId);
            chatMessage.setAppointmentId(appointmentId);
            chatMessage.setMessage(message != null && !message.trim().isEmpty() ? message : "Sent a file");
            chatMessage.setFileName(originalFilename);
            chatMessage.setFileUrl("/api/chat/files/" + uniqueFilename);
            chatMessage.setFileType(file.getContentType());
            chatMessage.setFileSize(file.getSize());

            ChatMessage savedMessage = chatMessageRepository.save(chatMessage);

            // Send real-time notification via WebSocket
            try {
                messagingTemplate.convertAndSend("/topic/chat/" + receiverId, savedMessage);
            } catch (Exception e) {
                // WebSocket not configured, skip
            }

            return ResponseEntity.ok(new ApiResponse<>(true, savedMessage, "Message with file sent"));

        } catch (IOException e) {
            throw new BadRequestException("Failed to upload file: " + e.getMessage());
        }
    }

    @GetMapping("/files/{filename}")
    public ResponseEntity<?> downloadFile(@PathVariable String filename) {
        try {
            Path filePath = Paths.get(UPLOAD_DIR).resolve(filename);
            
            if (!Files.exists(filePath)) {
                throw new BadRequestException("File not found");
            }

            byte[] fileContent = Files.readAllBytes(filePath);
            String contentType = Files.probeContentType(filePath);
            
            return ResponseEntity.ok()
                    .header("Content-Type", contentType != null ? contentType : "application/octet-stream")
                    .header("Content-Disposition", "inline; filename=\"" + filename + "\"")
                    .body(fileContent);

        } catch (IOException e) {
            throw new BadRequestException("Failed to download file: " + e.getMessage());
        }
    }
}
