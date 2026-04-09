package com.hostel.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "mess_menus")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
public class MessMenu {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private Gender messFor;   // BOYS or GIRLS

    private String dayOfWeek;   // MONDAY, TUESDAY...
    private String breakfast;
    private String lunch;
    private String dinner;
}