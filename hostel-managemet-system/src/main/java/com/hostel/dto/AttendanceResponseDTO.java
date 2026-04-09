package com.hostel.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class AttendanceResponseDTO {
    private Long id;
    private Long studentId;
    private String studentName;
    private String rollNumber;  // Add this field
    private LocalDate date;
    private String status;      // "P", "A", "OD"
    private Boolean isEditable;
}