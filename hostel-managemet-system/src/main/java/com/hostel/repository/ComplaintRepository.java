package com.hostel.repository;

import com.hostel.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    List<Complaint> findByStudent_Id(Long studentId);
    List<Complaint> findByStatus(String status);
    List<Complaint> findByManagedByWardenId(Long wardenId);
    
    // Scoped to list of students on warden's floor
    List<Complaint> findByStudentIn(List<Student> students);
}
