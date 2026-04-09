package com.hostel.service;

import com.hostel.dto.HostelRequestDTO;
import com.hostel.dto.RoomDTO;
import com.hostel.entity.Hostel;
import com.hostel.entity.HostelFloor;
import com.hostel.entity.Room;
import com.hostel.repository.HostelFloorRepository;
import com.hostel.repository.HostelRepository;
import com.hostel.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class HostelService {

    private final RoomRepository roomRepository;
    private final HostelRepository hostelRepository;
    private final HostelFloorRepository floorRepository;

    public Hostel createHostel(HostelRequestDTO dto) {
        Hostel hostel = new Hostel();
        hostel.setName(dto.getName());
        hostel.setGender(dto.getGender());
        hostel.setTotalFloors(dto.getTotalFloors());
        hostel.setAddress(dto.getAddress());
        hostel.setActive(true);
        return hostelRepository.save(hostel);
    }

    public List<Hostel> getAllHostels() {
        return hostelRepository.findAll();
    }

    public HostelFloor addFloor(Long hostelId, HostelFloor floor) {
        Hostel hostel = hostelRepository.findById(hostelId)
                .orElseThrow(() -> new RuntimeException("Hostel not found"));
        floor.setHostel(hostel);
        return floorRepository.save(floor);
    }

    // Add to HostelService.java
    public Hostel getHostelWithDetails(Long id) {
        Hostel hostel = hostelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Hostel not found"));
        List<HostelFloor> floors = floorRepository.findByHostelIdWithRooms(id);
        hostel.setFloors(floors);
        return hostel;
    }

    public List<HostelFloor> getAllFloors() {
        return floorRepository.findAll();
    }

    public List<HostelFloor> getFloorsByHostel(Long hostelId) {
        return floorRepository.findByHostelId(hostelId);
    }

    public List<Hostel> getAllHostelsWithDetails() {
        List<Hostel> hostels = hostelRepository.findAll();
        for (Hostel hostel : hostels) {
            List<HostelFloor> floors = floorRepository.findByHostelIdWithRooms(hostel.getId());
            hostel.setFloors(floors);
        }
        return hostels;
    }

    public Room createRoom(RoomDTO dto) {
        Room room = new Room();
        room.setRoomNumber(dto.getRoomNumber());
        room.setCapacity(dto.getCapacity());
        room.setIsCornerRoom(dto.getIsCornerRoom());
        room.setStatus("AVAILABLE");
        room.setCurrentOccupancy(0);

        if (dto.getFloorId() != null) {
            HostelFloor floor = floorRepository.findById(dto.getFloorId())
                    .orElseThrow(() -> new RuntimeException("Floor not found"));
            room.setFloor(floor);
            room.setHostel(floor.getHostel());
        }

        return roomRepository.save(room);
    }

    public List<Room> getRoomsByFloor(Long floorId) {
        return roomRepository.findByFloorId(floorId);
    }
}