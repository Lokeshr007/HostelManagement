package com.hostel.controller;

import com.hostel.dto.RoomDTO;
import com.hostel.dto.RoomAllocationDTO;
import com.hostel.entity.Room;
import com.hostel.service.RoomService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class RoomController {

    private final RoomService roomService;

    // Admin: Create single room
    @PostMapping("/admin/rooms")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Room> createRoom(@RequestBody RoomDTO dto) {
        return new ResponseEntity<>(roomService.createRoom(dto), HttpStatus.CREATED);
    }

    // Admin: Bulk create rooms
    @PostMapping("/admin/rooms/bulk")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> bulkCreateRooms(@RequestBody List<RoomDTO> rooms) {
        int count = roomService.bulkCreateRooms(rooms);
        return ResponseEntity.ok(count + " rooms created successfully");
    }

    // Admin: Get all rooms
    @GetMapping("/admin/rooms")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Room>> getAllRooms() {
        return ResponseEntity.ok(roomService.getAllRooms());
    }

    // Admin: Get rooms by floor
    @GetMapping("/admin/rooms/floor/{floorId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Room>> getRoomsByFloor(@PathVariable Long floorId) {
        return ResponseEntity.ok(roomService.getRoomsByFloor(floorId));
    }

    // Admin: Get available rooms
    @GetMapping("/admin/rooms/available")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Room>> getAvailableRooms() {
        return ResponseEntity.ok(roomService.getAvailableRooms());
    }

    // Admin: Update room
    @PutMapping("/admin/rooms/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Room> updateRoom(@PathVariable Long id, @RequestBody RoomDTO dto) {
        return ResponseEntity.ok(roomService.updateRoom(id, dto));
    }

    // Admin: Delete room
    @DeleteMapping("/admin/rooms/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deleteRoom(@PathVariable Long id) {
        roomService.deleteRoom(id);
        return ResponseEntity.ok("Room deleted successfully");
    }
}