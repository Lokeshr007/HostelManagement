package com.hostel.service;   // not security package

import com.hostel.entity.Admin;
import com.hostel.entity.Student;
import com.hostel.entity.Warden;
import com.hostel.repository.AdminRepository;
import com.hostel.repository.StudentRepository;
import com.hostel.repository.WardenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import java.util.Collections;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final AdminRepository adminRepository;
    private final WardenRepository wardenRepository;
    private final StudentRepository studentRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        // Admin
        var admin = adminRepository.findByAdminId(username);
        if (admin.isPresent()) {
            return new User(admin.get().getAdminId(), admin.get().getPassword(),
                    Collections.singleton(new SimpleGrantedAuthority("ROLE_ADMIN")));
        }
        // Warden
        var warden = wardenRepository.findByStaffId(username);
        if (warden.isPresent()) {
            return new User(warden.get().getStaffId(), warden.get().getPassword(),
                    Collections.singleton(new SimpleGrantedAuthority("ROLE_WARDEN")));
        }
        // Student by roll number
        var studentRoll = studentRepository.findByRollNumber(username);
        if (studentRoll.isPresent()) {
            Student s = studentRoll.get();
            return new User(s.getRollNumber(), s.getPassword(),
                    Collections.singleton(new SimpleGrantedAuthority("ROLE_STUDENT")));
        }
        // Student by registration number
        var studentReg = studentRepository.findByRegistrationNumber(username);
        if (studentReg.isPresent()) {
            Student s = studentReg.get();
            return new User(s.getRegistrationNumber(), s.getPassword(),
                    Collections.singleton(new SimpleGrantedAuthority("ROLE_STUDENT")));
        }
        throw new UsernameNotFoundException("User not found: " + username);
    }
}