package com.hostel.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "fees")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class Fee {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id")
    private Student student;

    private String feeType;  // MESS_FEE, HOSTEL_FEE

    private Integer month;  // for mess fee (1-12), null for hostel fee
    private Integer year;

    private Double amount;
    private Boolean paid = false;
    private LocalDate dueDate;
    private LocalDate paymentDate;
    private String transactionId;
    private String description;
}