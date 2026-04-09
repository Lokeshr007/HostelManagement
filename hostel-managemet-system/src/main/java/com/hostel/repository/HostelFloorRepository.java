package com.hostel.repository;

import com.hostel.entity.Hostel;
import com.hostel.entity.HostelFloor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface HostelFloorRepository extends JpaRepository<HostelFloor, Long> {
    List<HostelFloor> findByHostelId(Long hostelId);

    @Query("SELECT DISTINCT f FROM HostelFloor f LEFT JOIN FETCH f.rooms WHERE f.hostel.id = :hostelId")
    List<HostelFloor> findByHostelIdWithRooms(@Param("hostelId") Long hostelId);

    @Query("SELECT DISTINCT h FROM Hostel h LEFT JOIN FETCH h.floors f LEFT JOIN FETCH f.rooms")
    List<Hostel> findAllWithFloorsAndRooms();

    @Query("SELECT DISTINCT h FROM Hostel h LEFT JOIN FETCH h.floors f LEFT JOIN FETCH f.rooms WHERE h.id = :id")
    Optional<Hostel> findByIdWithFloorsAndRooms(@Param("id") Long id);
}