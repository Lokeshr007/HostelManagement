package com.hostel.repository;

import com.hostel.entity.Hostel;
import com.hostel.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByRollNumber(String rollNumber);
    Optional<Student> findByRegistrationNumber(String registrationNumber);
    boolean existsByRollNumber(String rollNumber);
    boolean existsByRegistrationNumber(String registrationNumber);

    List<Student> findByAssignedFloorIdAndFullNameContainingIgnoreCaseOrRollNumberContainingIgnoreCase(Long floorId, String name, String roll);
    List<Student> findByAssignedFloorIdAndYear(Long floorId, String year);
    List<Student> findByAssignedFloor_Hostel(Hostel hostel);
    @org.springframework.data.jpa.repository.Query("SELECT s FROM Student s JOIN Room r ON s.roomNumber = r.roomNumber WHERE r.floor.id IN :floorIds")
    List<Student> findStudentsOnFloorsByRoomAssignment(@org.springframework.data.repository.query.Param("floorIds") List<Long> floorIds);
    
    // Original methods for backward compatibility if needed
    List<Student> findByAssignedFloorIdIn(List<Long> floorIds);
    List<Student> findByAssignedFloorId(Long floorId);
}