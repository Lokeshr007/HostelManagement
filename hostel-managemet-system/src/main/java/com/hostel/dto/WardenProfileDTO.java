package com.hostel.dto;

import lombok.Data;

@Data
public class WardenProfileDTO {
    private String staffId;
    private String fullName;
    private String phone;
    private String assignedHostel;
    private Integer assignedFloor;
    private String studentYear;
}
