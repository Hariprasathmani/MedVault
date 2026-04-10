package com.medvault.backend.controllers;

import com.medvault.backend.dto.ApiResponse;
import com.medvault.backend.dto.JwtResponse;
import com.medvault.backend.dto.LoginRequest;
import com.medvault.backend.dto.SignupRequest;
import com.medvault.backend.models.DoctorProfile;
import com.medvault.backend.models.PatientProfile;
import com.medvault.backend.models.User;
import com.medvault.backend.repository.DoctorProfileRepository;
import com.medvault.backend.repository.PatientProfileRepository;
import com.medvault.backend.repository.UserRepository;
import com.medvault.backend.security.JwtUtils;
import com.medvault.backend.service.OtpService;
import com.medvault.backend.service.EmailService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/auth")
public class AuthController {

        @Autowired
        AuthenticationManager authenticationManager;

        @Autowired
        UserRepository userRepository;

        @Autowired
        DoctorProfileRepository doctorProfileRepository;

        @Autowired
        PatientProfileRepository patientProfileRepository;

        @Autowired
        PasswordEncoder encoder;

        @Autowired
        JwtUtils jwtUtils;

        @Autowired
        OtpService otpService;

        @Autowired
        EmailService emailService;

        @PostMapping("/login")
        public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
                try {
                        // Check if user exists
                        User user = userRepository.findByEmail(loginRequest.getEmail()).orElse(null);
                        if (user == null) {
                                return ResponseEntity.status(401)
                                                .body(new ApiResponse<>(false, null, "Invalid credentials. User not found."));
                        }

                        Authentication authentication = authenticationManager.authenticate(
                                        new UsernamePasswordAuthenticationToken(loginRequest.getEmail(),
                                                        loginRequest.getPassword()));

                        SecurityContextHolder.getContext().setAuthentication(authentication);
                        String jwt = jwtUtils.generateJwtToken(authentication);

                        org.springframework.security.core.userdetails.User userDetails = (org.springframework.security.core.userdetails.User) authentication
                                        .getPrincipal();

                        User authenticatedUser = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

                        return ResponseEntity.ok(new ApiResponse<JwtResponse>(true, new JwtResponse(jwt,
                                        authenticatedUser.getId(),
                                        authenticatedUser.getEmail(),
                                        authenticatedUser.getName(),
                                        authenticatedUser.getRole(),
                                        authenticatedUser.getAvatar()), "Login successful"));
                } catch (Exception e) {
                        return ResponseEntity.status(401)
                                        .body(new ApiResponse<>(false, null, "Invalid credentials or server error. Please try again."));
                }
        }

        @PostMapping("/send-otp")
        public ResponseEntity<?> sendOtp(@RequestBody Map<String, String> request) {
                String email = request.get("email");
                if (email == null || email.trim().isEmpty()) {
                        return ResponseEntity.badRequest().body(new ApiResponse<>(false, null, "Email is required"));
                }
                if (userRepository.existsByEmail(email)) {
                        return ResponseEntity.badRequest()
                                        .body(new ApiResponse<>(false, null, "Error: Email is already in use!"));
                }

                String otp = otpService.generateOtp(email);
                emailService.sendOtpEmail(email, otp);

                return ResponseEntity.ok(new ApiResponse<>(true, null, "OTP sent successfully"));
        }

        @PostMapping("/forgot-password")
        public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
                String email = request.get("email");
                if (email == null || email.trim().isEmpty()) {
                        return ResponseEntity.badRequest().body(new ApiResponse<>(false, null, "Email is required"));
                }

                // Check if user exists
                User user = userRepository.findByEmail(email).orElse(null);
                if (user == null) {
                        return ResponseEntity.badRequest()
                                        .body(new ApiResponse<>(false, null, "No account found with this email address"));
                }

                // Generate OTP for password reset
                String otp = otpService.generateOtp(email);
                emailService.sendPasswordResetOtpEmail(email, otp, user.getName());

                return ResponseEntity.ok(new ApiResponse<>(true, null, "Password reset OTP sent to your email"));
        }

        @PostMapping("/reset-password")
        public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
                String email = request.get("email");
                String otp = request.get("otp");
                String newPassword = request.get("newPassword");

                if (email == null || email.trim().isEmpty()) {
                        return ResponseEntity.badRequest().body(new ApiResponse<>(false, null, "Email is required"));
                }
                if (otp == null || otp.trim().isEmpty()) {
                        return ResponseEntity.badRequest().body(new ApiResponse<>(false, null, "OTP is required"));
                }
                if (newPassword == null || newPassword.trim().isEmpty()) {
                        return ResponseEntity.badRequest().body(new ApiResponse<>(false, null, "New password is required"));
                }

                // Verify OTP
                if (!otpService.validateOtp(email, otp)) {
                        return ResponseEntity.badRequest()
                                        .body(new ApiResponse<>(false, null, "Invalid or expired OTP"));
                }

                // Find user and update password
                User user = userRepository.findByEmail(email).orElse(null);
                if (user == null) {
                        return ResponseEntity.badRequest()
                                        .body(new ApiResponse<>(false, null, "User not found"));
                }

                // Update password
                user.setPassword(encoder.encode(newPassword));
                userRepository.save(user);

                // Send confirmation email
                emailService.sendPasswordResetConfirmationEmail(email, user.getName());

                return ResponseEntity.ok(new ApiResponse<>(true, null, "Password reset successfully"));
        }

        @PostMapping("/google-login")
        public ResponseEntity<?> googleLogin(@RequestBody Map<String, String> request) {
                String email = request.get("email");
                String name = request.get("name");
                String googleId = request.get("googleId");
                String role = request.get("role");
                String avatar = request.get("avatar");

                if (email == null || email.trim().isEmpty()) {
                        return ResponseEntity.badRequest().body(new ApiResponse<>(false, null, "Email is required"));
                }
                if (name == null || name.trim().isEmpty()) {
                        return ResponseEntity.badRequest().body(new ApiResponse<>(false, null, "Name is required"));
                }
                if (googleId == null || googleId.trim().isEmpty()) {
                        return ResponseEntity.badRequest().body(new ApiResponse<>(false, null, "Google ID is required"));
                }

                // Set default role if not provided
                if (role == null || role.trim().isEmpty()) {
                        role = "ROLE_PATIENT";
                } else {
                        role = role.equals("doctor") ? "ROLE_DOCTOR" : "ROLE_PATIENT";
                }

                User user = userRepository.findByEmail(email).orElse(null);

                if (user == null) {
                        // Create new user with Google authentication
                        user = new User(email, encoder.encode(googleId), name, role);
                        
                        // Set avatar from Google or generate one
                        if (avatar != null && !avatar.trim().isEmpty()) {
                                user.setAvatar(avatar);
                        } else {
                                user.setAvatar("https://ui-avatars.com/api/?name=" + name.replace(" ", "+") + "&background=0ea5e9&color=fff");
                        }
                        
                        userRepository.save(user);

                        // Create profile based on role
                        if (role.equals("ROLE_DOCTOR")) {
                                DoctorProfile profile = new DoctorProfile();
                                profile.setUser(user);
                                doctorProfileRepository.save(profile);
                        } else {
                                PatientProfile profile = new PatientProfile();
                                profile.setUser(user);
                                patientProfileRepository.save(profile);
                        }
                } else {
                        // Update existing user's avatar if provided
                        if (avatar != null && !avatar.trim().isEmpty()) {
                                user.setAvatar(avatar);
                                userRepository.save(user);
                        }
                }

                // Generate JWT token
                String jwt = jwtUtils.generateJwtTokenFromUsername(user.getEmail());

                return ResponseEntity.ok(new ApiResponse<JwtResponse>(true, new JwtResponse(jwt,
                                user.getId(),
                                user.getEmail(),
                                user.getName(),
                                user.getRole(),
                                user.getAvatar()), "Google login successful"));
        }

        @PostMapping("/register")
        public ResponseEntity<?> registerUser(@Valid @RequestBody SignupRequest signUpRequest) {
                if (userRepository.existsByEmail(signUpRequest.getEmail())) {
                        return ResponseEntity
                                        .badRequest()
                                        .body(new ApiResponse<Object>(false, null, "Error: Email is already in use!"));
                }

                // Verify OTP
                if (!otpService.validateOtp(signUpRequest.getEmail(), signUpRequest.getOtp())) {
                        return ResponseEntity
                                        .badRequest()
                                        .body(new ApiResponse<Object>(false, null, "Error: Invalid or expired OTP!"));
                }

                // Create new user's account
                String role = signUpRequest.getRole() != null && !signUpRequest.getRole().isEmpty()
                                ? signUpRequest.getRole()
                                : "ROLE_PATIENT";

                User user = new User(signUpRequest.getEmail(),
                                encoder.encode(signUpRequest.getPassword()),
                                signUpRequest.getName(),
                                role);

                // Save User
                userRepository.save(user);

                // If it's a doctor, create an empty profile
                if (role.equals("ROLE_DOCTOR")) {
                        DoctorProfile profile = new DoctorProfile();
                        profile.setUser(user);
                        doctorProfileRepository.save(profile);
                } else if (role.equals("ROLE_PATIENT")) {
                        PatientProfile profile = new PatientProfile();
                        profile.setUser(user);
                        patientProfileRepository.save(profile);
                }

                // Auto-login after registration
                String jwt = jwtUtils.generateJwtTokenFromUsername(user.getEmail());

                return ResponseEntity.ok(new ApiResponse<JwtResponse>(true, new JwtResponse(jwt,
                                user.getId(),
                                user.getEmail(),
                                user.getName(),
                                user.getRole(),
                                user.getAvatar()), "User registered successfully!"));
        }

        @GetMapping("/me")
        public ResponseEntity<?> getCurrentUser() {
                Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
                if (authentication == null || !authentication.isAuthenticated()
                                || authentication.getPrincipal().equals("anonymousUser")) {
                        return ResponseEntity.status(401)
                                        .body(new ApiResponse<Object>(false, null, "Not authenticated"));
                }

                org.springframework.security.core.userdetails.User userDetails = (org.springframework.security.core.userdetails.User) authentication
                                .getPrincipal();
                User user = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();

                return ResponseEntity.ok(new ApiResponse<JwtResponse>(true, new JwtResponse(null,
                                user.getId(),
                                user.getEmail(),
                                user.getName(),
                                user.getRole(),
                                user.getAvatar()), "Current user fetched successfully"));
        }
}
