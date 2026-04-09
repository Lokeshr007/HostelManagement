package com.hostel.dto;

import com.hostel.entity.Gender;
import lombok.Data;

@Data
public class HostelRequestDTO {
    private String name;
    private Gender gender;
    private Integer totalFloors;
    private String address;
}