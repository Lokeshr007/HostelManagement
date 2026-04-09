package com.hostel.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class LeaveResponseDTO {
    private Long id;
    private Long studentId;
    private String studentName;
    private String rollNumber;  // Add this field
    private LocalDate fromDate;
    private LocalDate toDate;
    private String reason;
    private String status;
    private String remarks;
}