package com.hostel.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "leave_applications")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class LeaveApplication {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id")
    private Student student;

    private LocalDate fromDate;
    private LocalDate toDate;
    private String reason;

    private String status;   // PENDING, APPROVED, REJECTED, CLOSED
    private String remarks;
    private String emergencyContact;
    private java.time.LocalDateTime createdAt;

    private java.time.LocalDateTime reEntryDate;
    
    @ManyToOne
    @JoinColumn(name = "approved_by_warden_id")
    private Warden approvedByWarden;

    @ManyToOne
    @JoinColumn(name = "re_entry_marked_by_id")
    private Warden reEntryMarkedBy;

    private String rejectionReason;
    private java.time.LocalDateTime actualReturnDate;
}