package com.hostel.dto;

import lombok.Data;

@Data
public class FloorAssignmentDTO {
    private Long wardenId;
    private Long floorId;
    private String designation;
}