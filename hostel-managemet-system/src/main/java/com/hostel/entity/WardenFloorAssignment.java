package com.hostel.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "warden_floor_assignments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class WardenFloorAssignment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "warden_id")
    private Warden warden;

    @ManyToOne
    @JoinColumn(name = "floor_id")
    private HostelFloor floor;

    private String designation;   // "Deputy Warden", "Full Time", etc.
}