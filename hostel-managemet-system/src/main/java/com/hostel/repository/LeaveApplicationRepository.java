package com.hostel.repository;

import com.hostel.entity.LeaveApplication;
import com.hostel.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LeaveApplicationRepository extends JpaRepository<LeaveApplication, Long> {
    List<LeaveApplication> findByStudent(Student student);
    List<LeaveApplication> findByStatus(String status);  // Add this
    List<LeaveApplication> findByStudentAndStatus(Student student, String status);
    List<LeaveApplication> findByStudent_Id(Long studentId);
    long countByStudentAndStatus(Student student, String status);
    long countByStatusAndStudentIn(String status, java.util.List<com.hostel.entity.Student> students);
}