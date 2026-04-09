package com.hostel.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.util.List;

@Entity
@Table(name = "hostels")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class Hostel {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    private Gender gender;

    private Integer totalFloors;
    private String address;
    private Boolean active = true;

    @OneToMany(mappedBy = "hostel", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<HostelFloor> floors;
}