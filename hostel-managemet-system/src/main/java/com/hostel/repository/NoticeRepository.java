package com.hostel.repository;

import com.hostel.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public interface NoticeRepository extends JpaRepository<Notice, Long> {
    List<Notice> findByHostel_Id(Long hostelId);
    List<Notice> findByPostedByWardenId(Long wardenId);
    
    @Query("SELECT n FROM Notice n WHERE n.hostel.id = :hostelId AND (n.floorId IS NULL OR n.floorId = :floorId)")
    List<Notice> findRelevantNotices(@Param("hostelId") Long hostelId, @Param("floorId") Long floorId);
}
