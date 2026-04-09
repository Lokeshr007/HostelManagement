package com.hostel.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "rooms")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Room {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String roomNumber;

    @ManyToOne
    @JoinColumn(name = "hostel_id")
    @JsonIgnore
    private Hostel hostel;

    @ManyToOne
    @JoinColumn(name = "floor_id")
    @JsonIgnore
    private HostelFloor floor;

    private Integer capacity = 4;
    private Integer currentOccupancy = 0;
    private String status = "AVAILABLE";

    private Boolean isCornerRoom = false;
    private Integer cots = 4;
    private Integer fans = 2;
    private Integer windows = 2;
    private Integer shelves = 3;
}