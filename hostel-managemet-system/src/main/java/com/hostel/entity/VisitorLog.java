package com.hostel.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "visitor_logs")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class VisitorLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String visitorName;
    private String relationship; // Parent, Sibling, Guardian, Other
    private String contactNumber;
    
    @ManyToOne
    @JoinColumn(name = "student_id")
    private Student student;
    
    private String purpose;
    private LocalDateTime timeIn;
    private LocalDateTime timeOut;
    
    private String wardenOverrideReason; // Warning for late night override
    
    @ManyToOne
    @JoinColumn(name = "marked_by_id")
    private Warden markedBy;
}
