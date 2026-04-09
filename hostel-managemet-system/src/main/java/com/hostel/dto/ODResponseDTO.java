package com.hostel.dto;
import lombok.Data;
import java.time.LocalDate;

@Data
public class ODResponseDTO {
    private Long id;
    private Long studentId;
    private String studentName;
    private LocalDate fromDate;
    private LocalDate toDate;
    private String reason;
    private Integer totalDays;
    private String status;
    private java.time.LocalDate entryDate;
    private String remarks;
}