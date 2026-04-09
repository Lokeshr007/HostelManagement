package com.hostel.service;

import com.hostel.dto.RoomDTO;
import com.hostel.dto.RoomAllocationDTO;
import com.hostel.entity.Hostel;
import com.hostel.entity.HostelFloor;
import com.hostel.entity.Room;
import com.hostel.entity.Student;
import com.hostel.repository.HostelFloorRepository;
import com.hostel.repository.RoomRepository;
import com.hostel.repository.StudentRepository;
import com.hostel.repository.WardenRepository;
import com.hostel.entity.Warden;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.hostel.repository.HostelRepository;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoomService {

    private final RoomRepository roomRepository;
    private final HostelFloorRepository floorRepository;
    private final HostelRepository hostelRepository;
    private final StudentRepository studentRepository;
    private final WardenRepository wardenRepository;

    // In RoomService.java, fix the createRoom method:
    @Transactional
    public Room createRoom(RoomDTO dto) {
        Room room = new Room();
        room.setRoomNumber(dto.getRoomNumber());
        room.setCapacity(dto.getCapacity());
        room.setIsCornerRoom(dto.getIsCornerRoom() != null && dto.getIsCornerRoom());
        room.setStatus("AVAILABLE");
        room.setCurrentOccupancy(0);
        room.setCots(4);
        room.setFans(2);
        room.setWindows(2);
        room.setShelves(3);

        // Set floor if floorId is provided
        if (dto.getFloorId() != null) {
            HostelFloor floor = floorRepository.findById(dto.getFloorId())
                    .orElseThrow(() -> new RuntimeException("Floor not found"));
            room.setFloor(floor);
            room.setHostel(floor.getHostel());
        }

        // Set hostel if hostelId is provided (for backward compatibility)
        if (dto.getHostelId() != null && dto.getFloorId() == null) {
            Hostel hostel = hostelRepository.findById(dto.getHostelId())
                    .orElseThrow(() -> new RuntimeException("Hostel not found"));
            room.setHostel(hostel);
        }

        return roomRepository.save(room);
    }
    @Transactional
    public int bulkCreateRooms(List<RoomDTO> rooms) {
        List<Room> roomEntities = rooms.stream().map(dto -> {
            Room room = new Room();
            room.setRoomNumber(dto.getRoomNumber());
            room.setCapacity(dto.getCapacity() != null ? dto.getCapacity() : 4);
            room.setIsCornerRoom(dto.getIsCornerRoom() != null && dto.getIsCornerRoom());
            room.setStatus("AVAILABLE");
            room.setCurrentOccupancy(0);
            room.setCots(4);
            room.setFans(2);
            room.setWindows(2);
            room.setShelves(3);

            if (dto.getFloorId() != null) {
                HostelFloor floor = floorRepository.findById(dto.getFloorId())
                        .orElseThrow(() -> new RuntimeException("Floor not found for room: " + dto.getRoomNumber()));
                room.setFloor(floor);
                room.setHostel(floor    .getHostel());
            }
            return room;
        }).collect(Collectors.toList());

        return roomRepository.saveAll(roomEntities).size();
    }

    private final com.hostel.repository.WardenFloorAssignmentRepository assignmentRepository;

    public List<RoomDTO> getRoomsByWarden(Long wardenId) {
        List<Long> floorIds = getWardenFloorIds(wardenId);
        if (floorIds.isEmpty()) return List.of();
        
        return roomRepository.findByFloorIdIn(floorIds).stream()
                .map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<RoomDTO> getAvailableRoomsByWarden(Long wardenId) {
        List<Long> floorIds = getWardenFloorIds(wardenId);
        if (floorIds.isEmpty()) return List.of();
        
        return roomRepository.findByFloorIdIn(floorIds).stream()
                .filter(r -> "AVAILABLE".equals(r.getStatus()))
                .map(this::convertToDTO).collect(Collectors.toList());
    }

    @Transactional
    public String allocateRoomByWarden(RoomAllocationDTO dto, Long wardenId) {
        // Security check: Only allow allocation to rooms in warden's floors
        List<Long> floorIds = getWardenFloorIds(wardenId);
        Room room = roomRepository.findByRoomNumber(dto.getRoomNumber())
                .orElseThrow(() -> new RuntimeException("Room not found: " + dto.getRoomNumber()));
        
        if (room.getFloor() == null || !floorIds.contains(room.getFloor().getId())) {
            throw new RuntimeException("Access Denied: Room is not in your assigned floor.");
        }

        // Student check
        Student student = studentRepository.findById(dto.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found"));
        // (Warden can only allocate to students who are UNASSIGNED or already on their floor?)
        // Usually, if a student isn't assigned a floor yet, any warden can allocate them if they have their ID.
        // But to be STRICT, let's say wardens can only allocate students who don't have a floor or are on their floor.
        if (student.getAssignedFloor() != null && !floorIds.contains(student.getAssignedFloor().getId())) {
             throw new RuntimeException("Access Denied: Student is from another floor/hostel.");
        }

        return allocateRoom(dto);
    }

    @Transactional
    public String vacateRoomByWarden(Long studentId, Long wardenId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        validateWardenAccess(wardenId, student);
        return vacateRoom(studentId);
    }

    @Transactional
    public String shiftRoom(Long studentId, String newRoomNumber, Long wardenId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        validateWardenAccess(wardenId, student);
        
        // Target room check
        List<Long> floorIds = getWardenFloorIds(wardenId);
        Room room = roomRepository.findByRoomNumber(newRoomNumber)
                .orElseThrow(() -> new RuntimeException("Target Room not found: " + newRoomNumber));
        if (room.getFloor() == null || !floorIds.contains(room.getFloor().getId())) {
            throw new RuntimeException("Access Denied: Target Room is not in your assigned floor.");
        }

        // Vacate first
        vacateRoom(studentId);
        
        // Allocate to new room
        RoomAllocationDTO dto = new RoomAllocationDTO();
        dto.setStudentId(studentId);
        dto.setRoomNumber(newRoomNumber);
        dto.setAutomatic(false);
        
        return allocateRoom(dto);
    }

    public Map<String, Object> getRoomStatistics(Long wardenId) {
        List<Long> floorIds = getWardenFloorIds(wardenId);
        Map<String, Object> stats = new HashMap<>();
        
        if (floorIds.isEmpty()) {
            stats.put("totalRooms", 0);
            stats.put("availableRooms", 0);
            stats.put("fullRooms", 0);
            return stats;
        }
        
        List<Room> rooms = roomRepository.findByFloorIdIn(floorIds);
        stats.put("totalRooms", rooms.size());
        stats.put("availableRooms", rooms.stream().filter(r -> "AVAILABLE".equals(r.getStatus())).count());
        stats.put("fullRooms", rooms.stream().filter(r -> "FULL".equals(r.getStatus())).count());
        return stats;
    }

    private List<Long> getWardenFloorIds(Long wardenId) {
        return assignmentRepository.findByWardenId(wardenId).stream()
                .map(a -> a.getFloor().getId())
                .collect(Collectors.toList());
    }

    private void validateWardenAccess(Long wardenId, Student student) {
        List<Long> floorIds = getWardenFloorIds(wardenId);
        if (student.getAssignedFloor() == null || !floorIds.contains(student.getAssignedFloor().getId())) {
            throw new RuntimeException("Access Denied: Student is not in your assigned floor.");
        }
    }

    private RoomDTO convertToDTO(Room room) {
        RoomDTO dto = new RoomDTO();
        dto.setId(room.getId());
        dto.setRoomNumber(room.getRoomNumber());
        dto.setCapacity(room.getCapacity());
        dto.setCurrentOccupancy(room.getCurrentOccupancy());
        dto.setStatus(room.getStatus());
        dto.setIsCornerRoom(room.getIsCornerRoom());
        return dto;
    }

    public List<Room> getAllRooms() {
        return roomRepository.findAll();
    }

    public List<Room> getRoomsByFloor(Long floorId) {
        return roomRepository.findByFloorId(floorId);
    }

    public List<Room> getAvailableRooms() {
        return roomRepository.findByStatus("AVAILABLE");
    }

    @Transactional
    public Room updateRoom(Long id, RoomDTO dto) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Room not found"));
        room.setRoomNumber(dto.getRoomNumber());
        room.setCapacity(dto.getCapacity());
        room.setIsCornerRoom(dto.getIsCornerRoom());
        return roomRepository.save(room);
    }

    @Transactional
    public void deleteRoom(Long id) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Room not found"));
        if (room.getCurrentOccupancy() > 0) {
            throw new RuntimeException("Cannot delete room with occupied students");
        }
        roomRepository.delete(room);
    }

    @Transactional
    public String allocateRoom(RoomAllocationDTO dto) {
        Student student = studentRepository.findById(dto.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found"));

        Room room;
        if (dto.getAutomatic() != null && dto.getAutomatic()) {
            room = roomRepository.findFirstByStatus("AVAILABLE")
                    .orElseThrow(() -> new RuntimeException("No available rooms found"));
        } else {
            room = roomRepository.findByRoomNumber(dto.getRoomNumber())
                    .orElseThrow(() -> new RuntimeException("Room not found: " + dto.getRoomNumber()));
        }

        if (room.getCurrentOccupancy() >= room.getCapacity()) {
            throw new RuntimeException("Room " + room.getRoomNumber() + " is full");
        }

        // Check if student already has a room
        if (student.getRoomNumber() != null && !student.getRoomNumber().isEmpty()) {
            throw new RuntimeException("Student already has a room allocated: " + student.getRoomNumber());
        }

        student.setRoomNumber(room.getRoomNumber());
        student.setAssignedFloor(room.getFloor());
        studentRepository.save(student);

        room.setCurrentOccupancy(room.getCurrentOccupancy() + 1);
        if (room.getCurrentOccupancy() >= room.getCapacity()) {
            room.setStatus("FULL");
        }
        roomRepository.save(room);

        return "Room " + room.getRoomNumber() + " allocated to " + student.getFullName();
    }

    @Transactional
    public String vacateRoom(Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        if (student.getRoomNumber() == null || student.getRoomNumber().isEmpty()) {
            return "Student has no room allocated";
        }

        Room room = roomRepository.findByRoomNumber(student.getRoomNumber())
                .orElse(null);

        if (room != null) {
            room.setCurrentOccupancy(Math.max(0, room.getCurrentOccupancy() - 1));
            if (room.getCurrentOccupancy() < room.getCapacity()) {
                room.setStatus("AVAILABLE");
            }
            roomRepository.save(room);
        }

        student.setRoomNumber(null);
        student.setAssignedFloor(null);
        studentRepository.save(student);

        return "Room vacated successfully for student: " + student.getFullName();
    }
}