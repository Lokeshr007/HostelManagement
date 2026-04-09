package com.hostel.dto;

import lombok.Data;

@Data
public class RoomDTO {
    private Long id;
    private String roomNumber;
    private Long hostelId;
    private Long floorId;  // Add this field
    private Integer capacity;
    private Integer currentOccupancy;
    private String status;
    private Boolean isCornerRoom;
}