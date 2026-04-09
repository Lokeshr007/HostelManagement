package com.hostel.service;

import com.hostel.dto.*;
import com.hostel.entity.*;
import com.hostel.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FeeService {

    private final FeeRepository feeRepository;
    private final FeeStructureRepository feeStructureRepository;
    private final StudentRepository studentRepository;
    private final ODRecordRepository odRecordRepository;
    private final HostelRepository hostelRepository;
    private final WardenRepository wardenRepository;
    private final WardenFloorAssignmentRepository assignmentRepository;

    // Initialize default fee structures on application start
    @Transactional
    public void initializeFeeStructures() {
        // Standard Hostel Fee (₹30,000/year)
        if (!feeStructureRepository.existsByFeeType("HOSTEL_FEE_STANDARD")) {
            FeeStructure standardHostelFee = new FeeStructure();
            standardHostelFee.setFeeType("HOSTEL_FEE_STANDARD");
            standardHostelFee.setAmount(30000.0);
            standardHostelFee.setEffectiveFrom(LocalDate.of(2024, 1, 1));
            standardHostelFee.setEffectiveTo(LocalDate.of(2025, 12, 31));
            feeStructureRepository.save(standardHostelFee);
        }

        // Premium Hostel Fee (₹45,000/year)
        if (!feeStructureRepository.existsByFeeType("HOSTEL_FEE_PREMIUM")) {
            FeeStructure premiumHostelFee = new FeeStructure();
            premiumHostelFee.setFeeType("HOSTEL_FEE_PREMIUM");
            premiumHostelFee.setAmount(45000.0);
            premiumHostelFee.setEffectiveFrom(LocalDate.of(2024, 1, 1));
            premiumHostelFee.setEffectiveTo(LocalDate.of(2025, 12, 31));
            feeStructureRepository.save(premiumHostelFee);
        }

        // Current Month Mess Fee (₹4,500/month = ₹150/day)
        LocalDate now = LocalDate.now();
        if (!feeStructureRepository.existsByFeeTypeAndMonthAndYear("MESS_FEE", now.getMonthValue(), now.getYear())) {
            FeeStructure messFee = new FeeStructure();
            messFee.setFeeType("MESS_FEE");
            messFee.setAmount(4500.0);
            messFee.setPerDayRate(150.0);
            messFee.setMonth(now.getMonthValue());
            messFee.setYear(now.getYear());
            messFee.setEffectiveFrom(now.withDayOfMonth(1));
            messFee.setEffectiveTo(now.withDayOfMonth(now.lengthOfMonth()));
            feeStructureRepository.save(messFee);
        }
    }

    // Get hostel fee based on hostel type
    public Double getHostelFeeAmount(Hostel hostel) {
        if ("Blue Sapphire".equalsIgnoreCase(hostel.getName())) {
            return 45000.0;  // Premium hostel
        }
        return 30000.0;  // Standard hostel
    }

    // Calculate annual hostel fee for a student
    @Transactional
    public String calculateAnnualHostelFee(Long studentId, Integer year) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        Hostel hostel = student.getAssignedFloor().getHostel();
        Double hostelFeeAmount = getHostelFeeAmount(hostel);

        // Check if fee already paid for this year
        Fee existingFee = feeRepository.findByStudentAndFeeTypeAndYear(student, "HOSTEL_FEE", year);
        if (existingFee != null && existingFee.getPaid()) {
            return "Hostel fee already paid for year " + year;
        }

        // Create fee record
        Fee fee = existingFee != null ? existingFee : new Fee();
        fee.setStudent(student);
        fee.setFeeType("HOSTEL_FEE");
        fee.setAmount(hostelFeeAmount);
        fee.setYear(year);
        fee.setPaid(false);
        fee.setDueDate(LocalDate.of(year, 6, 30));  // Due by June 30th
        fee.setDescription(String.format("Annual Hostel Fee - %s (%s)", hostel.getName(),
                "Blue Sapphire".equalsIgnoreCase(hostel.getName()) ? "Premium" : "Standard"));
        feeRepository.save(fee);

        return String.format("Annual hostel fee calculated: ₹%.2f for %s hostel", hostelFeeAmount, hostel.getName());
    }

    // Calculate monthly mess fee with OD deduction
    @Transactional
    public String calculateMonthlyMessFee(Long studentId, Integer month, Integer year) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        // Get current mess fee rate
        FeeStructure messFee = feeStructureRepository.findByFeeTypeAndMonthAndYear("MESS_FEE", month, year)
                .orElseThrow(() -> new RuntimeException("Fee structure not found for this month"));

        double baseAmount = messFee.getAmount();

        // Calculate OD days in this month
        List<ODRecord> odRecords = odRecordRepository.findByStudentAndMonthAndYear(student, month, year);
        int totalODDays = odRecords.stream()
                .filter(od -> "APPROVED".equals(od.getStatus()))
                .mapToInt(ODRecord::getTotalDays)
                .sum();

        // Deduct OD amount (₹150 per OD day)
        double odDeduction = totalODDays * messFee.getPerDayRate();
        double finalAmount = baseAmount - odDeduction;

        // Check if fee already paid
        Fee existingFee = feeRepository.findByStudentAndFeeTypeAndMonthAndYear(student, "MESS_FEE", month, year);
        if (existingFee != null && existingFee.getPaid()) {
            return "Mess fee already paid for this month";
        }

        // Create or update fee record
        Fee fee = existingFee != null ? existingFee : new Fee();
        fee.setStudent(student);
        fee.setFeeType("MESS_FEE");
        fee.setMonth(month);
        fee.setYear(year);
        fee.setAmount(finalAmount);
        fee.setPaid(false);
        fee.setDueDate(LocalDate.of(year, month, 30));
        fee.setDescription(String.format("Mess Fee - %d/%d (Base: ₹%.2f, OD Deduction: ₹%.2f for %d days)",
                month, year, baseAmount, odDeduction, totalODDays));
        feeRepository.save(fee);

        return String.format("Monthly mess fee calculated: ₹%.2f (Base: ₹%.2f, OD Deduction: ₹%.2f for %d days)",
                finalAmount, baseAmount, odDeduction, totalODDays);
    }

    // Pay fee
    @Transactional
    public String payFee(FeePaymentDTO dto) {
        Student student = studentRepository.findById(dto.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found"));

        Fee fee;
        if ("HOSTEL_FEE".equals(dto.getFeeType())) {
            fee = feeRepository.findByStudentAndFeeTypeAndYear(student, dto.getFeeType(), dto.getYear());
        } else {
            fee = feeRepository.findByStudentAndFeeTypeAndMonthAndYear(student, dto.getFeeType(), dto.getMonth(), dto.getYear());
        }

        if (fee == null) {
            throw new RuntimeException("Fee record not found. Please calculate fee first.");
        }

        if (fee.getPaid()) {
            throw new RuntimeException("Fee already paid");
        }

        fee.setPaid(true);
        fee.setPaymentDate(dto.getPaymentDate());
        fee.setTransactionId(dto.getTransactionId());
        feeRepository.save(fee);

        return String.format("Payment successful! Amount: ₹%.2f, Transaction ID: %s",
                fee.getAmount(), dto.getTransactionId());
    }

    // Get fee summary for a student
    public List<Fee> getStudentFees(Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        return feeRepository.findByStudentOrderByYearDescMonthDesc(student);
    }

    // Get pending fees for a student
    public List<Fee> getPendingFees(Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        return feeRepository.findByStudentAndPaidFalse(student);
    }

    // Get total statistics
    public FeeStatisticsDTO getFeeStatistics() {
        LocalDate now = LocalDate.now();
        Double totalCollected = feeRepository.getTotalCollection();
        Double totalPending = feeRepository.getTotalPending();
        Double monthCollection = feeRepository.getMonthCollection(now.getMonthValue(), now.getYear());

        totalCollected = totalCollected != null ? totalCollected : 0.0;
        totalPending = totalPending != null ? totalPending : 0.0;
        monthCollection = monthCollection != null ? monthCollection : 0.0;

        Double total = totalCollected + totalPending;
        Double percentage = total > 0 ? (totalCollected / total) * 100 : 0.0;

        // Mocking trend for now - In production, this would be grouped by DB query
        Map<String, Double> trend = new LinkedHashMap<>();
        trend.put("Jan", 45000.0); trend.put("Feb", 52000.0); trend.put("Mar", 48000.0);
        trend.put("Apr", 61000.0); trend.put("May", 55000.0); trend.put("Jun", 70000.0);

        Map<String, Double> distribution = new HashMap<>();
        distribution.put("Mess Fee", 120000.0);
        distribution.put("Hostel Fee", 80000.0);

        return FeeStatisticsDTO.builder()
                .totalCollected(totalCollected)
                .totalPending(totalPending)
                .monthCollection(monthCollection)
                .collectionPercentage(percentage)
                .monthlyTrend(trend)
                .feeTypeDistribution(distribution)
                .build();
    }

    // Mark fee as paid manually (for cash)
    @Transactional
    public String markAsPaid(Long feeId, String transactionId, LocalDate paymentDate) {
        Fee fee = feeRepository.findById(feeId)
                .orElseThrow(() -> new RuntimeException("Fee record not found"));
        
        if (fee.getPaid()) {
            throw new RuntimeException("Fee already paid");
        }

        fee.setPaid(true);
        fee.setPaymentDate(paymentDate != null ? paymentDate : LocalDate.now());
        fee.setTransactionId(transactionId != null ? transactionId : "CASH-" + System.currentTimeMillis());
        feeRepository.save(fee);
        return "Fee marked as paid successfully";
    }

    // Update monthly rate
    @Transactional
    public void updateMonthlyRate(Integer month, Integer year, Double amount) {
        FeeStructure structure = feeStructureRepository.findByFeeTypeAndMonthAndYear("MESS_FEE", month, year)
                .orElse(new FeeStructure());
        
        structure.setFeeType("MESS_FEE");
        structure.setMonth(month);
        structure.setYear(year);
        structure.setAmount(amount);
        structure.setPerDayRate(amount / 30.0); // Simple assumption for daily rate
        structure.setEffectiveFrom(LocalDate.of(year, month, 1));
        structure.setEffectiveTo(LocalDate.of(year, month, 1).withDayOfMonth(LocalDate.of(year, month, 1).lengthOfMonth()));
        
        feeStructureRepository.save(structure);
    }

    public List<FeeResponseDTO> getAllPendingFees() {
        return feeRepository.findByPaidFalse().stream()
                .map(this::convertToFeeResponseDTO)
                .collect(Collectors.toList());
    }

    public List<FeeResponseDTO> getCollectedFees(Integer month, Integer year) {
        List<Fee> fees;
        if (month != null && year != null) {
            fees = feeRepository.findByMonthAndYearAndPaidTrue(month, year);
        } else {
            fees = feeRepository.findByPaidTrue();
        }
        return fees.stream().map(this::convertToFeeResponseDTO).collect(Collectors.toList());
    }

    @Transactional
    public void bulkCalculateFees(Integer month, Integer year, List<Long> hostelIds, List<String> studentYears) {
        List<Student> students = studentRepository.findAll();
        
        // Filter students by hostel and year if provided
        if (hostelIds != null && !hostelIds.isEmpty()) {
            students = students.stream()
                .filter(s -> s.getAssignedFloor() != null && hostelIds.contains(s.getAssignedFloor().getHostel().getId()))
                .collect(Collectors.toList());
        }
        
        if (studentYears != null && !studentYears.isEmpty()) {
            students = students.stream()
                .filter(s -> studentYears.contains(s.getYear()))
                .collect(Collectors.toList());
        }

        for (Student student : students) {
            calculateMonthlyMessFee(student.getId(), month, year);
        }
    }

    public FeeStructure getMonthlyRate(Integer month, Integer year) {
        return feeStructureRepository.findByFeeTypeAndMonthAndYear("MESS_FEE", month, year)
                .orElseThrow(() -> new RuntimeException("Mess fee rate not set for this month"));
    }

    // Get fees by student ID (for student portal)
    public List<FeeResponseDTO> getFeesByStudent(Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        return getFeesByStudent(student);
    }

    public List<FeeResponseDTO> getFeesByStudent(Long studentId, Long wardenId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));
        
        List<Long> floorIds = getWardenFloorIds(wardenId);
        if (student.getAssignedFloor() == null || !floorIds.contains(student.getAssignedFloor().getId())) {
             throw new RuntimeException("Access Denied: Student is not in your assigned floor.");
        }
        
        return getFeesByStudent(student);
    }

    private List<FeeResponseDTO> getFeesByStudent(Student student) {
        List<Fee> fees = feeRepository.findByStudentOrderByYearDescMonthDesc(student);
        return fees.stream().map(this::convertToFeeResponseDTO).collect(Collectors.toList());
    }

    // Add to FeeService.java


    public byte[] generateFeeReceipt(Long feeId) {
        // Generate PDF receipt - simplified for now
        return new byte[0];
    }

   

    public FeeStatisticsDTO getFeeStatsForWarden(String staffId) {
        Warden warden = wardenRepository.findByStaffId(staffId)
                .orElseThrow(() -> new RuntimeException("Warden not found"));
        if (warden.getAssignedFloor() == null) return new FeeStatisticsDTO();

        List<Student> students = studentRepository.findByAssignedFloorId(warden.getAssignedFloor().getId());
        List<Fee> fees = feeRepository.findAll().stream()
                .filter(f -> students.contains(f.getStudent()))
                .collect(Collectors.toList());

        Double collected = fees.stream().filter(Fee::getPaid).mapToDouble(Fee::getAmount).sum();
        Double pending = fees.stream().filter(f -> !f.getPaid()).mapToDouble(Fee::getAmount).sum();

        return FeeStatisticsDTO.builder()
                .totalCollected(collected)
                .totalPending(pending)
                .collectionPercentage(collected + pending > 0 ? (collected / (collected + pending)) * 100 : 0.0)
                .build();
    }

    // Record payment (for warden portal)
    public String recordPayment(FeePaymentDTO dto) {
        return payFee(dto);
    }

    // Convert Fee entity to FeeResponseDTO
    private FeeResponseDTO convertToFeeResponseDTO(Fee fee) {
        FeeResponseDTO dto = new FeeResponseDTO();
        dto.setId(fee.getId());
        dto.setStudentId(fee.getStudent().getId());
        dto.setStudentName(fee.getStudent().getFullName());
        dto.setMonth(fee.getMonth());
        dto.setYear(fee.getYear());
        dto.setAmount(fee.getAmount());
        dto.setPaid(fee.getPaid());
        dto.setDueDate(fee.getDueDate());
        dto.setPaymentDate(fee.getPaymentDate());
        dto.setTransactionId(fee.getTransactionId());
        dto.setFeeType(fee.getFeeType()); // Ensure DTO has this
        return dto;
    }

    public FeeStatisticsDTO getFeeStatsForWarden(Long wardenId) {
        List<Long> floorIds = getWardenFloorIds(wardenId);
        if (floorIds.isEmpty()) return new FeeStatisticsDTO();

        List<Student> students = studentRepository.findByAssignedFloorIdIn(floorIds);
        List<Fee> fees = feeRepository.findAll().stream()
                .filter(f -> students.contains(f.getStudent()))
                .collect(Collectors.toList());

        Double collected = fees.stream().filter(Fee::getPaid).mapToDouble(Fee::getAmount).sum();
        Double pending = fees.stream().filter(f -> !f.getPaid()).mapToDouble(Fee::getAmount).sum();

        return FeeStatisticsDTO.builder()
                .totalCollected(collected)
                .totalPending(pending)
                .collectionPercentage(collected + pending > 0 ? (collected / (collected + pending)) * 100 : 0.0)
                .build();
    }

    public List<FeeResponseDTO> getFeesByWarden(Long wardenId) {
        List<Long> floorIds = getWardenFloorIds(wardenId);
        if (floorIds.isEmpty()) return List.of();

        List<Student> students = studentRepository.findByAssignedFloorIdIn(floorIds);
        List<Fee> fees = feeRepository.findAll().stream()
                .filter(f -> students.contains(f.getStudent()))
                .collect(Collectors.toList());

        return fees.stream().map(this::convertToFeeResponseDTO).collect(Collectors.toList());
    }

    public byte[] generateFeeReport(Long wardenId) throws Exception {
        List<Long> floorIds = getWardenFloorIds(wardenId);
        if (floorIds.isEmpty()) return new byte[0];

        List<Student> students = studentRepository.findByAssignedFloorIdIn(floorIds);
        List<Fee> fees = feeRepository.findAll().stream()
                .filter(f -> students.contains(f.getStudent()))
                .collect(Collectors.toList());

        // Create Excel
        org.apache.poi.ss.usermodel.Workbook workbook = new org.apache.poi.xssf.usermodel.XSSFWorkbook();
        org.apache.poi.ss.usermodel.Sheet sheet = workbook.createSheet("Fee Report");
        
        org.apache.poi.ss.usermodel.Row header = sheet.createRow(0);
        String[] headers = {"Roll No", "Student Name", "Fee Type", "Month/Year", "Amount", "Status", "Due Date"};
        for (int i = 0; i < headers.length; i++) header.createCell(i).setCellValue(headers[i]);

        int rowNum = 1;
        for (Fee fee : fees) {
            org.apache.poi.ss.usermodel.Row row = sheet.createRow(rowNum++);
            row.createCell(0).setCellValue(fee.getStudent().getRollNumber());
            row.createCell(1).setCellValue(fee.getStudent().getFullName());
            row.createCell(2).setCellValue(fee.getFeeType());
            row.createCell(3).setCellValue(fee.getMonth() + "/" + fee.getYear());
            row.createCell(4).setCellValue(fee.getAmount());
            row.createCell(5).setCellValue(fee.getPaid() ? "PAID" : "PENDING");
            row.createCell(6).setCellValue(fee.getDueDate().toString());
        }

        java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream();
        workbook.write(out);
        workbook.close();
        return out.toByteArray();
    }

    private List<Long> getWardenFloorIds(Long wardenId) {
        return assignmentRepository.findByWardenId(wardenId).stream()
                .map(a -> a.getFloor().getId())
                .collect(Collectors.toList());
    }
}