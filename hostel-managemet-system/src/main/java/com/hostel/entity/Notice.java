package com.hostel.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notices")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class Notice {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    
    @Column(columnDefinition = "TEXT")
    private String body;
    
    private String urgency; // NORMAL, URGENT
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @ManyToOne
    @JoinColumn(name = "posted_by_warden_id")
    private Warden postedByWarden;

    @ManyToOne
    @JoinColumn(name = "hostel_id")
    private Hostel hostel;

    private Long floorId; // If null, applies to whole hostel. If set, only that floor.
}
