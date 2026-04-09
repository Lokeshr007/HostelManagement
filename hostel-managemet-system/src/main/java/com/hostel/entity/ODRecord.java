package com.hostel.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "od_records")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class ODRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id")
    private Student student;

    private LocalDate fromDate;
    private LocalDate toDate;
    private String reason;
    private Integer totalDays;

    @ManyToOne
    @JoinColumn(name = "approved_by_warden_id")
    private Warden approvedByWarden;

    private String status;  // PENDING, APPROVED, REJECTED
    private LocalDate approvedDate;
    private String rejectionReason;
}