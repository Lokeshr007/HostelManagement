package com.hostel.repository;

import com.hostel.entity.Attendance;
import com.hostel.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    List<Attendance> findByStudentAndDateBetween(Student student, LocalDate start, LocalDate end);
    long countByStudentInAndDate(List<Student> students, LocalDate date);
    long countByStudentInAndDateAndPresentTrue(List<Student> students, LocalDate date);
    List<Attendance> findByDateAndPresentTrueAndStudentIn(LocalDate date, List<Student> students);
    boolean existsByStudentAndDate(Student student, LocalDate date);
    Optional<Attendance> findByStudentAndDate(Student student, LocalDate date);
    List<Attendance> findByDate(LocalDate date);

    List<Attendance> findByStudent(Student student);
}