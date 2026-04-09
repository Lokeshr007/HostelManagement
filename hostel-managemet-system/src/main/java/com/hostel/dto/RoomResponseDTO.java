package com.hostel.dto;

import lombok.Data;

@Data
public class RoomResponseDTO {
    private Long id;
    private String roomNumber;
    private String roomType; // e.g. STANDARD, PREMIUM
    private Integer capacity;
    private Integer occupancy;
    private String status;
}
