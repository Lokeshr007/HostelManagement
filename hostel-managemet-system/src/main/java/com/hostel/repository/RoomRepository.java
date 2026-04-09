package com.hostel.repository;

import com.hostel.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface RoomRepository extends JpaRepository<Room, Long> {
    Optional<Room> findByRoomNumber(String roomNumber);
    Optional<Room> findFirstByStatus(String status);
    List<Room> findByStatus(String status);
    List<Room> findByFloorId(Long floorId);
    List<Room> findByHostelId(Long hostelId);
    // Add to RoomRepository.java
    long countByFloorIdInAndStatus(List<Long> floorIds, String status);
    List<Room> findByFloorIdIn(List<Long> floorIds);
    List<Room> findByFloorIdAndStatus(Long floorId, String status);

    @Query("SELECT r FROM Room r WHERE r.status = 'AVAILABLE' AND r.floor.id = :floorId")
    List<Room> findAvailableRoomsByFloor(@Param("floorId") Long floorId);
}