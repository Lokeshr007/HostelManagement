package com.hostel.dto;

import lombok.Data;

@Data
public class WardenDashboardStatsDTO {
    private long totalStudents;
    private long presentToday;
    private long absentToday;
    private long pendingLeaves;
    private long availableRooms;
    private long pendingODs;
    private double monthlyAttendancePercentage;
}
