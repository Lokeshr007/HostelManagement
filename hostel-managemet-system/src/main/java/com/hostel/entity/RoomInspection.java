package com.hostel.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "room_inspections")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class RoomInspection {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "room_id")
    private Room room;

    private LocalDateTime inspectionDate;
    
    private String overallCondition; // Good, Fair, Poor
    
    // Observations
    private String bedCondition;
    private String windowCondition;
    private String fanCondition;
    private String bathroomCondition;
    private String doorCondition;
    
    @Column(columnDefinition = "TEXT")
    private String photoNotes;
    
    @ManyToOne
    @JoinColumn(name = "inspected_by_warden_id")
    private Warden inspectedBy;
    
    @ManyToOne
    @JoinColumn(name = "auto_complaint_id")
    private Complaint autoComplaint; // Link if Poor
}
