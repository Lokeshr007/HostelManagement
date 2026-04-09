package com.hostel.dto;

import com.hostel.entity.Gender;
import lombok.Data;

@Data
public class StudentRegistrationRequest {
    private String rollNumber;
    private String registrationNumber;
    private String fullName;
    private String department;
    private String year;
    private String phone;
    private String email;
    private String password;
    private Gender gender;
}