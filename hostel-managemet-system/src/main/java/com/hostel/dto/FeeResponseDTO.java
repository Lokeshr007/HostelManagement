package com.hostel.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class FeeResponseDTO {
    private Long id;
    private Long studentId;
    private String studentName;
    private Integer month;
    private Integer year;
    private Double amount;
    private Boolean paid;
    private LocalDate dueDate;
    private LocalDate paymentDate;
    private String transactionId;
    private String feeType;
}