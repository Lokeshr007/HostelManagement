package com.hostel.controller;

import com.hostel.dto.LoginRequest;
import com.hostel.dto.LoginResponse;
import com.hostel.entity.Warden;
import com.hostel.repository.WardenRepository;
import com.hostel.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;
import com.hostel.repository.StudentRepository;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;
    private final WardenRepository wardenRepository;
    private final StudentRepository studentRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            Authentication auth = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
            );
            UserDetails user = (UserDetails) auth.getPrincipal();
            String role = user.getAuthorities().iterator().next().getAuthority().replace("ROLE_", "");
            Long userId = extractUserId(request.getUsername(), role);
            String token = jwtUtil.generateToken(user.getUsername(), role, userId);

            LoginResponse response = new LoginResponse();
            response.setToken(token);
            response.setRole(role);
            response.setName(user.getUsername());
            response.setId(userId);

            // Add warden details if role is WARDEN
            if ("WARDEN".equals(role)) {
                Warden warden = wardenRepository.findByStaffId(request.getUsername()).orElse(null);
                if (warden != null) {
                    response.setWardenId(warden.getId());
                    response.setWardenName(warden.getFullName());
                    response.setAssignedHostel(warden.getAssignedHostelName());
                    response.setAssignedFloor(warden.getAssignedFloorNumber());
                }
            }

            return ResponseEntity.ok(response);
        } catch (BadCredentialsException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Invalid username or password"));
        } catch (AuthenticationException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Login failed: " + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("message", "An error occurred during login"));
        }
    }

    private Long extractUserId(String username, String role) {
        if ("WARDEN".equals(role)) {
            return wardenRepository.findByStaffId(username).map(Warden::getId).orElse(0L);
        } else if ("STUDENT".equals(role)) {
            return studentRepository.findByRollNumber(username).map(s -> s.getId()).orElse(0L);
        }
        return 0L;
    }
}