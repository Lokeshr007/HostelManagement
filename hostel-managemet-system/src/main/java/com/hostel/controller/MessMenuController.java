package com.hostel.controller;

import com.hostel.entity.MessMenuWeekly;
import com.hostel.repository.MessMenuRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/mess-menu")
@RequiredArgsConstructor
public class MessMenuController {

    private final MessMenuRepository messMenuRepository;

    @GetMapping("/weekly")
    public List<MessMenuWeekly> getCurrentWeeklyMenu() {
        LocalDate now = LocalDate.now();
        return messMenuRepository.findByEffectiveFromLessThanEqualAndEffectiveToGreaterThanEqual(now, now);
    }

    @GetMapping("/today")
    public MessMenuWeekly getTodayMenu() {
        String today = LocalDate.now().getDayOfWeek().toString();
        LocalDate now = LocalDate.now();
        return messMenuRepository.findByDayOfWeekAndEffectiveFromLessThanEqualAndEffectiveToGreaterThanEqual(today, now, now);
    }

    @PostMapping("/admin/update")
    @PreAuthorize("hasRole('ADMIN')")
    public String updateWeeklyMenu(@RequestBody List<MessMenuWeekly> menuList) {
        for (MessMenuWeekly menu : menuList) {
            if (menu.getEffectiveFrom() == null) {
                menu.setEffectiveFrom(LocalDate.now());
            }
            if (menu.getEffectiveTo() == null) {
                menu.setEffectiveTo(LocalDate.now().plusWeeks(1));
            }
        }
        messMenuRepository.saveAll(menuList);
        return "Menu updated successfully";
    }
}