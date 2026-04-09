package com.hostel.controller;

import com.hostel.dto.*;
import com.hostel.entity.FeeStructure;
import com.hostel.service.FeeService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/admin/fees")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminFeeController {

    private final FeeService feeService;

    @GetMapping("/statistics")
    public ResponseEntity<FeeStatisticsDTO> getFeeStatistics() {
        return ResponseEntity.ok(feeService.getFeeStatistics());
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<FeeResponseDTO>> getStudentFees(@PathVariable Long studentId) {
        return ResponseEntity.ok(feeService.getFeesByStudent(studentId));
    }

    @GetMapping("/pending")
    public ResponseEntity<List<FeeResponseDTO>> getPendingFees() {
        return ResponseEntity.ok(feeService.getAllPendingFees());
    }

    @GetMapping("/collected")
    public ResponseEntity<List<FeeResponseDTO>> getCollectedFees(
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year) {
        return ResponseEntity.ok(feeService.getCollectedFees(month, year));
    }

    @PutMapping("/{feeId}/mark-paid")
    public ResponseEntity<String> markPaid(
            @PathVariable Long feeId,
            @RequestParam(required = false) String transactionId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate paymentDate) {
        return ResponseEntity.ok(feeService.markAsPaid(feeId, transactionId, paymentDate));
    }

    @PostMapping("/monthly-rate")
    public ResponseEntity<String> updateMonthlyRate(
            @RequestParam Integer month,
            @RequestParam Integer year,
            @RequestParam Double amount) {
        feeService.updateMonthlyRate(month, year, amount);
        return ResponseEntity.ok("Mess fee rate updated successfully for " + month + "/" + year);
    }

    @GetMapping("/monthly-rate/{month}/{year}")
    public ResponseEntity<FeeStructure> getMonthlyRate(@PathVariable Integer month, @PathVariable Integer year) {
        return ResponseEntity.ok(feeService.getMonthlyRate(month, year));
    }

    @GetMapping("/student/{studentId}/calculate")
    public ResponseEntity<String> calculateStudentFees(
            @PathVariable Long studentId,
            @RequestParam Integer month,
            @RequestParam Integer year) {
        return ResponseEntity.ok(feeService.calculateMonthlyMessFee(studentId, month, year));
    }

    @PostMapping("/bulk-calculate")
    public ResponseEntity<String> bulkCalculate(
            @RequestParam Integer month,
            @RequestParam Integer year,
            @RequestBody(required = false) BulkFeeCalculationRequestDTO body) {
        List<Long> hostelIds = body != null ? body.getHostelIds() : null;
        List<String> studentYears = body != null ? body.getStudentYears() : null;
        feeService.bulkCalculateFees(month, year, hostelIds, studentYears);
        return ResponseEntity.ok("Bulk fee calculation initiated/completed for " + month + "/" + year);
    }
}
