package com.hostel.dto;

import lombok.Data;

@Data
public class WardenRequestDTO {
    private String fullName;
    private String phone;
    private String password;   // plain, will be encoded
}