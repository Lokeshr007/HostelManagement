package com.hostel.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "night_check_records")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class NightCheckRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id")
    private Student student;

    private LocalDate date;
    private Boolean present; // Default Absent if not ticked
    
    private LocalDateTime markedAt;
    
    @ManyToOne
    @JoinColumn(name = "marked_by_id")
    private Warden markedBy;
    
    private String remarks; // e.g., "Student in other room", "Sick room"
}
