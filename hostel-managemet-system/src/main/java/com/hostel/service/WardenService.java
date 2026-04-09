package com.hostel.service;

import com.hostel.dto.*;
import com.hostel.entity.*;
import com.hostel.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.time.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WardenService {

    private final WardenRepository wardenRepository;
    private final StudentRepository studentRepository;
    private final HostelFloorRepository floorRepository;
    private final WardenFloorAssignmentRepository assignmentRepository;
    private final AttendanceRepository attendanceRepository;
    private final ODRecordRepository odRecordRepository;
    private final FeeService feeService;
    private final MessMenuRepository messMenuRepository;
    private final PasswordEncoder passwordEncoder;
    private final LeaveApplicationRepository leaveRepository;
    private final ComplaintRepository complaintRepository;
    private final VisitorLogRepository visitorRepository;
    private final GatePassRepository gatePassRepository;
    private final RoomInspectionRepository inspectionRepository;
    private final DisciplinaryRecordRepository disciplinaryRepository;
    private final NightCheckRecordRepository nightCheckRepository;

    // --- Core Warden Management ---

    public WardenResponseDTO getWardenById(Long id) {
        Warden warden = wardenRepository.findById(id).orElseThrow();
        return convertToDTO(warden);
    }

    public WardenResponseDTO findByStaffId(String staffId) {
        Warden warden = wardenRepository.findByStaffId(staffId).orElseThrow();
        return convertToDTO(warden);
    }

    @Transactional
    public void changePassword(Long wardenId, String oldPassword, String newPassword) {
        Warden warden = wardenRepository.findById(wardenId).orElseThrow();
        if (!passwordEncoder.matches(oldPassword, warden.getPassword())) {
            throw new RuntimeException("Old password does not match");
        }
        warden.setPassword(passwordEncoder.encode(newPassword));
        wardenRepository.save(warden);
    }

    @Transactional
    public WardenResponseDTO createWarden(WardenRequestDTO dto) {
        String staffId = generateStaffId();
        while (wardenRepository.existsByStaffId(staffId)) staffId = generateStaffId();
        Warden warden = new Warden();
        warden.setStaffId(staffId);
        warden.setFullName(dto.getFullName());
        warden.setPhone(dto.getPhone());
        warden.setPassword(passwordEncoder.encode(dto.getPassword()));
        warden.setCreatedAt(LocalDateTime.now());
        warden.setUpdatedAt(LocalDateTime.now());
        wardenRepository.save(warden);
        return convertToDTO(warden);
    }

    public List<WardenResponseDTO> getAllWardens() {
        return wardenRepository.findAll().stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Transactional
    public WardenFloorAssignment assignToFloor(FloorAssignmentDTO dto) {
        Warden warden = wardenRepository.findById(dto.getWardenId()).orElseThrow();
        HostelFloor floor = floorRepository.findById(dto.getFloorId()).orElseThrow();
        WardenFloorAssignment assignment = new WardenFloorAssignment();
        assignment.setWarden(warden);
        assignment.setFloor(floor);
        assignment.setDesignation(dto.getDesignation());
        return assignmentRepository.save(assignment);
    }

    @Transactional
    public WardenResponseDTO updateWarden(Long id, WardenRequestDTO dto) {
        Warden warden = wardenRepository.findById(id).orElseThrow();
        warden.setFullName(dto.getFullName());
        warden.setPhone(dto.getPhone());
        if (dto.getPassword() != null && !dto.getPassword().isEmpty()) {
            warden.setPassword(passwordEncoder.encode(dto.getPassword()));
        }
        warden.setUpdatedAt(LocalDateTime.now());
        wardenRepository.save(warden);
        return convertToDTO(warden);
    }

    @Transactional
    public void deleteWarden(Long id) {
        assignmentRepository.deleteAll(assignmentRepository.findByWardenId(id));
        wardenRepository.deleteById(id);
    }

    public List<WardenResponseDTO> getUnassignedWardens() {
        List<Long> assignedIds = assignmentRepository.findAll().stream().map(a -> a.getWarden().getId()).toList();
        return wardenRepository.findAll().stream()
                .filter(w -> !assignedIds.contains(w.getId()))
                .map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<FloorAssignmentDTO> getWardenAssignedFloors(Long wardenId) {
        return assignmentRepository.findByWardenId(wardenId).stream().map(a -> {
            FloorAssignmentDTO dto = new FloorAssignmentDTO();
            dto.setWardenId(a.getWarden().getId());
            dto.setFloorId(a.getFloor().getId());
            dto.setDesignation(a.getDesignation());
            return dto;
        }).collect(Collectors.toList());
    }

    // --- Shared Access Logic ---

    private List<Long> getAssignedFloorIds(Long wardenId) {
        return assignmentRepository.findByWardenId(wardenId).stream()
                .map(a -> a.getFloor().getId())
                .collect(Collectors.toList());
    }

    private void validateWardenAccess(Long wardenId, Student student) {
        List<Long> floorIds = getAssignedFloorIds(wardenId);
        List<Student> studentsUnderWarden = studentRepository.findStudentsOnFloorsByRoomAssignment(floorIds);
        boolean found = studentsUnderWarden.stream().anyMatch(s -> s.getId().equals(student.getId()));
        if (!found) throw new RuntimeException("Access Denied: Student is not on your assigned floor.");
    }

    // --- Module 4: OD Management ---

    @Transactional
    public String markOD(ODRequestDTO dto, Long wardenId) {
        Student student = studentRepository.findById(dto.getStudentId()).orElseThrow();
        validateWardenAccess(wardenId, student);
        Warden warden = wardenRepository.findById(wardenId).orElseThrow();

        ODRecord record = new ODRecord();
        record.setStudent(student);
        record.setFromDate(dto.getFromDate());
        record.setToDate(dto.getToDate());
        record.setReason(dto.getReason());
        record.setStatus("APPROVED");
        record.setApprovedByWarden(warden);
        record.setApprovedDate(LocalDate.now());

        checkODOverlap(student, record.getFromDate(), record.getToDate());

        int days = (int) (record.getFromDate().until(record.getToDate().plusDays(1), java.time.temporal.ChronoUnit.DAYS));
        record.setTotalDays(days);
        odRecordRepository.save(record);

        feeService.calculateMonthlyMessFee(student.getId(), record.getFromDate().getMonthValue(), record.getFromDate().getYear());
        markAttendanceSpecial(student, record.getFromDate(), record.getToDate(), "OD", warden);

        return "OD marked for " + days + " days";
    }

    private void checkODOverlap(Student s, LocalDate from, LocalDate to) {
        boolean overlap = odRecordRepository.findByStudent(s).stream()
                .filter(r -> "PENDING".equals(r.getStatus()) || "APPROVED".equals(r.getStatus()))
                .anyMatch(r -> !(r.getToDate().isBefore(from) || r.getFromDate().isAfter(to)));
        if (overlap) throw new RuntimeException("Student has an overlapping OD record.");
    }

    @Transactional
    public void approveOD(Long odId, Long wardenId) {
        ODRecord record = odRecordRepository.findById(odId).orElseThrow();
        validateWardenAccess(wardenId, record.getStudent());
        checkODOverlap(record.getStudent(), record.getFromDate(), record.getToDate());
        
        Warden warden = wardenRepository.findById(wardenId).orElseThrow();
        record.setStatus("APPROVED");
        record.setApprovedByWarden(warden);
        record.setApprovedDate(LocalDate.now());
        odRecordRepository.save(record);

        feeService.calculateMonthlyMessFee(record.getStudent().getId(), record.getFromDate().getMonthValue(), record.getFromDate().getYear());
        markAttendanceSpecial(record.getStudent(), record.getFromDate(), record.getToDate(), "OD", warden);
    }

    @Transactional
    public void rejectOD(Long odId, Long wardenId, String reason) {
        if (reason == null || reason.isEmpty()) throw new RuntimeException("Rejection reason mandatory");
        ODRecord record = odRecordRepository.findById(odId).orElseThrow();
        validateWardenAccess(wardenId, record.getStudent());
        record.setStatus("REJECTED");
        record.setRejectionReason(reason);
        odRecordRepository.save(record);
    }

    public List<ODResponseDTO> getODRecords(Long wardenId, Map<String, String> params) {
        List<Long> floorIds = getAssignedFloorIds(wardenId);
        List<Student> students = studentRepository.findStudentsOnFloorsByRoomAssignment(floorIds);
        return odRecordRepository.findByStatusAndStudentIn(params.getOrDefault("status", "ALL"), students)
                .stream().map(this::convertODToDTO).collect(Collectors.toList());
    }

    // --- Module 5: Leave Management ---

    public List<LeaveApplication> getLeaves(Long wardenId, String status) {
        List<Long> floorIds = getAssignedFloorIds(wardenId);
        List<Student> students = studentRepository.findStudentsOnFloorsByRoomAssignment(floorIds);
        return leaveRepository.findAll().stream()
                .filter(l -> students.stream().anyMatch(s -> s.getId().equals(l.getStudent().getId())))
                .filter(l -> status == null || status.equals("ALL") || l.getStatus().equals(status))
                .collect(Collectors.toList());
    }

    @Transactional
    public void approveLeave(Long leaveId, Long wardenId) {
        LeaveApplication leave = leaveRepository.findById(leaveId).orElseThrow();
        validateWardenAccess(wardenId, leave.getStudent());
        leave.setStatus("APPROVED");
        leave.setApprovedByWarden(wardenRepository.findById(wardenId).orElseThrow());
        leaveRepository.save(leave);
    }

    @Transactional
    public void rejectLeave(Long leaveId, Long wardenId, String reason) {
        if (reason == null || reason.isEmpty()) throw new RuntimeException("Rejection reason mandatory");
        LeaveApplication leave = leaveRepository.findById(leaveId).orElseThrow();
        validateWardenAccess(wardenId, leave.getStudent());
        leave.setStatus("REJECTED");
        leave.setRejectionReason(reason);
        leaveRepository.save(leave);
    }

    @Transactional
    public void logReEntry(Long leaveId, Long wardenId) {
        LeaveApplication leave = leaveRepository.findById(leaveId).orElseThrow();
        validateWardenAccess(wardenId, leave.getStudent());
        leave.setStatus("CLOSED");
        leave.setReEntryDate(LocalDateTime.now());
        leave.setReEntryMarkedBy(wardenRepository.findById(wardenId).orElseThrow());
        leaveRepository.save(leave);
    }

    public List<LeaveApplication> getActiveLeaves(Long wardenId) {
        List<Long> floorIds = getAssignedFloorIds(wardenId);
        List<Student> students = studentRepository.findStudentsOnFloorsByRoomAssignment(floorIds);
        return leaveRepository.findAll().stream()
                .filter(l -> students.stream().anyMatch(s -> s.getId().equals(l.getStudent().getId())))
                .filter(l -> "APPROVED".equals(l.getStatus()))
                .filter(l -> l.getReEntryDate() == null)
                .collect(Collectors.toList());
    }

    // --- Module 6: Complaint Management ---

    public List<Complaint> getComplaintsByWarden(Long wardenId) {
        List<Long> floorIds = getAssignedFloorIds(wardenId);
        List<Student> students = studentRepository.findStudentsOnFloorsByRoomAssignment(floorIds);
        return complaintRepository.findByStudentIn(students);
    }

    @Transactional
    public void manageComplaint(Long id, Long wardenId, String action, String remarks, String assignedTo) {
        Complaint c = complaintRepository.findById(id).orElseThrow();
        Warden w = wardenRepository.findById(wardenId).orElseThrow();
        if ("RESOLVED".equals(action)) {
            if (remarks == null || remarks.trim().isEmpty()) throw new RuntimeException("Resolution note mandatory");
            c.setResolutionNote(remarks); c.setResolutionDate(LocalDateTime.now()); c.setStatus("RESOLVED");
        } else if ("IN_PROGRESS".equals(action)) {
            c.setAssignedTo(assignedTo); c.setStatus("IN_PROGRESS");
        } else if ("ESCALATED".equals(action)) {
            c.setStatus("ESCALATED_TO_ADMIN");
        }
        c.setRemarks(remarks); c.setStatusUpdatedAt(LocalDateTime.now()); c.setManagedByWarden(w);
        complaintRepository.save(c);
    }

    // --- Visitor & Gate Pass ---

    @Transactional
    public void logVisitor(VisitorLog log, Long wardenId) {
        Warden w = wardenRepository.findById(wardenId).orElseThrow();
        Student student = studentRepository.findById(log.getStudent().getId()).orElseThrow();
        validateWardenAccess(wardenId, student);
        log.setTimeIn(LocalDateTime.now()); log.setMarkedBy(w);
        visitorRepository.save(log);
    }

    @Transactional
    public void issueGatePass(GatePass gp, Long wardenId) {
        Warden w = wardenRepository.findById(wardenId).orElseThrow();
        Student s = studentRepository.findById(gp.getStudent().getId()).orElseThrow();
        validateWardenAccess(wardenId, s);
        gp.setIssueTime(LocalDateTime.now()); gp.setStatus("OUT"); gp.setIssuedBy(w);
        gatePassRepository.save(gp);
    }

    // --- Room Inspection ---

    @Transactional
    public void inspectRoom(RoomInspection ri, Long wardenId) {
        Warden w = wardenRepository.findById(wardenId).orElseThrow();
        ri.setInspectionDate(LocalDateTime.now()); ri.setInspectedBy(w);
        if ("Poor".equalsIgnoreCase(ri.getOverallCondition())) {
            Complaint c = new Complaint();
            c.setCategory("Maintenance"); c.setDescription("Auto-generated from Poor Inspection: " + ri.getPhotoNotes());
            c.setStatus("OPEN"); c.setDateRaised(LocalDateTime.now());
            complaintRepository.save(c); ri.setAutoComplaint(c);
        }
        inspectionRepository.save(ri);
    }

    // --- Disciplinary & Night Check ---

    @Transactional
    public void logDisciplinary(Long studentId, Long wardenId, String note) {
        Warden w = wardenRepository.findById(wardenId).orElseThrow();
        Student s = studentRepository.findById(studentId).orElseThrow();
        validateWardenAccess(wardenId, s);
        DisciplinaryRecord dr = new DisciplinaryRecord();
        dr.setStudent(s); dr.setLoggedAt(LocalDateTime.now()); dr.setLoggedBy(w); dr.setNote(note);
        disciplinaryRepository.save(dr);
    }

    @Transactional
    public void markNightCheck(Long studentId, Long wardenId, boolean present, String remarks) {
        Warden w = wardenRepository.findById(wardenId).orElseThrow();
        Student s = studentRepository.findById(studentId).orElseThrow();
        validateWardenAccess(wardenId, s);
        NightCheckRecord record = nightCheckRepository.findByStudentAndDate(s, LocalDate.now()).orElse(new NightCheckRecord());
        record.setStudent(s); record.setDate(LocalDate.now()); record.setPresent(present);
        record.setMarkedAt(LocalDateTime.now()); record.setMarkedBy(w); record.setRemarks(remarks);
        nightCheckRepository.save(record);
    }

    // --- Dashboard ---

    public Map<String, Object> getDashboardStats(Long wardenId) {
        List<Long> floorIds = getAssignedFloorIds(wardenId);
        List<Student> students = studentRepository.findStudentsOnFloorsByRoomAssignment(floorIds);
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalStudents", students.size());
        long present = attendanceRepository.countByStudentInAndDateAndPresentTrue(students, LocalDate.now());
        long odCount = odRecordRepository.countApprovedODsForToday(students, LocalDate.now());
        stats.put("presentToday", present + odCount);
        stats.put("absentToday", students.size() - (present + odCount));
        
        List<Room> rooms = floorRepository.findAllById(floorIds).stream()
                .flatMap(f -> f.getRooms().stream()).collect(Collectors.toList());
        long occupied = rooms.stream().filter(r -> r.getCurrentOccupancy() > 0).count();
        stats.put("totalRooms", rooms.size());
        stats.put("occupiedRooms", occupied);
        stats.put("vacantRooms", rooms.size() - occupied);
        stats.put("pendingLeaves", leaveRepository.countByStatusAndStudentIn("PENDING", students));
        stats.put("pendingODs", odRecordRepository.countByStatusAndStudentIn("PENDING", students));
        stats.put("openComplaints", complaintRepository.findByStudentIn(students).stream().filter(c -> "OPEN".equals(c.getStatus())).count());
        return stats;
    }

    // --- Helpers ---

    private String generateStaffId() { return "WAR" + (new Random().nextInt(900) + 100); }

    private WardenResponseDTO convertToDTO(Warden w) {
        WardenResponseDTO dto = new WardenResponseDTO();
        dto.setId(w.getId()); dto.setStaffId(w.getStaffId());
        dto.setFullName(w.getFullName()); dto.setPhone(w.getPhone());
        return dto;
    }

    private ODResponseDTO convertODToDTO(ODRecord od) {
        ODResponseDTO dto = new ODResponseDTO();
        dto.setId(od.getId()); dto.setStudentId(od.getStudent().getId());
        dto.setStudentName(od.getStudent().getFullName());
        dto.setFromDate(od.getFromDate()); dto.setToDate(od.getToDate());
        dto.setReason(od.getReason()); dto.setTotalDays(od.getTotalDays());
        dto.setStatus(od.getStatus()); return dto;
    }

    private void markAttendanceSpecial(Student s, LocalDate from, LocalDate to, String status, Warden w) {
        LocalDate curr = from;
        while (!curr.isAfter(to)) {
            Attendance a = attendanceRepository.findByStudentAndDate(s, curr).orElse(new Attendance());
            a.setStudent(s); a.setDate(curr); a.setPresent(true);
            a.setMarkedByWarden(w); attendanceRepository.save(a);
            curr = curr.plusDays(1);
        }
    }

    public MessMenuDTO getTodayMessMenu() {
        String today = LocalDate.now().getDayOfWeek().toString();
        MessMenuWeekly menu = messMenuRepository.findByDayOfWeekAndEffectiveFromLessThanEqualAndEffectiveToGreaterThanEqual(today, LocalDate.now(), LocalDate.now());
        if (menu == null) return null;
        MessMenuDTO d = new MessMenuDTO();
        d.setId(menu.getId()); d.setDayOfWeek(menu.getDayOfWeek()); d.setBreakfast(menu.getBreakfast()); d.setLunch(menu.getLunch()); d.setDinner(menu.getDinner()); d.setEveningSnacks(menu.getEveningSnacks());
        return d;
    }

    public List<MessMenuDTO> getWeeklyMessMenu() {
        return messMenuRepository.findByEffectiveFromLessThanEqualAndEffectiveToGreaterThanEqual(LocalDate.now(), LocalDate.now())
                .stream().map(m -> {
                    MessMenuDTO d = new MessMenuDTO();
                    d.setId(m.getId()); d.setDayOfWeek(m.getDayOfWeek()); d.setBreakfast(m.getBreakfast()); d.setLunch(m.getLunch()); d.setDinner(m.getDinner()); d.setEveningSnacks(m.getEveningSnacks());
                    return d;
                }).collect(Collectors.toList());
    }
}