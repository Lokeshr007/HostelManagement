package com.hostel.repository;

import com.hostel.entity.ODRecord;
import com.hostel.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ODRecordRepository extends JpaRepository<ODRecord, Long> {
    List<ODRecord> findByStudent_Id(Long studentId);
    List<ODRecord> findByStatus(String status);
    List<ODRecord> findByStudent(Student student);
    
    @org.springframework.data.jpa.repository.Query("SELECT o FROM ODRecord o WHERE o.student = ?1 AND MONTH(o.fromDate) = ?2 AND YEAR(o.fromDate) = ?3")
    List<ODRecord> findByStudentAndMonthAndYear(Student student, Integer month, Integer year);

    long countByStatusAndStudentIn(String status, List<Student> students);

    @org.springframework.data.jpa.repository.Query("SELECT o FROM ODRecord o WHERE (:status = 'ALL' OR o.status = :status) AND o.student IN :students")
    List<ODRecord> findByStatusAndStudentIn(@org.springframework.data.repository.query.Param("status") String status, @org.springframework.data.repository.query.Param("students") List<Student> students);

    @org.springframework.data.jpa.repository.Query("SELECT o FROM ODRecord o WHERE o.status = 'APPROVED' AND o.student IN ?1 AND ?2 BETWEEN o.fromDate AND o.toDate")
    List<ODRecord> findApprovedODsForToday(List<Student> students, java.time.LocalDate today);

    @org.springframework.data.jpa.repository.Query("SELECT COUNT(o) FROM ODRecord o WHERE o.status = 'APPROVED' AND o.student IN ?1 AND ?2 BETWEEN o.fromDate AND o.toDate")
    long countApprovedODsForToday(List<Student> students, java.time.LocalDate today);
}