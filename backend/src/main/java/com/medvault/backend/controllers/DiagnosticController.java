package com.medvault.backend.controllers;

import com.medvault.backend.dto.ApiResponse;
import com.medvault.backend.models.User;
import com.medvault.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/diagnostic")
public class DiagnosticController {

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder passwordEncoder;

    /**
     * Check if users exist in database
     */
    @GetMapping("/users")
    public ResponseEntity<?> checkUsers() {
        List<User> users = userRepository.findAll();
        
        List<Map<String, Object>> userList = users.stream().map(user -> {
            Map<String, Object> userInfo = new HashMap<>();
            userInfo.put("id", user.getId());
            userInfo.put("email", user.getEmail());
            userInfo.put("name", user.getName());
            userInfo.put("role", user.getRole());
            userInfo.put("hasPassword", user.getPassword() != null && !user.getPassword().isEmpty());
            return userInfo;
        }).collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("totalUsers", users.size());
        response.put("users", userList);

        return ResponseEntity.ok(new ApiResponse<>(true, response, "Users fetched successfully"));
    }

    /**
     * Test password verification
     */
    @PostMapping("/test-password")
    public ResponseEntity<?> testPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String password = request.get("password");

        User user = userRepository.findByEmail(email).orElse(null);
        
        if (user == null) {
            return ResponseEntity.ok(new ApiResponse<>(false, null, "User not found with email: " + email));
        }

        boolean matches = passwordEncoder.matches(password, user.getPassword());

        Map<String, Object> result = new HashMap<>();
        result.put("email", email);
        result.put("userExists", true);
        result.put("passwordMatches", matches);
        result.put("userName", user.getName());
        result.put("userRole", user.getRole());

        return ResponseEntity.ok(new ApiResponse<>(true, result, 
            matches ? "Password matches!" : "Password does not match"));
    }

    /**
     * Reset test user passwords
     */
    @PostMapping("/reset-passwords")
    public ResponseEntity<?> resetPasswords() {
        int updated = 0;

        // Reset patient passwords
        User patient1 = userRepository.findByEmail("michael.smith@example.com").orElse(null);
        if (patient1 != null) {
            patient1.setPassword(passwordEncoder.encode("password123"));
            userRepository.save(patient1);
            updated++;
        }

        User patient2 = userRepository.findByEmail("sarah.jenkins@example.com").orElse(null);
        if (patient2 != null) {
            patient2.setPassword(passwordEncoder.encode("password123"));
            userRepository.save(patient2);
            updated++;
        }

        // Reset doctor passwords
        User doctor1 = userRepository.findByEmail("dr.roberts@medvault.com").orElse(null);
        if (doctor1 != null) {
            doctor1.setPassword(passwordEncoder.encode("secureDoc!"));
            userRepository.save(doctor1);
            updated++;
        }

        User doctor2 = userRepository.findByEmail("dr.chen@medvault.com").orElse(null);
        if (doctor2 != null) {
            doctor2.setPassword(passwordEncoder.encode("secureDoc!"));
            userRepository.save(doctor2);
            updated++;
        }

        return ResponseEntity.ok(new ApiResponse<>(true, updated, 
            "Reset " + updated + " user passwords"));
    }
}
