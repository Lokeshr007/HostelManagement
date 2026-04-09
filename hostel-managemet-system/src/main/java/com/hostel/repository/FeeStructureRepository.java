package com.hostel.repository;

import com.hostel.entity.FeeStructure;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface FeeStructureRepository extends JpaRepository<FeeStructure, Long> {
    Optional<FeeStructure> findByFeeTypeAndMonthAndYear(String feeType, Integer month, Integer year);
    boolean existsByFeeType(String feeType);
    boolean existsByFeeTypeAndMonthAndYear(String feeType, Integer month, Integer year);
}