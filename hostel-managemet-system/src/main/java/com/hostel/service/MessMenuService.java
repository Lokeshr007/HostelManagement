package com.hostel.service;

import com.hostel.dto.MessMenuDTO;
import com.hostel.entity.Gender;
import com.hostel.entity.MessMenuWeekly;
import com.hostel.entity.Student;
import com.hostel.repository.MessMenuRepository;
import com.hostel.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MessMenuService {

    private final MessMenuRepository messMenuRepository;
    private final StudentRepository studentRepository;

    public List<MessMenuDTO> getMenuForStudent(Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        // Get current menu based on gender (Boys mess or Girls mess)
        Gender studentGender = student.getGender();

        // Get current weekly menu
        LocalDate now = LocalDate.now();
        List<MessMenuWeekly> menus = messMenuRepository.findByEffectiveFromLessThanEqualAndEffectiveToGreaterThanEqual(now, now);

        // Filter by gender (if your menu has gender field)
        // If not, return all menus
        return menus.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    public List<MessMenuDTO> getWeeklyMenu() {
        LocalDate now = LocalDate.now();
        List<MessMenuWeekly> menus = messMenuRepository.findAll(); // Simple for now
        return menus.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @org.springframework.transaction.annotation.Transactional
    public void updateWeeklyMenu(List<MessMenuDTO> menuList) {
        for (MessMenuDTO dto : menuList) {
            MessMenuWeekly menu;
            if (dto.getId() != null) {
                menu = messMenuRepository.findById(dto.getId()).orElse(new MessMenuWeekly());
            } else {
                menu = new MessMenuWeekly();
            }
            
            menu.setDayOfWeek(dto.getDayOfWeek());
            menu.setBreakfast(dto.getBreakfast());
            menu.setLunch(dto.getLunch());
            menu.setDinner(dto.getDinner());
            menu.setEveningSnacks(dto.getEveningSnacks());
            
            // Set defaults
            if (menu.getEffectiveFrom() == null) menu.setEffectiveFrom(LocalDate.of(2024, 1, 1));
            if (menu.getEffectiveTo() == null) menu.setEffectiveTo(LocalDate.of(2025, 12, 31));
            
            messMenuRepository.save(menu);
        }
    }

    private MessMenuDTO convertToDTO(MessMenuWeekly menu) {
        MessMenuDTO dto = new MessMenuDTO();
        dto.setId(menu.getId());
        dto.setDayOfWeek(menu.getDayOfWeek());
        dto.setBreakfast(menu.getBreakfast());
        dto.setLunch(menu.getLunch());
        dto.setDinner(menu.getDinner());
        dto.setEveningSnacks(menu.getEveningSnacks());
        dto.setMessFor(menu.getMessFor());
        return dto;
    }
}