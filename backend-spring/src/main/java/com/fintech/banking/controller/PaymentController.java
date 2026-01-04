package com.fintech.banking.controller;

import com.fintech.banking.dto.*;
import com.fintech.banking.security.JwtUtil;
import com.fintech.banking.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {
    
    @Autowired
    private PaymentService paymentService;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @PostMapping("/transfer")
    public ResponseEntity<TransactionResponse> transfer(
            @RequestHeader("Authorization") String authHeader,
            @Valid @RequestBody TransferRequest request) {
        
        UUID userId = extractUserIdFromToken(authHeader);
        TransactionResponse response = paymentService.transferMoney(userId, request);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
    
    @PostMapping("/deposit")
    public ResponseEntity<TransactionResponse> deposit(
            @RequestHeader("Authorization") String authHeader,
            @Valid @RequestBody DepositRequest request) {
        
        UUID userId = extractUserIdFromToken(authHeader);
        TransactionResponse response = paymentService.deposit(userId, request);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
    
    @PostMapping("/withdraw")
    public ResponseEntity<TransactionResponse> withdraw(
            @RequestHeader("Authorization") String authHeader,
            @Valid @RequestBody WithdrawalRequest request) {
        
        UUID userId = extractUserIdFromToken(authHeader);
        TransactionResponse response = paymentService.withdraw(userId, request);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
    
    @GetMapping("/history")
    public ResponseEntity<List<TransactionResponse>> getTransactionHistory(
            @RequestHeader("Authorization") String authHeader) {
        
        UUID userId = extractUserIdFromToken(authHeader);
        List<TransactionResponse> transactions = paymentService.getTransactionHistory(userId);
        
        return ResponseEntity.ok(transactions);
    }
}
