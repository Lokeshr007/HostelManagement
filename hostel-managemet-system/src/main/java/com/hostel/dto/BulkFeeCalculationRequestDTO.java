package com.hostel.dto;

import lombok.Data;
import java.util.List;

@Data
public class BulkFeeCalculationRequestDTO {
    private List<Long> hostelIds;
    private List<String> studentYears;
}
