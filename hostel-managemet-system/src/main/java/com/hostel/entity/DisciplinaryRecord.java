package com.hostel.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "disciplinary_records")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class DisciplinaryRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "student_id")
    private Student student;

    @Column(columnDefinition = "TEXT")
    private String note; // e.g., "Caught with outside food"
    
    private LocalDateTime loggedAt;
    
    @ManyToOne
    @JoinColumn(name = "logged_by_warden_id")
    private Warden loggedBy;
    
    private Boolean escalatedToAdmin;
}
