package com.hostel.dto;

import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class BulkAttendanceRequestDTO {
    private LocalDate date;
    private List<StudentAttendanceInfo> attendanceList;

    @Data
    public static class StudentAttendanceInfo {
        private Long studentId;
        private Boolean present;
    }
}
