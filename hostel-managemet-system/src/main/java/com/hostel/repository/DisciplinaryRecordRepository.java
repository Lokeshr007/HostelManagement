package com.hostel.repository;

import com.hostel.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DisciplinaryRecordRepository extends JpaRepository<DisciplinaryRecord, Long> {
    List<DisciplinaryRecord> findByStudent_Id(Long studentId);
    List<DisciplinaryRecord> findByEscalatedToAdminTrue();
    long countByStudentAndLoggedAtAfter(Student student, java.time.LocalDateTime date);
    List<DisciplinaryRecord> findByStudentIn(List<Student> students);
}
