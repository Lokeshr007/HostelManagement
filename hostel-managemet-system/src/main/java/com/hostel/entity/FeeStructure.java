package com.hostel.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "fee_structures")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class FeeStructure {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String feeType;  // MESS_FEE, HOSTEL_FEE_STANDARD, HOSTEL_FEE_PREMIUM
    private Double amount;
    private Integer month;  // for mess fee (1-12), null for hostel fee
    private Integer year;
    private LocalDate effectiveFrom;
    private LocalDate effectiveTo;
    private Double perDayRate;  // for mess fee OD calculation (150)

    @ManyToOne
    @JoinColumn(name = "hostel_id")
    private Hostel hostel;  // specific for hostel fees
}