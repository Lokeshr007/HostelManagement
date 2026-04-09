package com.hostel.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "hostel_floors")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class HostelFloor {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "hostel_id")
    @JsonIgnore
    private Hostel hostel;

    private Integer floorNumber;
    private String year;      // "1st", "2nd", "3rd", "Final"
    private Integer capacity;

    @OneToMany(mappedBy = "floor", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonIgnore
    private List<Room> rooms = new ArrayList<>();
}