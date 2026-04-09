package com.hostel.dto;

import lombok.*;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FeeStatisticsDTO {
    private Double totalCollected;
    private Double totalPending;
    private Double monthCollection;
    private Double collectionPercentage;
    private Map<String, Double> monthlyTrend;
    private Map<String, Double> feeTypeDistribution;
}
