package com.hostel.service;

import com.hostel.dto.*;
import com.hostel.entity.*;
import com.hostel.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;
    private final HostelFloorRepository floorRepository;
    private final RoomRepository roomRepository;
    private final PasswordEncoder passwordEncoder;
    private final WardenRepository wardenRepository;
    private final WardenFloorAssignmentRepository assignmentRepository;
    private final ODRecordRepository odRecordRepository;
    private final LeaveApplicationRepository leaveRepository;
    private final ComplaintRepository complaintRepository;
    private final NoticeRepository noticeRepository;
    private final AttendanceService attendanceService;
    private final FeeService feeService;

    public void registerStudent(StudentRegistrationRequest dto) {
        if (studentRepository.existsByRollNumber(dto.getRollNumber()))
            throw new RuntimeException("Roll number already registered");
        if (studentRepository.existsByRegistrationNumber(dto.getRegistrationNumber()))
            throw new RuntimeException("Registration number already exists");

        Student student = new Student();
        student.setRollNumber(dto.getRollNumber());
        student.setRegistrationNumber(dto.getRegistrationNumber());
        student.setFullName(dto.getFullName());
        student.setDepartment(dto.getDepartment());
        student.setYear(dto.getYear());
        student.setPhone(dto.getPhone());
        student.setEmail(dto.getEmail());
        student.setPassword(passwordEncoder.encode(dto.getPassword()));
        student.setGender(dto.getGender());
        student.setIsActive(true);
        studentRepository.save(student);
    }

    public Student findByRollNumber(String rollNumber) {
        return studentRepository.findByRollNumber(rollNumber)
                .orElseThrow(() -> new RuntimeException("Student not found for roll: " + rollNumber));
    }

    public StudentResponseDTO getStudentById(Long id) {
        Student student = studentRepository.findById(id).orElseThrow();
        return convertToDTO(student);
    }

    public StudentResponseDTO getStudentById(Long id, Long wardenId) {
        Student student = studentRepository.findById(id).orElseThrow();
        validateWardenAccess(wardenId, student);
        return convertToDTO(student);
    }

    // --- Warden Scoped Methods ---

    public List<StudentResponseDTO> getStudentsByWarden(Long wardenId) {
        List<Long> floorIds = getAssignedFloorIds(wardenId);
        if (floorIds.isEmpty()) return List.of();
        List<Student> students = studentRepository.findStudentsOnFloorsByRoomAssignment(floorIds);
        return students.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<StudentResponseDTO> searchStudentsByWarden(Long wardenId, String query) {
        List<Long> floorIds = getAssignedFloorIds(wardenId);
        if (floorIds.isEmpty()) return List.of();
        List<Student> students = studentRepository.findStudentsOnFloorsByRoomAssignment(floorIds).stream()
                .filter(s -> s.getFullName().toLowerCase().contains(query.toLowerCase()) ||
                        s.getRollNumber().toLowerCase().contains(query.toLowerCase()))
                .collect(Collectors.toList());
        return students.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    private List<Long> getAssignedFloorIds(Long wardenId) {
        return assignmentRepository.findByWardenId(wardenId).stream()
                .map(a -> a.getFloor().getId())
                .collect(Collectors.toList());
    }

    private void validateWardenAccess(Long wardenId, Student student) {
        List<Long> floorIds = getAssignedFloorIds(wardenId);
        List<Student> underWarden = studentRepository.findStudentsOnFloorsByRoomAssignment(floorIds);
        if (underWarden.stream().noneMatch(s -> s.getId().equals(student.getId()))) {
             throw new RuntimeException("Access Denied: Student is not on your assigned floor.");
        }
    }

    // --- Student Portal Methods ---

    public StudentDashboardDTO getDashboardStats(Long studentId) {
        Student student = studentRepository.findById(studentId).orElseThrow();
        StudentResponseDTO info = convertToDTO(student);
        LocalDate now = LocalDate.now();

        Map<String, Object> att = attendanceService.getStudentAttendanceStatistics(studentId, now.getMonthValue(), now.getYear());
        feeService.calculateMonthlyMessFee(studentId, now.getMonthValue(), now.getYear());
        double due = feeService.getPendingFees(studentId).stream().mapToDouble(f -> f.getAmount()).sum();

        String leaveStatus = null;
        Optional<LeaveApplication> activeLeave = leaveRepository.findAll().stream()
            .filter(l -> l.getStudent().getId().equals(studentId))
            .filter(l -> "APPROVED".equals(l.getStatus()) && l.getActualReturnDate() == null)
            .findFirst();
        if (activeLeave.isPresent()) leaveStatus = "On Leave until " + activeLeave.get().getToDate();

        String warning = (activeLeave.isPresent() && activeLeave.get().getToDate().isBefore(now)) ? 
            "Your leave has expired. Please confirm re-entry." : null;

        String complaintStatus = complaintRepository.findByStudent_Id(studentId).stream()
                .sorted((c1, c2) -> c2.getDateRaised().compareTo(c1.getDateRaised()))
                .findFirst().map(c -> c.getStatus() + ": " + c.getCategory()).orElse(null);

        return StudentDashboardDTO.builder()
                .fullName(student.getFullName()).rollNumber(student.getRollNumber())
                .roomNumber(info.getRoomNumber() != null ? info.getRoomNumber() : "Not Allocated")
                .floor(info.getFloorNumber() != null ? info.getFloorNumber() : "Not Allocated")
                .hostelName(info.getHostelName() != null ? info.getHostelName() : "Not Allocated")
                .attendancePercentage((Double) att.get("percentage")).feeDue(due)
                .pendingODCount(odRecordRepository.countByStatusAndStudentIn("PENDING", List.of(student)))
                .pendingLeaveCount(leaveRepository.countByStatusAndStudentIn("PENDING", List.of(student)))
                .activeLeaveStatus(leaveStatus).latestComplaintStatus(complaintStatus)
                .roomAllocationAlert(info.getRoomNumber() == null ? "Room not yet allocated" : null)
                .leaveReEntryWarning(warning).unreadNoticesCount(0L).build();
    }

    @Transactional
    public StudentResponseDTO updateStudent(Long id, StudentProfileUpdateRequest dto) {
        Student s = studentRepository.findById(id).orElseThrow();
        s.setFullName(dto.getFullName());
        s.setPhone(dto.getPhone());
        if (dto.getEmail() != null && !dto.getEmail().matches("^[A-Za-z0-9+_.-]+@(.+)$")) throw new RuntimeException("Invalid Email");
        s.setEmail(dto.getEmail());

        if (dto.getNewPassword() != null && !dto.getNewPassword().isEmpty()) {
            if (!passwordEncoder.matches(dto.getCurrentPassword(), s.getPassword())) throw new RuntimeException("Wrong current password");
            if (!dto.getNewPassword().equals(dto.getConfirmPassword())) throw new RuntimeException("Mismatch");
            s.setPassword(passwordEncoder.encode(dto.getNewPassword()));
        }
        studentRepository.save(s);
        return convertToDTO(s);
    }

    private StudentResponseDTO convertToDTO(Student s) {
        StudentResponseDTO d = new StudentResponseDTO();
        d.setId(s.getId()); d.setRollNumber(s.getRollNumber()); d.setRegistrationNumber(s.getRegistrationNumber());
        d.setFullName(s.getFullName()); d.setDepartment(s.getDepartment()); d.setYear(s.getYear());
        d.setPhone(s.getPhone()); d.setEmail(s.getEmail()); d.setGender(s.getGender()); d.setRoomNumber(s.getRoomNumber());
        if (s.getAssignedFloor() != null) {
            d.setHostelName(s.getAssignedFloor().getHostel().getName());
            d.setFloorId(s.getAssignedFloor().getId()); d.setFloorNumber(String.valueOf(s.getAssignedFloor().getFloorNumber()));
        } else if (s.getRoomNumber() != null) {
            roomRepository.findByRoomNumber(s.getRoomNumber()).ifPresent(r -> {
                if (r.getFloor() != null) {
                    d.setHostelName(r.getFloor().getHostel().getName());
                    d.setFloorId(r.getFloor().getId()); d.setFloorNumber(String.valueOf(r.getFloor().getFloorNumber()));
                }
            });
        }
        return d;
    }
}