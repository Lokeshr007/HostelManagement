package com.hostel.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class AttendanceRequestDTO {
    private Long studentId;
    private LocalDate date;
    private Boolean present;
}