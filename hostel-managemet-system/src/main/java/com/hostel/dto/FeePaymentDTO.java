package com.hostel.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class FeePaymentDTO {
    private Long studentId;
    private String feeType;
    private Double amount;
    private Integer month;
    private Integer year;
    private String transactionId;
    private LocalDate paymentDate;
}