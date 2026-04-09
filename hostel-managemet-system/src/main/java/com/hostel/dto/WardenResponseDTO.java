package com.hostel.dto;

import lombok.Data;

@Data
public class WardenResponseDTO {
    private Long id;
    private String staffId;
    private String fullName;
    private String phone;
    // Remove active field if present
}