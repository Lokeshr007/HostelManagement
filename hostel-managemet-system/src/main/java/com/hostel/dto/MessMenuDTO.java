package com.hostel.dto;

import com.hostel.entity.Gender;
import lombok.Data;

@Data
public class MessMenuDTO {
    private Long id;
    private Gender messFor;
    private String dayOfWeek;
    private String breakfast;
    private String lunch;
    private String dinner;
    private String eveningSnacks;
}