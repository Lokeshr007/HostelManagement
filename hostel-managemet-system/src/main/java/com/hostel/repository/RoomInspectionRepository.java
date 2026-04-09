package com.hostel.repository;

import com.hostel.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface RoomInspectionRepository extends JpaRepository<RoomInspection, Long> {
    List<RoomInspection> findByRoomIdOrderByInspectionDateDesc(Long roomId);
    Optional<RoomInspection> findTopByRoomIdOrderByInspectionDateDesc(Long roomId);
    
    // Find rooms in a floor that haven't been inspected since a specific time
    @org.springframework.data.jpa.repository.Query("SELECT r FROM Room r WHERE r.floor.id = :floorId AND r.id NOT IN (SELECT ri.room.id FROM RoomInspection ri WHERE ri.inspectionDate > :since)")
    List<Room> findRoomsNotInspectedSince(Long floorId, LocalDateTime since);
}
