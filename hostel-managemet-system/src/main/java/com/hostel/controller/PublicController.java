package com.hostel.controller;

import com.hostel.dto.StudentRegistrationRequest;
import com.hostel.service.StudentService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.CrossOrigin;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PublicController {

    private final StudentService studentService;

    @PostMapping("/register-student")
    public String registerStudent(@RequestBody StudentRegistrationRequest request) {
        studentService.registerStudent(request);
        return "Student registered successfully. You can now login with roll number or registration number.";
    }
}