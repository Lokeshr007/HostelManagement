package com.hostel.service;

import com.hostel.dto.ODRequestDTO;
import com.hostel.dto.ODResponseDTO;
import com.hostel.entity.ODRecord;
import com.hostel.entity.Student;
import com.hostel.repository.ODRecordRepository;
import com.hostel.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ODRecordService {

    private final ODRecordRepository odRecordRepository;
    private final StudentRepository studentRepository;
    private final com.hostel.repository.LeaveApplicationRepository leaveRepository;

    @Transactional
    public void applyOD(ODRequestDTO dto) {
        Student student = studentRepository.findById(dto.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found"));

        if (dto.getFromDate().isBefore(LocalDate.now().minusDays(2))) {
            throw new RuntimeException("Cannot apply for OD beyond 2 days in the past.");
        }

        // Overlap Check (Other ODs)
        boolean hasODOverlap = odRecordRepository.findByStudent(student).stream()
                .filter(r -> "PENDING".equals(r.getStatus()) || "APPROVED".equals(r.getStatus()))
                .anyMatch(r -> !(r.getToDate().isBefore(dto.getFromDate()) || r.getFromDate().isAfter(dto.getToDate())));
        if (hasODOverlap) throw new RuntimeException("Overlapping OD application found.");

        // Overlap Check (Leaves)
        boolean hasLeaveOverlap = leaveRepository.findByStudent_Id(student.getId()).stream()
                .filter(l -> "APPROVED".equals(l.getStatus()))
                .anyMatch(l -> !(l.getToDate().isBefore(dto.getFromDate()) || l.getFromDate().isAfter(dto.getToDate())));
        if (hasLeaveOverlap) throw new RuntimeException("Dates overlap with an approved leave.");

        // Duration Check
        long days = ChronoUnit.DAYS.between(dto.getFromDate(), dto.getToDate()) + 1;
        if (days > 5) throw new RuntimeException("Maximum OD duration is 5 days.");

        ODRecord record = new ODRecord();
        record.setStudent(student);
        record.setFromDate(dto.getFromDate());
        record.setToDate(dto.getToDate());
        record.setReason(dto.getReason());
        record.setStatus("PENDING");
        record.setTotalDays((int) days);
        odRecordRepository.save(record);
    }

    public List<ODResponseDTO> getMyODHistory(Long studentId) {
        return odRecordRepository.findByStudent_Id(studentId).stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Transactional
    public void withdrawOD(Long odId, Long studentId) {
        ODRecord record = odRecordRepository.findById(odId).orElseThrow();
        if (!record.getStudent().getId().equals(studentId)) throw new RuntimeException("Access Denied");
        if (!"PENDING".equals(record.getStatus())) throw new RuntimeException("Can only withdraw pending ODs");
        odRecordRepository.delete(record);
    }

    private ODResponseDTO convertToDTO(ODRecord record) {
        ODResponseDTO dto = new ODResponseDTO();
        dto.setId(record.getId());
        dto.setStudentId(record.getStudent().getId());
        dto.setStudentName(record.getStudent().getFullName());
        dto.setFromDate(record.getFromDate());
        dto.setToDate(record.getToDate());
        dto.setReason(record.getReason());
        dto.setStatus(record.getStatus());
        dto.setTotalDays(record.getTotalDays());
        // Show mess credit on approved OD
        if ("APPROVED".equals(record.getStatus())) {
            // Logic to fetch deduction from FeeRecord could go here, for now it's calculated
            dto.setRemarks("Mess Deduction Applied");
        }
        return dto;
    }
}
