package com.hostel.controller;

import com.hostel.dto.AttendanceReportDTO;
import com.hostel.service.AttendanceReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class AttendanceReportController {

    private final AttendanceReportService reportService;

    @PostMapping("/api/admin/reports/attendance")
    @PreAuthorize("hasRole('ADMIN') or hasRole('WARDEN')")
    public ResponseEntity<byte[]> downloadAttendanceReport(@RequestBody AttendanceReportDTO dto) throws Exception {
        byte[] report = reportService.generateAttendanceReport(dto);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        headers.setContentDispositionFormData("attachment", "attendance_report.xlsx");

        return ResponseEntity.ok()
                .headers(headers)
                .body(report);
    }
}