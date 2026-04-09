package com.hostel.repository;

import com.hostel.entity.Fee;
import com.hostel.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FeeRepository extends JpaRepository<Fee, Long> {
    List<Fee> findByStudent(Student student);
    List<Fee> findByStudentAndPaidFalse(Student student);
    Fee findByStudentAndFeeTypeAndMonthAndYear(Student student, String feeType, Integer month, Integer year);
    Fee findByStudentAndFeeTypeAndYear(Student student, String feeType, Integer year);
    List<Fee> findByStudentOrderByYearDescMonthDesc(Student student);
    // Add to FeeRepository.java
    List<Fee> findByStudentIn(List<Student> students);
    List<Fee> findByPaidFalse();
    List<Fee> findByPaidTrue();
    List<Fee> findByMonthAndYearAndPaidTrue(Integer month, Integer year);
    List<Fee> findByMonthAndYearAndPaidFalse(Integer month, Integer year);
    
    @org.springframework.data.jpa.repository.Query("SELECT SUM(f.amount) FROM Fee f WHERE f.paid = true")
    Double getTotalCollection();

    @org.springframework.data.jpa.repository.Query("SELECT SUM(f.amount) FROM Fee f WHERE f.paid = false")
    Double getTotalPending();

    @org.springframework.data.jpa.repository.Query("SELECT SUM(f.amount) FROM Fee f WHERE f.month = ?1 AND f.year = ?2 AND f.paid = true")
    Double getMonthCollection(Integer month, Integer year);
}