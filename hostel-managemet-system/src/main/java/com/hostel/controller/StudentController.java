package com.hostel.controller;


import com.hostel.dto.*;

import com.hostel.repository.ODRecordRepository;
import com.hostel.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/student")
@RequiredArgsConstructor
@PreAuthorize("hasRole('STUDENT')")
public class StudentController {

    private final StudentService studentService;
    private final AttendanceService attendanceService;
    private final FeeService feeService;
    private final MessMenuService messMenuService;
    private final LeaveService leaveService;
    private final ODRecordService odRecordService;

    @GetMapping("/profile")
    public StudentResponseDTO getProfile() {
        // Get current logged-in student ID from security context
        Long studentId = getCurrentStudentId();
        return studentService.getStudentById(studentId);
    }

    @PostMapping("/register")
    public String registerStudent(@RequestBody StudentRegistrationRequest request) {
        studentService.registerStudent(request);
        return "Student registered successfully";
    }

    @GetMapping("/attendance")
    public List<AttendanceResponseDTO> getMyAttendance() {
        Long studentId = getCurrentStudentId();
        return attendanceService.getAttendanceByStudent(studentId);
    }

    // In StudentController.java, update this method:
    @GetMapping("/fees")
    public List<FeeResponseDTO> getMyFees() {
        Long studentId = getCurrentStudentId();
        return feeService.getFeesByStudent(studentId);
    }

    @GetMapping("/mess-menu")
    public List<MessMenuDTO> getMessMenuForMyHostel() {
        Long studentId = getCurrentStudentId();
        return messMenuService.getMenuForStudent(studentId);
    }

    @GetMapping("/dashboard")
    public StudentDashboardDTO getDashboard() {
        Long studentId = getCurrentStudentId();
        return studentService.getDashboardStats(studentId);
    }

    @PutMapping("/profile")
    public StudentResponseDTO updateProfile(@RequestBody StudentProfileUpdateRequest request) {
        Long studentId = getCurrentStudentId();
        return studentService.updateStudent(studentId, request);
    }

    @GetMapping("/leaves")
    public List<LeaveResponseDTO> getMyLeaves() {
        Long studentId = getCurrentStudentId();
        return leaveService.getLeavesByStudent(studentId);
    }

    @PostMapping("/leaves/apply")
    public String applyLeave(@RequestBody LeaveRequestDTO dto) {
        dto.setStudentId(getCurrentStudentId());
        leaveService.applyLeave(dto);
        return "Leave application submitted";
    }

    @GetMapping("/od-records")
    public List<ODResponseDTO> getMyODRecords() {
        Long studentId = getCurrentStudentId();
        return odRecordService.getMyODHistory(studentId);
    }

    @PostMapping("/od/apply")
    public String applyOD(@RequestBody ODRequestDTO dto) {
        dto.setStudentId(getCurrentStudentId());
        odRecordService.applyOD(dto);
        return "OD application submitted";
    }

    @DeleteMapping("/od/{id}")
    public String withdrawOD(@PathVariable Long id) {
        Long studentId = getCurrentStudentId();
        odRecordService.withdrawOD(id, studentId);
        return "OD application withdrawn";
    }

    @DeleteMapping("/leaves/{id}")
    public String withdrawLeave(@PathVariable Long id) {
        Long studentId = getCurrentStudentId();
        leaveService.withdrawLeave(id, studentId);
        return "Leave application withdrawn";
    }

    private Long getCurrentStudentId() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String rollNumber;
        if (principal instanceof UserDetails) {
            rollNumber = ((UserDetails) principal).getUsername();
        } else {
            rollNumber = principal.toString();
        }
        
        return studentService.findByRollNumber(rollNumber).getId();
    }
}