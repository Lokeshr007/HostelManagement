package com.hostel.dto;

import lombok.Data;

@Data
public class WardenFloorAssignmentDTO {
    private Long id;
    private Long wardenId;
    private String wardenName;
    private Long floorId;
    private Integer floorNumber;
    private String hostelName;
    private String designation;
}