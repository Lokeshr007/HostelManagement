package com.hostel.dto;

import lombok.Data;

@Data
public class AttendanceReportDTO {
    private Long hostelId;
    private Long floorId;
    private Integer year;  // academic year: 1st, 2nd, 3rd, 4th
    private Integer month;  // 1-12
    private Integer yearValue;  // 2026
    private String format;  // EXCEL, PDF
    private String fromDate;
    private String toDate;
}