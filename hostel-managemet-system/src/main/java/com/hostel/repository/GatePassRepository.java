package com.hostel.repository;

import com.hostel.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.time.LocalDateTime;

public interface GatePassRepository extends JpaRepository<GatePass, Long> {
    List<GatePass> findByStudent_Id(Long studentId);
    List<GatePass> findByStatus(String status);
    List<GatePass> findByStudentIn(List<Student> students);
    
    // Find students who should have returned but haven't
    List<GatePass> findByActualReturnTimeIsNullAndExpectedReturnTimeBefore(LocalDateTime time);
}
