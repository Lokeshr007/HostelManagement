package com.hostel.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "mess_menu_weekly")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MessMenuWeekly {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String dayOfWeek;  // MONDAY, TUESDAY...
    private String breakfast;
    private String lunch;
    private String dinner;
    private String eveningSnacks;

    @Enumerated(EnumType.STRING)
    private Gender messFor;  // BOYS, GIRLS

    private Integer weekNumber;  // 1-4 for weekly cycle
    private LocalDate effectiveFrom;
    private LocalDate effectiveTo;
}