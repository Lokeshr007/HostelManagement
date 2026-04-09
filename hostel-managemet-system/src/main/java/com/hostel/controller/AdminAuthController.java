package com.hostel.controller;


import com.hostel.dto.LoginRequest;
import com.hostel.dto.LoginResponse;
import com.hostel.entity.Admin;
import com.hostel.repository.AdminRepository;
import com.hostel.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminAuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final AdminRepository adminRepository;

    @PostMapping("/login")
    public LoginResponse login(@RequestBody LoginRequest request) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );
        UserDetails user = (UserDetails) auth.getPrincipal();
        String role = "ADMIN";

        // Fetch admin ID from database
        Admin admin = adminRepository.findByAdminId(user.getUsername())
                .orElseThrow(() -> new RuntimeException("Admin not found"));
        Long userId = admin.getId();

        // Generate token with 3 arguments
        String token = jwtUtil.generateToken(user.getUsername(), role, userId);

        LoginResponse response = new LoginResponse();
        response.setToken(token);
        response.setRole(role);
        response.setName(user.getUsername());
        response.setId(userId);
        return response;
    }
}