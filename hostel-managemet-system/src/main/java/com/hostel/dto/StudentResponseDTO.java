package com.hostel.dto;

import com.hostel.entity.Gender;
import lombok.Data;

@Data
public class StudentResponseDTO {
    private Long id;
    private String rollNumber;
    private String registrationNumber;
    private String fullName;
    private String department;
    private String year;
    private String phone;
    private String email;
    private Gender gender;
    private String hostelName;
    private Long floorId;
    private String floorNumber;
    private String roomNumber;
}