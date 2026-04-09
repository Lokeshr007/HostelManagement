package com.hostel.dto;

import lombok.Data;

@Data
public class RoomAllocationDTO {
    private Long studentId;
    private String roomNumber;
    private Boolean automatic;  // true for auto, false for manual
    private Integer preferredYear;  // for auto allocation
}