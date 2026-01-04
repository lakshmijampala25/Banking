package com.fintech.banking.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class LoanApplicationRequest {
    @NotNull(message = "Loan amount is required")
    @DecimalMin(value = "1000.0", message = "Minimum loan amount is $1,000")
    @DecimalMax(value = "1000000.0", message = "Maximum loan amount is $1,000,000")
    private BigDecimal amount;
    
    @NotNull(message = "Loan term is required")
    @Min(value = 6, message = "Minimum loan term is 6 months")
    @Max(value = 360, message = "Maximum loan term is 360 months")
    private Integer termMonths;
    
    @NotBlank(message = "Purpose is required")
    @Size(max = 500, message = "Purpose must not exceed 500 characters")
    private String purpose;
    
    @NotBlank(message = "Employment status is required")
    private String employmentStatus;
    
    @NotNull(message = "Annual income is required")
    @DecimalMin(value = "0.0", message = "Annual income must be positive")
    private BigDecimal annualIncome;
    
    @Min(value = 300, message = "Credit score must be at least 300")
    @Max(value = 850, message = "Credit score must not exceed 850")
    private Integer creditScore;
}
