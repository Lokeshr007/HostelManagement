package com.hostel.config;

import com.hostel.entity.Admin;
import com.hostel.repository.AdminRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${admin.default.id}")
    private String defaultAdminId;

    @Value("${admin.default.password}")
    private String defaultAdminPassword;

    @Value("${admin.default.fullname}")
    private String defaultAdminFullname;

    @Override
    public void run(String... args) {
        if (!adminRepository.existsByAdminId(defaultAdminId)) {
            Admin admin = new Admin();
            admin.setAdminId(defaultAdminId);
            admin.setPassword(passwordEncoder.encode(defaultAdminPassword));
            admin.setFullName(defaultAdminFullname);
            adminRepository.save(admin);
            System.out.println("Default admin created: " + defaultAdminId + " / " + defaultAdminPassword);
        }
    }
}