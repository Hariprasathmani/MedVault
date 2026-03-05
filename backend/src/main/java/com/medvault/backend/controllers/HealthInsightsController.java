package com.medvault.backend.controllers;

import com.medvault.backend.dto.ApiResponse;
import com.medvault.backend.models.User;
import com.medvault.backend.repository.UserRepository;
import com.medvault.backend.service.HealthInsightsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/health-insights")
public class HealthInsightsController {

    @Autowired
    private HealthInsightsService healthInsightsService;

    @Autowired
    private UserRepository userRepository;

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String currentPrincipalName = authentication.getName();
        return userRepository.findByEmail(currentPrincipalName)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @GetMapping
    @PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> getHealthInsights() {
        User patient = getCurrentUser();
        var insights = healthInsightsService.generateHealthInsights(patient);
        return ResponseEntity.ok(new ApiResponse<>(true, insights, "Health insights generated successfully"));
    }
}