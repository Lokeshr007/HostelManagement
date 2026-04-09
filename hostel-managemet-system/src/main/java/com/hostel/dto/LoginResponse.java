package com.hostel.dto;

import lombok.Data;

@Data
public class LoginResponse {
    private String token;
    private String role;
    private String name;
    private Long id;

    // Warden specific fields
    private Long wardenId;
    private String wardenName;
    private String assignedHostel;
    private String assignedFloor;
}