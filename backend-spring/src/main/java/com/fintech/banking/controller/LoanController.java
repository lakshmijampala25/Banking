package com.fintech.banking.controller;

import com.fintech.banking.dto.LoanApplicationRequest;
import com.fintech.banking.dto.LoanResponse;
import com.fintech.banking.security.JwtUtil;
import com.fintech.banking.service.LoanService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/loans")
public class LoanController {
    
    @Autowired
    private LoanService loanService;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @PostMapping("/apply")
    public ResponseEntity<LoanResponse> applyForLoan(
            @RequestHeader("Authorization") String authHeader,
            @Valid @RequestBody LoanApplicationRequest request) {
        
        UUID userId = extractUserIdFromToken(authHeader);
        LoanResponse response = loanService.applyForLoan(userId, request);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
    
    @GetMapping
    public ResponseEntity<List<LoanResponse>> getUserLoans(
            @RequestHeader("Authorization") String authHeader) {
        
        UUID userId = extractUserIdFromToken(authHeader);
        List<LoanResponse> loans = loanService.getUserLoans(userId);
        
        return ResponseEntity.ok(loans);
    }
    
    @GetMapping("/{loanId}")
    public ResponseEntity<LoanResponse> getLoanById(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable UUID loanId) {
        
        UUID userId = extractUserIdFromToken(authHeader);
        LoanResponse loan = loanService.getLoanById(loanId, userId);
        
        return ResponseEntity.ok(loan);
    }
    
    private UUID extractUserIdFromToken(String authHeader) {
        String token = authHeader.substring(7);
        String userIdStr = jwtUtil.extractUserId(token);
        return UUID.fromString(userIdStr);
    }
}
