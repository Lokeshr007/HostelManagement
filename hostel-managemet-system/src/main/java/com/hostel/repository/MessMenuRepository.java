package com.hostel.repository;

import com.hostel.entity.MessMenuWeekly;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface MessMenuRepository extends JpaRepository<MessMenuWeekly, Long> {
    List<MessMenuWeekly> findByEffectiveFromLessThanEqualAndEffectiveToGreaterThanEqual(LocalDate from, LocalDate to);
    MessMenuWeekly findByDayOfWeekAndEffectiveFromLessThanEqualAndEffectiveToGreaterThanEqual(String day, LocalDate from, LocalDate to);
}