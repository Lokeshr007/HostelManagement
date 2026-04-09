package com.hostel.repository;

import com.hostel.entity.Warden;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface WardenRepository extends JpaRepository<Warden, Long> {
    Optional<Warden> findByStaffId(String staffId);
    boolean existsByStaffId(String staffId);
}