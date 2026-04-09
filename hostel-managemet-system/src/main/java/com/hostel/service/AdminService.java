package com.hostel.service;

import com.hostel.dto.StudentRegistrationRequest;
import com.hostel.dto.StudentResponseDTO;
import com.hostel.entity.Student;
import com.hostel.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;

    public StudentResponseDTO addStudentByAdmin(StudentRegistrationRequest dto) {
        if (studentRepository.existsByRollNumber(dto.getRollNumber()))
            throw new RuntimeException("Roll number already exists");
        if (studentRepository.existsByRegistrationNumber(dto.getRegistrationNumber()))
            throw new RuntimeException("Registration number already exists");

        Student student = new Student();
        student.setRollNumber(dto.getRollNumber());
        student.setRegistrationNumber(dto.getRegistrationNumber());
        student.setFullName(dto.getFullName());
        student.setDepartment(dto.getDepartment());
        student.setYear(dto.getYear());
        student.setPhone(dto.getPhone());
        student.setPassword(passwordEncoder.encode(dto.getPassword()));
        student.setGender(dto.getGender());
        student.setIsActive(true);
        studentRepository.save(student);
        return convertToDTO(student);
    }

    public List<StudentResponseDTO> getAllStudents() {
        return studentRepository.findAll().stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<StudentResponseDTO> getStudentsByWarden(Long wardenId) {
        return studentRepository.findAll().stream()
                .filter(s -> s.getAssignedFloor() != null)
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private StudentResponseDTO convertToDTO(Student s) {
        StudentResponseDTO dto = new StudentResponseDTO();
        dto.setId(s.getId());
        dto.setRollNumber(s.getRollNumber());
        dto.setRegistrationNumber(s.getRegistrationNumber());
        dto.setFullName(s.getFullName());
        dto.setDepartment(s.getDepartment());
        dto.setYear(s.getYear());
        dto.setPhone(s.getPhone());
        dto.setGender(s.getGender());
        dto.setRoomNumber(s.getRoomNumber());
        if (s.getAssignedFloor() != null) {
            dto.setHostelName(s.getAssignedFloor().getHostel().getName());
            dto.setFloorNumber(String.valueOf(s.getAssignedFloor().getFloorNumber()));
        }
        return dto;
    }
}