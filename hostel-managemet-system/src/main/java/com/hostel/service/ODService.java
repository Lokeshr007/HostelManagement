package com.hostel.service;

import com.hostel.entity.ODRecord;
import com.hostel.repository.ODRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ODService {

    private final ODRecordRepository odRecordRepository;
    private final FeeService feeService;

    public String markOD(ODRecord odRecord) {
        odRecord.setStatus("PENDING");
        odRecordRepository.save(odRecord);
        return "OD request submitted successfully";
    }

    @Transactional
    public String approveOD(Long odId) {
        ODRecord od = odRecordRepository.findById(odId)
                .orElseThrow(() -> new RuntimeException("OD record not found"));
        od.setStatus("APPROVED");
        odRecordRepository.save(od);

        // Recalculate mess fee for that month 
        feeService.calculateMonthlyMessFee(
            od.getStudent().getId(), 
            od.getFromDate().getMonthValue(), 
            od.getFromDate().getYear()
        );

        return "OD approved and mess fee adjusted";
    }
}