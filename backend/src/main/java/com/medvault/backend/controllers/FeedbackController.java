package com.medvault.backend.controllers;

import com.medvault.backend.dto.ApiResponse;
import com.medvault.backend.models.Feedback;
import com.medvault.backend.models.User;
import com.medvault.backend.repository.FeedbackRepository;
import com.medvault.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/feedback")
public class FeedbackController {

    @Autowired
    private FeedbackRepository feedbackRepository;

    @Autowired
    private UserRepository userRepository;

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String currentPrincipalName = authentication.getName();
        return userRepository.findByEmail(currentPrincipalName)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<?> getDoctorFeedback(@PathVariable Long doctorId) {
        List<Feedback> feedbacks = feedbackRepository.findByDoctorIdOrderByCreatedAtDesc(doctorId);
        
        // Calculate average rating
        double averageRating = feedbacks.stream()
                .mapToInt(Feedback::getRating)
                .average()
                .orElse(0.0);

        Map<String, Object> response = new HashMap<>();
        response.put("feedbacks", feedbacks);
        response.put("averageRating", Math.round(averageRating * 10.0) / 10.0);
        response.put("totalFeedbacks", feedbacks.size());

        return ResponseEntity.ok(new ApiResponse<>(true, response, "Feedback retrieved successfully"));
    }

    @GetMapping("/my-feedback")
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> getMyFeedback() {
        User patient = getCurrentUser();
        List<Feedback> feedbacks = feedbackRepository.findByPatientIdOrderByCreatedAtDesc(patient.getId());
        return ResponseEntity.ok(new ApiResponse<>(true, feedbacks, "Your feedback retrieved successfully"));
    }

    @GetMapping("/doctor-stats/{doctorId}")
    public ResponseEntity<?> getDoctorStats(@PathVariable Long doctorId) {
        List<Feedback> feedbacks = feedbackRepository.findByDoctorId(doctorId);
        
        Map<Integer, Long> ratingDistribution = new HashMap<>();
        for (int i = 1; i <= 5; i++) {
            final int rating = i;
            long count = feedbacks.stream().filter(f -> f.getRating() == rating).count();
            ratingDistribution.put(rating, count);
        }

        double averageRating = feedbacks.stream()
                .mapToInt(Feedback::getRating)
                .average()
                .orElse(0.0);

        Map<String, Object> stats = new HashMap<>();
        stats.put("averageRating", Math.round(averageRating * 10.0) / 10.0);
        stats.put("totalFeedbacks", feedbacks.size());
        stats.put("ratingDistribution", ratingDistribution);

        return ResponseEntity.ok(new ApiResponse<>(true, stats, "Doctor stats retrieved successfully"));
    }
}