package com.hostel.service;

import com.hostel.dto.LeaveRequestDTO;
import com.hostel.dto.LeaveResponseDTO;
import com.hostel.entity.LeaveApplication;
import com.hostel.entity.Student;
import com.hostel.entity.Warden;
import com.hostel.repository.LeaveApplicationRepository;
import com.hostel.repository.StudentRepository;
import com.hostel.repository.WardenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LeaveService {

    private final LeaveApplicationRepository leaveRepository;
    private final StudentRepository studentRepository;
    private final WardenRepository wardenRepository;

    private final com.hostel.repository.ODRecordRepository odRecordRepository;

    @Transactional
    public void applyLeave(LeaveRequestDTO dto) {
        Student student = studentRepository.findById(dto.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found"));

        // Overlap (Other Leaves)
        boolean hasLeaveOverlap = leaveRepository.findByStudent_Id(student.getId()).stream()
                .filter(l -> "PENDING".equals(l.getStatus()) || "APPROVED".equals(l.getStatus()))
                .anyMatch(l -> !(l.getToDate().isBefore(dto.getFromDate()) || l.getFromDate().isAfter(dto.getToDate())));
        if (hasLeaveOverlap) throw new RuntimeException("Overlapping Leave application found.");

        // Overlap (ODs)
        boolean hasODOverlap = odRecordRepository.findByStudent(student).stream()
                .filter(r -> "APPROVED".equals(r.getStatus()))
                .anyMatch(r -> !(r.getToDate().isBefore(dto.getFromDate()) || r.getFromDate().isAfter(dto.getToDate())));
        if (hasODOverlap) throw new RuntimeException("Dates overlap with an approved OD.");

        LeaveApplication leave = new LeaveApplication();
        leave.setStudent(student);
        leave.setFromDate(dto.getFromDate());
        leave.setToDate(dto.getToDate());
        leave.setReason(dto.getReason());
        leave.setStatus("PENDING");
        leaveRepository.save(leave);
    }

    @Transactional
    public void withdrawLeave(Long id, Long studentId) {
        LeaveApplication leave = leaveRepository.findById(id).orElseThrow();
        if (!leave.getStudent().getId().equals(studentId)) throw new RuntimeException("Access Denied");
        if (!"PENDING".equals(leave.getStatus())) throw new RuntimeException("Can only withdraw pending leaves");
        leaveRepository.delete(leave);
    }


    private final com.hostel.repository.WardenFloorAssignmentRepository assignmentRepository;

    public List<LeaveResponseDTO> getPendingLeavesByWarden(Long wardenId) {
        List<Long> floorIds = getWardenFloorIds(wardenId);
        if (floorIds.isEmpty()) return List.of();
        
        return leaveRepository.findByStatus("PENDING").stream()
                .filter(l -> l.getStudent().getAssignedFloor() != null && 
                        floorIds.contains(l.getStudent().getAssignedFloor().getId()))
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<LeaveResponseDTO> getLeavesByWarden(Long wardenId, String status, String fromDate, String toDate) {
        List<Long> floorIds = getWardenFloorIds(wardenId);
        if (floorIds.isEmpty()) return List.of();

        List<LeaveApplication> leaves;
        if (status != null && !status.isEmpty() && !status.equalsIgnoreCase("ALL")) {
            leaves = leaveRepository.findByStatus(status);
        } else {
            leaves = leaveRepository.findAll();
        }
        
        return leaves.stream()
                .filter(l -> l.getStudent().getAssignedFloor() != null && 
                        floorIds.contains(l.getStudent().getAssignedFloor().getId()))
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public void approveLeave(Long leaveId, Long wardenId, String remark) {
        LeaveApplication leave = leaveRepository.findById(leaveId)
                .orElseThrow(() -> new RuntimeException("Leave not found"));
        
        // Security check
        validateWardenAccess(wardenId, leave.getStudent());

        Warden warden = wardenRepository.findById(wardenId).orElseThrow();
        leave.setStatus("APPROVED");
        leave.setApprovedByWarden(warden);
        leave.setRemarks(remark != null ? remark : "Approved");
        leaveRepository.save(leave);
    }

    public void rejectLeave(Long leaveId, Long wardenId, String remark) {
        LeaveApplication leave = leaveRepository.findById(leaveId)
                .orElseThrow(() -> new RuntimeException("Leave not found"));

        // Security check
        validateWardenAccess(wardenId, leave.getStudent());

        Warden warden = wardenRepository.findById(wardenId).orElseThrow();
        leave.setStatus("REJECTED");
        leave.setApprovedByWarden(warden); 
        leave.setRemarks(remark != null ? remark : "Rejected");
        leaveRepository.save(leave);
    }

    private List<Long> getWardenFloorIds(Long wardenId) {
        return assignmentRepository.findByWardenId(wardenId).stream()
                .map(a -> a.getFloor().getId())
                .collect(Collectors.toList());
    }

    private void validateWardenAccess(Long wardenId, Student student) {
        List<Long> floorIds = getWardenFloorIds(wardenId);
        if (student.getAssignedFloor() == null || !floorIds.contains(student.getAssignedFloor().getId())) {
            throw new RuntimeException("Access Denied: Student not in your assigned floor");
        }
    }

    public List<LeaveResponseDTO> getLeavesByStudent(Long studentId) {
        return leaveRepository.findByStudent_Id(studentId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private LeaveResponseDTO convertToDTO(LeaveApplication leave) {
        LeaveResponseDTO dto = new LeaveResponseDTO();
        dto.setId(leave.getId());
        dto.setStudentId(leave.getStudent().getId());
        dto.setStudentName(leave.getStudent().getFullName());
        dto.setRollNumber(leave.getStudent().getRollNumber());
        dto.setFromDate(leave.getFromDate());
        dto.setToDate(leave.getToDate());
        dto.setReason(leave.getReason());
        dto.setStatus(leave.getStatus());
        dto.setRemarks(leave.getRemarks());
        return dto;
    }
}