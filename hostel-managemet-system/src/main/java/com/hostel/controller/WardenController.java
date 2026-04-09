package com.hostel.controller;

import com.hostel.dto.*;
import com.hostel.entity.*;
import com.hostel.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/warden")
@RequiredArgsConstructor
@PreAuthorize("hasRole('WARDEN')")
public class WardenController {

    private final WardenService wardenService;
    private final AttendanceService attendanceService;
    private final LeaveService leaveService;
    private final StudentService studentService;
    private final FeeService feeService;
    private final RoomService roomService;

    // Get current warden profile
    @GetMapping("/profile")
    public WardenResponseDTO getProfile() {
        Long wardenId = getCurrentWardenId();
        return wardenService.getWardenById(wardenId);
    }

    // Change password
    @PostMapping("/change-password")
    public String changePassword(@RequestBody Map<String, String> request) {
        Long wardenId = getCurrentWardenId();
        wardenService.changePassword(wardenId, request.get("oldPassword"), request.get("newPassword"));
        return "Password changed successfully";
    }

    // Dashboard stats
    @GetMapping("/dashboard")
    public Map<String, Object> getDashboardStats() {
        Long wardenId = getCurrentWardenId();
        return wardenService.getDashboardStats(wardenId);
    }

    // Get all students under this warden
    @GetMapping("/students")
    public List<StudentResponseDTO> getMyStudents() {
        Long wardenId = getCurrentWardenId();
        return studentService.getStudentsByWarden(wardenId);
    }

    // Get student details
    @GetMapping("/students/{studentId}")
    public StudentResponseDTO getStudentDetails(@PathVariable Long studentId) {
        Long wardenId = getCurrentWardenId();
        return studentService.getStudentById(studentId, wardenId);
    }

    // Search students
    @GetMapping("/students/search")
    public List<StudentResponseDTO> searchStudents(@RequestParam String query) {
        Long wardenId = getCurrentWardenId();
        return studentService.searchStudentsByWarden(wardenId, query);
    }

    // Mark attendance (individual)
    @PostMapping("/attendance/mark")
    public String markAttendance(@RequestBody AttendanceRequestDTO dto) {
        Long wardenId = getCurrentWardenId();
        attendanceService.markAttendanceByWarden(dto, wardenId);
        return "Attendance marked successfully";
    }

    // Bulk attendance marking
    @PostMapping("/attendance/bulk")
    public String markBulkAttendance(@RequestBody BulkAttendanceRequestDTO request) {
        attendanceService.bulkMarkAttendance(request);
        return request.getAttendanceList().size() + " attendance records marked";
    }

    // Get attendance for a specific date
    @GetMapping("/attendance/date/{date}")
    public List<AttendanceResponseDTO> getAttendanceByDate(@PathVariable String date) {
        Long wardenId = getCurrentWardenId();
        return attendanceService.getAttendanceByDateByWarden(wardenId, LocalDate.parse(date));
    }

    // Get today's attendance for all students
    @GetMapping("/attendance/today")
    public List<AttendanceResponseDTO> getTodayAttendance() {
        Long wardenId = getCurrentWardenId();
        return attendanceService.getTodayAttendanceByWarden(wardenId);
    }

    // Get attendance for a specific student
    @GetMapping("/attendance/student/{studentId}")
    public List<AttendanceResponseDTO> getStudentAttendance(@PathVariable Long studentId) {
        Long wardenId = getCurrentWardenId();
        return attendanceService.getAttendanceByStudent(studentId, wardenId);
    }

    // Get monthly attendance report
    @GetMapping("/attendance/report")
    public ResponseEntity<byte[]> downloadAttendanceReport(@RequestParam Map<String, String> params) throws Exception {
        AttendanceReportDTO dto = new AttendanceReportDTO();
        if (params.containsKey("month")) dto.setMonth(Integer.parseInt(params.get("month")));
        if (params.containsKey("year")) dto.setYearValue(Integer.parseInt(params.get("year")));
        if (params.containsKey("fromDate")) dto.setFromDate(params.get("fromDate"));
        if (params.containsKey("toDate")) dto.setToDate(params.get("toDate"));
        
        Long wardenId = getCurrentWardenId();
        byte[] report = attendanceService.generateWardenAttendanceReport(wardenId, dto);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        headers.setContentDispositionFormData("attachment", "attendance_report.xlsx");

        return ResponseEntity.ok().headers(headers).body(report);
    }

    // Get all rooms in warden's floor
    @GetMapping("/rooms")
    public List<RoomDTO> getMyRooms() {
        Long wardenId = getCurrentWardenId();
        return roomService.getRoomsByWarden(wardenId);
    }

    // Get available rooms
    @GetMapping("/rooms/available")
    public List<RoomDTO> getAvailableRooms() {
        Long wardenId = getCurrentWardenId();
        return roomService.getAvailableRoomsByWarden(wardenId);
    }

    // Allocate room to student
    @PostMapping("/rooms/allocate")
    public String allocateRoom(@RequestBody RoomAllocationDTO dto) {
        Long wardenId = getCurrentWardenId();
        return roomService.allocateRoomByWarden(dto, wardenId);
    }

    // Vacate room
    @PutMapping("/rooms/vacate/{studentId}")
    public String vacateRoom(@PathVariable Long studentId) {
        Long wardenId = getCurrentWardenId();
        return roomService.vacateRoomByWarden(studentId, wardenId);
    }

    // Shift student to another room
    @PutMapping("/rooms/shift/{studentId}")
    public String shiftRoom(@PathVariable Long studentId, @RequestParam String newRoomNumber) {
        Long wardenId = getCurrentWardenId();
        return roomService.shiftRoom(studentId, newRoomNumber, wardenId);
    }

    // Get pending leave requests
    @GetMapping("/leaves/pending")
    public List<LeaveResponseDTO> getPendingLeaves() {
        Long wardenId = getCurrentWardenId();
        return leaveService.getPendingLeavesByWarden(wardenId);
    }

    // Get all leave requests (with filters)
    @GetMapping("/leaves")
    public List<LeaveResponseDTO> getAllLeaves(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String fromDate,
            @RequestParam(required = false) String toDate) {
        Long wardenId = getCurrentWardenId();
        return leaveService.getLeavesByWarden(wardenId, status, fromDate, toDate);
    }

    // Approve leave
    @PostMapping("/leaves/{leaveId}/approve")
    public String approveLeave(@PathVariable Long leaveId, @RequestBody(required = false) Map<String, String> remarks) {
        Long wardenId = getCurrentWardenId();
        String remark = remarks != null ? remarks.get("remark") : null;
        leaveService.approveLeave(leaveId, wardenId, remark);
        return "Leave approved successfully";
    }

    // Reject leave
    @PostMapping("/leaves/{leaveId}/reject")
    public String rejectLeave(@PathVariable Long leaveId, @RequestBody(required = false) Map<String, String> remarks) {
        Long wardenId = getCurrentWardenId();
        String remark = remarks != null ? remarks.get("remark") : null;
        leaveService.rejectLeave(leaveId, wardenId, remark);
        return "Leave rejected";
    }

    // Mark OD for student
    @PostMapping("/od/mark")
    public String markOD(@RequestBody ODRequestDTO dto) {
        Long wardenId = getCurrentWardenId();
        return wardenService.markOD(dto, wardenId);
    }

    // Get OD records for students
    @GetMapping("/od/students")
    public List<ODResponseDTO> getODRecords(@RequestParam Map<String, String> params) {
        Long wardenId = getCurrentWardenId();
        return wardenService.getODRecords(wardenId, params);
    }

    // Approve OD
    @PostMapping("/od/{id}/approve")
    public String approveOD(@PathVariable Long id) {
        Long wardenId = getCurrentWardenId();
        wardenService.approveOD(id, wardenId);
        return "OD approved and fee recalculated";
    }

    // Reject OD
    @PostMapping("/od/{id}/reject")
    public String rejectOD(@PathVariable Long id, @RequestParam String reason) {
        Long wardenId = getCurrentWardenId();
        wardenService.rejectOD(id, wardenId, reason);
        return "OD rejected";
    }

    // --- Leave Management ---
    @GetMapping("/leaves")
    public List<LeaveApplication> getLeaves(@RequestParam(required = false) String status) {
        Long wardenId = getCurrentWardenId();
        return wardenService.getLeaves(wardenId, status);
    }

    @PostMapping("/leaves/{id}/approve")
    public String approveLeave(@PathVariable Long id) {
        Long wardenId = getCurrentWardenId();
        wardenService.approveLeave(id, wardenId);
        return "Leave approved";
    }

    @PostMapping("/leaves/{id}/reject")
    public String rejectLeave(@PathVariable Long id, @RequestParam String reason) {
        Long wardenId = getCurrentWardenId();
        wardenService.rejectLeave(id, wardenId, reason);
        return "Leave rejected";
    }

    @PostMapping("/leaves/{id}/re-entry")
    public String logReEntry(@PathVariable Long id) {
        Long wardenId = getCurrentWardenId();
        wardenService.logReEntry(id, wardenId);
        return "Student re-entry logged";
    }

    @GetMapping("/leaves/active")
    public List<LeaveApplication> getActiveLeaves() {
        Long wardenId = getCurrentWardenId();
        return wardenService.getActiveLeaves(wardenId);
    }

    // --- Complaint Management ---
    @GetMapping("/complaints")
    public List<Complaint> getComplaints() {
        Long wardenId = getCurrentWardenId();
        return wardenService.getComplaintsByWarden(wardenId);
    }

    @PostMapping("/complaints/{id}/manage")
    public String manageComplaint(@PathVariable Long id, @RequestParam String action, @RequestParam String remarks, @RequestParam(required = false) String assignedTo) {
        Long wardenId = getCurrentWardenId();
        wardenService.manageComplaint(id, wardenId, action, remarks, assignedTo);
        return "Complaint updated";
    }

    // --- Visitor & Gate Pass ---
    @PostMapping("/visitor/log")
    public String logVisitor(@RequestBody VisitorLog log) {
        Long wardenId = getCurrentWardenId();
        wardenService.logVisitor(log, wardenId);
        return "Visitor logged";
    }

    @PostMapping("/gatepass/issue")
    public String issueGatePass(@RequestBody GatePass gp) {
        Long wardenId = getCurrentWardenId();
        wardenService.issueGatePass(gp, wardenId);
        return "Gate pass issued";
    }

    // --- Room Inspection ---
    @PostMapping("/rooms/inspect")
    public String inspectRoom(@RequestBody RoomInspection ri) {
        Long wardenId = getCurrentWardenId();
        wardenService.inspectRoom(ri, wardenId);
        return "Room inspection recorded";
    }

    // --- Student Records ---
    @PostMapping("/student/{id}/disciplinary")
    public String logDisciplinary(@PathVariable Long id, @RequestParam String note) {
        Long wardenId = getCurrentWardenId();
        wardenService.logDisciplinary(id, wardenId, note);
        return "Disciplinary note logged";
    }

    @PostMapping("/student/{id}/night-check")
    public String markNightCheck(@PathVariable Long id, @RequestParam boolean present, @RequestParam(required = false) String remarks) {
        Long wardenId = getCurrentWardenId();
        wardenService.markNightCheck(id, wardenId, present, remarks);
        return "Night check recorded";
    }

    // Get fee status of all students
    @GetMapping("/fees/students")
    public List<FeeResponseDTO> getStudentFees() {
        Long wardenId = getCurrentWardenId();
        return feeService.getFeesByWarden(wardenId);
    }

    // Get fee details for a specific student
    @GetMapping("/fees/student/{studentId}")
    public List<FeeResponseDTO> getStudentFeeDetails(@PathVariable Long studentId) {
        Long wardenId = getCurrentWardenId();
        return feeService.getFeesByStudent(studentId, wardenId);
    }

    // Download floor fee report
    @GetMapping("/fees/report")
    public ResponseEntity<byte[]> downloadFeeReport() throws Exception {
        Long wardenId = getCurrentWardenId();
        byte[] report = feeService.generateFeeReport(wardenId);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        headers.setContentDispositionFormData("attachment", "fee_report_" + LocalDate.now() + ".xlsx");

        return ResponseEntity.ok().headers(headers).body(report);
    }

    // Generate fee receipt
    @GetMapping("/fees/receipt/{feeId}")
    public ResponseEntity<byte[]> downloadFeeReceipt(@PathVariable Long feeId) {
        byte[] receipt = feeService.generateFeeReceipt(feeId);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
        headers.setContentDispositionFormData("attachment", "fee_receipt_" + feeId + ".pdf");

        return ResponseEntity.ok().headers(headers).body(receipt);
    }

    // Get today's mess menu
    @GetMapping("/mess-menu/today")
    public MessMenuDTO getTodayMessMenu() {
        return wardenService.getTodayMessMenu();
    }

    // Get weekly mess menu
    @GetMapping("/mess-menu/weekly")
    public List<MessMenuDTO> getWeeklyMessMenu() {
        return wardenService.getWeeklyMessMenu();
    }

    // Get room occupancy statistics
    @GetMapping("/stats/rooms")
    public Map<String, Object> getRoomStats() {
        Long wardenId = getCurrentWardenId();
        return roomService.getRoomStatistics(wardenId);
    }

    // Get attendance statistics
    @GetMapping("/stats/attendance")
    public Map<String, Object> getAttendanceStats(
            @RequestParam int month,
            @RequestParam int year) {
        Long wardenId = getCurrentWardenId();
        return attendanceService.getAttendanceStatistics(wardenId, month, year);
    }

    private Long getCurrentWardenId() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String username;
        if (principal instanceof UserDetails) {
            username = ((UserDetails) principal).getUsername();
        } else {
            username = principal.toString();
        }
        return wardenService.findByStaffId(username).getId();
    }
}