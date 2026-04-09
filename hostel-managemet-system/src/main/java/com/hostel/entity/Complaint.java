package com.hostel.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "complaints")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class Complaint {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id")
    private Student student;

    private String category; // Maintenance, Cleanliness, Conduct, Other
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    private LocalDateTime dateRaised;
    private LocalDateTime statusUpdatedAt;
    
    private String status; // OPEN, IN_PROGRESS, RESOLVED, ESCALATED_TO_ADMIN
    
    @Column(columnDefinition = "TEXT")
    private String remarks; // Notes during progress
    
    @Column(columnDefinition = "TEXT")
    private String resolutionNote; // Mandatory on RESOLVED
    
    private LocalDateTime resolutionDate;
    
    private String assignedTo; // e.g., Plumber, Housekeeping
    
    @ManyToOne
    @JoinColumn(name = "managed_by_warden_id")
    private Warden managedByWarden;
    
    private Long inspectionId; // Link to inspection if auto-generated
}
