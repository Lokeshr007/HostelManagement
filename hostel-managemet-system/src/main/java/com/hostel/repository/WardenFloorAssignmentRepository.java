package com.hostel.repository;

import com.hostel.entity.HostelFloor;
import com.hostel.entity.Warden;
import com.hostel.entity.WardenFloorAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

public interface WardenFloorAssignmentRepository extends JpaRepository<WardenFloorAssignment, Long> {

    List<WardenFloorAssignment> findByWardenId(Long wardenId);

    @Query("SELECT wfa FROM WardenFloorAssignment wfa JOIN FETCH wfa.floor f JOIN FETCH f.hostel WHERE wfa.warden.id = :wardenId")
    List<WardenFloorAssignment> findByWardenIdWithFloor(@Param("wardenId") Long wardenId);

    @Modifying
    @Transactional
    @Query("DELETE FROM WardenFloorAssignment wfa WHERE wfa.warden.id = :wardenId")
    void deleteByWardenId(@Param("wardenId") Long wardenId);

    boolean existsByWardenIdAndFloorId(Long wardenId, Long floorId);

    List<WardenFloorAssignment> findByFloorId(Long floorId);

    Optional<WardenFloorAssignment> findByWardenIdAndFloorId(Long wardenId, Long floorId);

    Optional<WardenFloorAssignment> findByWardenAndFloor(Warden warden, HostelFloor floor);
}