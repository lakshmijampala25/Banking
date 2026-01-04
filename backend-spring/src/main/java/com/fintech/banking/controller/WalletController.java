package com.fintech.banking.controller;

import com.fintech.banking.dto.WalletBalanceResponse;
import com.fintech.banking.security.JwtUtil;
import com.fintech.banking.service.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/wallet")
public class WalletController {
    
    @Autowired
    private PaymentService paymentService;
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @GetMapping("/balance")
    public ResponseEntity<WalletBalanceResponse> getBalance(
            @RequestHeader("Authorization") String authHeader) {
        
        UUID userId = extractUserIdFromToken(authHeader);
        WalletBalanceResponse response = paymentService.getBalance(userId);
        
        return ResponseEntity.ok(response);
    }
    
    private UUID extractUserIdFromToken(String authHeader) {
        String token = authHeader.substring(7);
        String userIdStr = jwtUtil.extractUserId(token);
        return UUID.fromString(userIdStr);
    }
}
