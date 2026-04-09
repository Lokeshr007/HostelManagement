package com.hostel.repository;

import com.hostel.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;

public interface VisitorLogRepository extends JpaRepository<VisitorLog, Long> {
    List<VisitorLog> findByStudent_Id(Long studentId);
    List<VisitorLog> findByTimeInBetween(LocalDateTime start, LocalDateTime end);
    List<VisitorLog> findByStudentIn(List<Student> students);
}
