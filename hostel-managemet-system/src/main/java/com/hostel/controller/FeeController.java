package com.hostel.controller;

import com.hostel.dto.FeePaymentDTO;
import com.hostel.service.FeeService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class FeeController {

    private final FeeService feeService;

    @PostMapping("/api/student/fees/pay")
    @PreAuthorize("hasRole('STUDENT')")
    public String payFee(@RequestBody FeePaymentDTO dto) {
        return feeService.payFee(dto);
    }
}