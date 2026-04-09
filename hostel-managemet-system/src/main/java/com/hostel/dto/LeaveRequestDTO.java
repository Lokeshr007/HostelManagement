package com.hostel.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class LeaveRequestDTO {
    private Long studentId;
    private LocalDate fromDate;
    private LocalDate toDate;
    private String reason;
}