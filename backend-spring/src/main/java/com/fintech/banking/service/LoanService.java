package com.fintech.banking.service;

import com.fintech.banking.dto.LoanApplicationRequest;
import com.fintech.banking.dto.LoanResponse;
import com.fintech.banking.entity.Loan;
import com.fintech.banking.entity.Wallet;
import com.fintech.banking.repository.LoanRepository;
import com.fintech.banking.repository.WalletRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class LoanService {
    
    @Autowired
    private LoanRepository loanRepository;
    
    @Autowired
    private WalletRepository walletRepository;
    
    @Transactional
    public LoanResponse applyForLoan(UUID userId, LoanApplicationRequest request) {
        // Create loan application
        Loan loan = new Loan();
        loan.setUserId(userId);
        loan.setAmount(request.getAmount());
        loan.setTermMonths(request.getTermMonths());
        loan.setPurpose(request.getPurpose());
        loan.setEmploymentStatus(request.getEmploymentStatus());
        loan.setAnnualIncome(request.getAnnualIncome());
        loan.setCreditScore(request.getCreditScore());
        loan.setStatus("pending");
        
        // Calculate interest rate based on credit score
        BigDecimal interestRate = calculateInterestRate(request.getCreditScore());
        loan.setInterestRate(interestRate);
        
        // Calculate monthly payment
        BigDecimal monthlyPayment = calculateMonthlyPayment(
            request.getAmount(), 
            interestRate, 
            request.getTermMonths()
        );
        loan.setMonthlyPayment(monthlyPayment);
        
        // Perform automated approval/rejection
        boolean approved = evaluateLoanApplication(request, monthlyPayment);
        
        if (approved) {
            loan.setStatus("approved");
            
            // Disburse loan amount to wallet (ACID transaction)
            Wallet wallet = walletRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Wallet not found for user"));
            
            wallet.setBalance(wallet.getBalance().add(request.getAmount()));
            walletRepository.save(wallet);
            
            loan.setStatus("disbursed");
            loan.setDisbursedAt(LocalDateTime.now());
        } else {
            loan.setStatus("rejected");
            loan.setRejectionReason(getRejectionReason(request, monthlyPayment));
        }
        
        // Save loan application
        Loan savedLoan = loanRepository.save(loan);
        
        return mapToResponse(savedLoan);
    }
    
    private BigDecimal calculateInterestRate(Integer creditScore) {
        if (creditScore >= 750) {
            return new BigDecimal("5.5");
        } else if (creditScore >= 700) {
            return new BigDecimal("7.5");
        } else if (creditScore >= 650) {
            return new BigDecimal("10.0");
        } else if (creditScore >= 600) {
            return new BigDecimal("13.5");
        } else {
            return new BigDecimal("18.0");
        }
    }
    
    private BigDecimal calculateMonthlyPayment(BigDecimal principal, BigDecimal annualRate, Integer months) {
        BigDecimal monthlyRate = annualRate.divide(new BigDecimal("100"), 10, RoundingMode.HALF_UP)
                                           .divide(new BigDecimal("12"), 10, RoundingMode.HALF_UP);
        
        if (monthlyRate.compareTo(BigDecimal.ZERO) == 0) {
            return principal.divide(new BigDecimal(months), 2, RoundingMode.HALF_UP);
        }
        
        BigDecimal onePlusRate = BigDecimal.ONE.add(monthlyRate);
        BigDecimal pow = onePlusRate.pow(months);
        
        BigDecimal numerator = principal.multiply(monthlyRate).multiply(pow);
        BigDecimal denominator = pow.subtract(BigDecimal.ONE);
        
        return numerator.divide(denominator, 2, RoundingMode.HALF_UP);
    }
    
    private boolean evaluateLoanApplication(LoanApplicationRequest request, BigDecimal monthlyPayment) {
        // Credit score check
        if (request.getCreditScore() < 600) {
            return false;
        }
        
        // Debt-to-income ratio check
        BigDecimal monthlyIncome = request.getAnnualIncome()
            .divide(new BigDecimal("12"), 2, RoundingMode.HALF_UP);
        BigDecimal dti = monthlyPayment.divide(monthlyIncome, 4, RoundingMode.HALF_UP);
        
        if (dti.compareTo(new BigDecimal("0.43")) > 0) {
            return false;
        }
        
        // Loan amount to income ratio
        BigDecimal loanToIncome = request.getAmount()
            .divide(request.getAnnualIncome(), 4, RoundingMode.HALF_UP);
        
        if (loanToIncome.compareTo(new BigDecimal("3.0")) > 0) {
            return false;
        }
        
        // Employment status check
        if ("unemployed".equalsIgnoreCase(request.getEmploymentStatus())) {
            return false;
        }
        
        return true;
    }
    
    private String getRejectionReason(LoanApplicationRequest request, BigDecimal monthlyPayment) {
        if (request.getCreditScore() < 600) {
            return "Credit score below minimum requirement (600)";
        }
        
        BigDecimal monthlyIncome = request.getAnnualIncome()
            .divide(new BigDecimal("12"), 2, RoundingMode.HALF_UP);
        BigDecimal dti = monthlyPayment.divide(monthlyIncome, 4, RoundingMode.HALF_UP);
        
        if (dti.compareTo(new BigDecimal("0.43")) > 0) {
            return "Debt-to-income ratio exceeds 43%";
        }
        
        BigDecimal loanToIncome = request.getAmount()
            .divide(request.getAnnualIncome(), 4, RoundingMode.HALF_UP);
        
        if (loanToIncome.compareTo(new BigDecimal("3.0")) > 0) {
            return "Loan amount exceeds 3x annual income";
        }
        
        if ("unemployed".equalsIgnoreCase(request.getEmploymentStatus())) {
            return "Employment required for loan approval";
        }
        
        return "Application does not meet approval criteria";
    }
    
    public List<LoanResponse> getUserLoans(UUID userId) {
        return loanRepository.findByUserIdOrderByCreatedAtDesc(userId)
            .stream()
            .map(this::mapToResponse)
            .collect(Collectors.toList());
    }
    
    public LoanResponse getLoanById(UUID loanId, UUID userId) {
        Loan loan = loanRepository.findById(loanId)
            .orElseThrow(() -> new RuntimeException("Loan not found"));
        
        if (!loan.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized access to loan");
        }
        
        return mapToResponse(loan);
    }
    
    private LoanResponse mapToResponse(Loan loan) {
        return new LoanResponse(
            loan.getId(),
            loan.getUserId(),
            loan.getAmount(),
            loan.getInterestRate(),
            loan.getTermMonths(),
            loan.getMonthlyPayment(),
            loan.getStatus(),
            loan.getPurpose(),
            loan.getEmploymentStatus(),
            loan.getAnnualIncome(),
            loan.getCreditScore(),
            loan.getRejectionReason(),
            loan.getDisbursedAt(),
            loan.getCreatedAt()
        );
    }
}
