package com.hostel.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "wardens")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Warden {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String staffId;

    private String fullName;
    private String phone;
    private String password;

    @ManyToOne
    @JoinColumn(name = "created_by_admin_id")
    private Admin createdByAdmin;

    // Assigned hostel and floor fields
    private Long assignedHostelId;
    private String assignedHostelName;
    private Long assignedFloorId;
    private String assignedFloorNumber;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Helper method to get assigned floor object
    @Transient
    public HostelFloor getAssignedFloor() {
        // This will be populated separately
        return null;
    }
}