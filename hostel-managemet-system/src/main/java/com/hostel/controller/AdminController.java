package com.hostel.controller;

import com.hostel.dto.*;

import com.hostel.entity.Hostel;
import com.hostel.entity.HostelFloor;
import com.hostel.entity.WardenFloorAssignment;
import com.hostel.service.AdminService;
import com.hostel.service.HostelService;
import com.hostel.service.MessMenuService;
import com.hostel.service.WardenService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final HostelService hostelService;
    private final WardenService wardenService;
    private final AdminService adminService;
    private final MessMenuService messMenuService;

    // ---------- Hostel Management ----------
    @PostMapping("/hostels")
    public ResponseEntity<Hostel> createHostel(@Valid @RequestBody HostelRequestDTO dto) {
        return new ResponseEntity<>(hostelService.createHostel(dto), HttpStatus.CREATED);
    }


    @GetMapping("/hostels")
    public List<Hostel> getAllHostels() {
        return hostelService.getAllHostels();
    }

    @PostMapping("/hostels/{hostelId}/floors")
    public ResponseEntity<HostelFloor> addFloor(@PathVariable Long hostelId, @RequestBody HostelFloor floor) {
        return ResponseEntity.ok(hostelService.addFloor(hostelId, floor));
    }

    // ---------- Warden Management ----------
    @PostMapping("/wardens")
    public ResponseEntity<WardenResponseDTO> createWarden(@Valid @RequestBody WardenRequestDTO dto) {
        return new ResponseEntity<>(wardenService.createWarden(dto), HttpStatus.CREATED);
    }

    @GetMapping("/wardens")
    public List<WardenResponseDTO> getAllWardens() {
        return wardenService.getAllWardens();
    }

    @PostMapping("/wardens/assign-floor")
    public ResponseEntity<WardenFloorAssignment> assignWardenToFloor(@RequestBody FloorAssignmentDTO dto) {
        return ResponseEntity.ok(wardenService.assignToFloor(dto));
    }

    // ---------- Student Management (Admin can also add students) ----------
    @PostMapping("/students")
    public ResponseEntity<StudentResponseDTO> addStudentByAdmin(@Valid @RequestBody StudentRegistrationRequest dto) {
        return new ResponseEntity<>(adminService.addStudentByAdmin(dto), HttpStatus.CREATED);
    }

    // Add to AdminController.java

    @GetMapping("/hostels/{id}")
    public ResponseEntity<Hostel> getHostelById(@PathVariable Long id) {
        return ResponseEntity.ok(hostelService.getHostelWithDetails(id));
    }

    @GetMapping("/hostels/with-details")
    public List<Hostel> getAllHostelsWithDetails() {
        return hostelService.getAllHostelsWithDetails();
    }


    // ---------- Room Management (Handled by RoomController) ----------

    // Get single warden by ID
    @GetMapping("/wardens/{id}")
    public ResponseEntity<WardenResponseDTO> getWardenById(@PathVariable Long id) {
        return ResponseEntity.ok(wardenService.getWardenById(id));
    }

    // Update warden
    @PutMapping("/wardens/{id}")
    public ResponseEntity<WardenResponseDTO> updateWarden(@PathVariable Long id, @Valid @RequestBody WardenRequestDTO dto) {
        return ResponseEntity.ok(wardenService.updateWarden(id, dto));
    }

    // Delete warden
    @DeleteMapping("/wardens/{id}")
    public ResponseEntity<?> deleteWarden(@PathVariable Long id) {
        wardenService.deleteWarden(id);
        return ResponseEntity.ok().body(Map.of("message", "Warden deleted successfully"));
    }





    // Get all floors for assignment dropdown
    @GetMapping("/floors")
    public ResponseEntity<List<HostelFloor>> getAllFloors() {
        List<HostelFloor> floors = hostelService.getAllFloors();
        return ResponseEntity.ok(floors);
    }

    // Get floors by hostel
    @GetMapping("/hostels/{hostelId}/floors")
    public ResponseEntity<List<HostelFloor>> getFloorsByHostel(@PathVariable Long hostelId) {
        return ResponseEntity.ok(hostelService.getFloorsByHostel(hostelId));
    }

    // Get unassigned wardens
    @GetMapping("/wardens/unassigned")
    public ResponseEntity<List<WardenResponseDTO>> getUnassignedWardens() {
        return ResponseEntity.ok(wardenService.getUnassignedWardens());
    }

    @GetMapping("/wardens/{id}/assigned-floors")
    public ResponseEntity<List<FloorAssignmentDTO>> getWardenAssignedFloors(@PathVariable Long id) {
        return ResponseEntity.ok(wardenService.getWardenAssignedFloors(id));
    }

    @GetMapping("/students")
    public List<StudentResponseDTO> getAllStudents() {
        return adminService.getAllStudents();
    }

    // ---------- Mess Menu Management ----------
    @GetMapping("/mess-menu")
    public List<MessMenuDTO> getWeeklyMenu() {
        return messMenuService.getWeeklyMenu();
    }

    @PostMapping("/mess-menu/update")
    public ResponseEntity<String> updateMessMenu(@RequestBody List<MessMenuDTO> menuList) {
        messMenuService.updateWeeklyMenu(menuList);
        return ResponseEntity.ok("Mess menu updated successfully");
    }
}