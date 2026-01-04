package com.fintech.banking.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@AllArgsConstructor
public class LoanResponse {
    private UUID id;
    private UUID userId;
    private BigDecimal amount;
    private BigDecimal interestRate;
    private Integer termMonths;
    private BigDecimal monthlyPayment;
    private String status;
    private String purpose;
    private String employmentStatus;
    private BigDecimal annualIncome;
    private Integer creditScore;
    private String rejectionReason;
    private LocalDateTime disbursedAt;
    private LocalDateTime createdAt;
}
