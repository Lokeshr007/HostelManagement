package com.hostel.dto;

import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentDashboardDTO {
    // Identity Information
    private String fullName;
    private String rollNumber;
    private String roomNumber;
    private String floor;
    private String hostelName;
    
    // Statistics
    private Double attendancePercentage;
    private Double feeDue;
    private Long pendingODCount;
    private Long pendingLeaveCount;
    private Long unreadNoticesCount;
    
    // Status Indicators
    private String activeLeaveStatus; // "On Leave until [date]" or null
    private String latestComplaintStatus; // "OPEN: [Category]" or "RESOLVED"
    
    // Alerts
    private String roomAllocationAlert; // "Room not yet allocated" or null
    private String leaveReEntryWarning; // "Your leave has expired..." or null
}
