package com.hostel.service;

import com.hostel.dto.*;
import com.hostel.entity.*;
import com.hostel.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.time.LocalDate;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final StudentRepository studentRepository;
    private final WardenFloorAssignmentRepository assignmentRepository;
    private final ODRecordRepository odRecordRepository;
    private final AttendanceReportService reportService;

    @Transactional
    public void markAttendanceByWarden(AttendanceRequestDTO dto, Long wardenId) {
        // Just wrap it as a bulk of 1 for consistent logic
        BulkAttendanceRequestDTO bulk = new BulkAttendanceRequestDTO();
        bulk.setDate(dto.getDate());
        BulkAttendanceRequestDTO.StudentAttendanceInfo info = new BulkAttendanceRequestDTO.StudentAttendanceInfo();
        info.setStudentId(dto.getStudentId());
        info.setPresent(dto.getPresent());
        bulk.setAttendanceList(List.of(info));
        bulkMarkAttendance(bulk);
    }

    @Transactional
    public void bulkMarkAttendance(BulkAttendanceRequestDTO dto) {
        LocalDate date = dto.getDate();
        if (date.isAfter(LocalDate.now())) {
            throw new RuntimeException("Cannot mark attendance for future dates");
        }
        
        // Security: Check if date is within 3-day edit window for Wardens
        if (date.isBefore(LocalDate.now().minusDays(3))) {
            throw new RuntimeException("Cannot mark/edit attendance older than 3 days. Contact Admin.");
        }

        for (BulkAttendanceRequestDTO.StudentAttendanceInfo info : dto.getAttendanceList()) {
            Student student = studentRepository.findById(info.getStudentId())
                    .orElseThrow(() -> new RuntimeException("Student not found: " + info.getStudentId()));

            // Skip if student has approved OD for this date (strictly read-only)
            if (hasApprovedOD(student, date)) {
                continue;
            }

            Optional<Attendance> existing = attendanceRepository.findByStudentAndDate(student, date);
            Attendance attendance = existing.orElse(new Attendance());

            attendance.setStudent(student);
            attendance.setDate(date);
            attendance.setPresent(info.getPresent());
            attendanceRepository.save(attendance);
        }
    }

    public List<AttendanceResponseDTO> getAttendanceByDateByWarden(Long wardenId, LocalDate date) {
        if (date.isAfter(LocalDate.now())) {
            return List.of(); 
        }

        List<Long> floorIds = getWardenFloorIds(wardenId);
        if (floorIds.isEmpty()) return List.of();

        List<Student> students = studentRepository.findByAssignedFloorIdIn(floorIds);
        List<AttendanceResponseDTO> result = new ArrayList<>();
        
        boolean isEditable = !date.isBefore(LocalDate.now().minusDays(3));

        for (Student student : students) {
            AttendanceResponseDTO dto = new AttendanceResponseDTO();
            dto.setStudentId(student.getId());
            dto.setStudentName(student.getFullName());
            dto.setRollNumber(student.getRollNumber());
            dto.setDate(date);
            dto.setIsEditable(isEditable);

            if (hasApprovedOD(student, date)) {
                dto.setStatus("OD");
                dto.setIsEditable(false); 
            } else {
                attendanceRepository.findByStudentAndDate(student, date).ifPresentOrElse(
                    a -> dto.setStatus(a.getPresent() ? "P" : "A"),
                    () -> dto.setStatus("A") // Default is ABSENT
                );
            }
            result.add(dto);
        }
        return result;
    }

    public List<AttendanceResponseDTO> getTodayAttendanceByWarden(Long wardenId) {
        return getAttendanceByDateByWarden(wardenId, LocalDate.now());
    }

    private boolean hasApprovedOD(Student student, LocalDate date) {
        return odRecordRepository.findApprovedODsForToday(List.of(student), date).size() > 0;
    }

    private List<Long> getWardenFloorIds(Long wardenId) {
        return assignmentRepository.findByWardenId(wardenId).stream()
                .map(a -> a.getFloor().getId())
                .collect(Collectors.toList());
    }

    // Student portal call (Single arg for security if needed, but usually student can see their own)
    public List<AttendanceResponseDTO> getAttendanceByStudent(Long studentId) {
        Student student = studentRepository.findById(studentId).orElseThrow();
        return getAttendanceHistory(student);
    }

    public List<AttendanceResponseDTO> getAttendanceByStudent(Long studentId, Long wardenId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        
        List<Long> floorIds = getWardenFloorIds(wardenId);
        if (student.getAssignedFloor() == null || !floorIds.contains(student.getAssignedFloor().getId())) {
             throw new RuntimeException("Access Denied: Student is not in your assigned floor.");
        }
        
        return getAttendanceHistory(student);
    }

    private List<AttendanceResponseDTO> getAttendanceHistory(Student student) {
        List<Attendance> attendances = attendanceRepository.findByStudentAndDateBetween(
                student,
                LocalDate.now().withDayOfMonth(1),
                LocalDate.now()
        );

        return attendances.stream().map(a -> {
            AttendanceResponseDTO dto = new AttendanceResponseDTO();
            dto.setId(a.getId());
            dto.setStudentId(a.getStudent().getId());
            dto.setStudentName(a.getStudent().getFullName());
            dto.setRollNumber(a.getStudent().getRollNumber());
            dto.setDate(a.getDate());
            dto.setStatus(a.getPresent() ? "P" : "A");
            dto.setIsEditable(false);
            return dto;
        }).collect(Collectors.toList());
    }

    public byte[] generateWardenAttendanceReport(Long wardenId, AttendanceReportDTO dto) throws Exception {
        List<Long> floorIds = getWardenFloorIds(wardenId);
        if (floorIds.isEmpty()) return new byte[0];
        return reportService.generateGridAttendanceReport(dto, floorIds);
    }

    public Map<String, Object> getStudentAttendanceStatistics(Long studentId, int month, int year) {
        Student student = studentRepository.findById(studentId).orElseThrow();
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());
        if (end.isAfter(LocalDate.now())) end = LocalDate.now();

        List<Attendance> attendances = attendanceRepository.findByStudentAndDateBetween(student, start, end);
        
        final LocalDate finalStart = start;
        final LocalDate finalEnd = end;
        
        long presentCount = attendances.stream().filter(Attendance::getPresent).count();
        long odCount = odRecordRepository.findByStudent(student).stream()
                .filter(r -> "APPROVED".equals(r.getStatus()))
                .mapToLong(r -> {
                    LocalDate rStart = r.getFromDate().isBefore(finalStart) ? finalStart : r.getFromDate();
                    LocalDate rEnd = r.getToDate().isAfter(finalEnd) ? finalEnd : r.getToDate();
                    if (rStart.isAfter(rEnd)) return 0;
                    return java.time.temporal.ChronoUnit.DAYS.between(rStart, rEnd) + 1;
                }).sum();

        // Calculate working days (Exclude Sundays)
        long totalDays = java.time.temporal.ChronoUnit.DAYS.between(start, end) + 1;
        long sundays = 0;
        for (LocalDate d = start; !d.isAfter(end); d = d.plusDays(1)) {
            if (d.getDayOfWeek() == java.time.DayOfWeek.SUNDAY) sundays++;
        }
        long workingDays = totalDays - sundays;

        Map<String, Object> stats = new HashMap<>();
        stats.put("present", presentCount);
        stats.put("od", odCount);
        stats.put("workingDays", workingDays);
        stats.put("percentage", workingDays > 0 ? ((double)(presentCount + odCount) / workingDays) * 100 : 0.0);
        return stats;
    }

    public Map<String, Object> getAttendanceStatistics(Long wardenId, int month, int year) {
        List<Long> floorIds = getWardenFloorIds(wardenId);
        if (floorIds.isEmpty()) return Map.of();

        List<Student> students = studentRepository.findByAssignedFloorIdIn(floorIds);
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalStudents", students.size());
        return stats;
    }
}