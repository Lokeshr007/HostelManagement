package com.hostel.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentProfileUpdateRequest {
    private String fullName;
    private String phone;
    private String email;
    private String emergencyContact;
    
    // Password fields
    private String currentPassword;
    private String newPassword;
    private String confirmPassword;
}
