package com.hostel.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "gate_passes")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class GatePass {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id")
    private Student student;

    private String destination;
    private String reason;
    
    private LocalDateTime issueTime;
    private LocalDateTime expectedReturnTime;
    private LocalDateTime actualReturnTime;
    
    private String status; // OUT, RETURNED, OVERDUE (dynamically calculated but can be logged)
    
    @ManyToOne
    @JoinColumn(name = "issued_by_id")
    private Warden issuedBy;
}
