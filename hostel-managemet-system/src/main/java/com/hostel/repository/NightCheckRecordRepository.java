package com.hostel.repository;

import com.hostel.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface NightCheckRecordRepository extends JpaRepository<NightCheckRecord, Long> {
    Optional<NightCheckRecord> findByStudentAndDate(Student student, LocalDate date);
    List<NightCheckRecord> findByDate(LocalDate date);
    List<NightCheckRecord> findByStudentInAndDate(List<Student> students, LocalDate date);
}
