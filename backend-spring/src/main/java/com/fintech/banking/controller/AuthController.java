package com.fintech.banking.controller;

import com.fintech.banking.dto.AuthRequest;
import com.fintech.banking.dto.AuthResponse;
import com.fintech.banking.security.JwtUtil;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    
    @Autowired
    private JwtUtil jwtUtil;
    
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
        String token = jwtUtil.generateToken(request.getUserId(), request.getEmail());
        
        AuthResponse response = new AuthResponse(
            token,
            request.getUserId(),
            request.getEmail(),
            86400000L // 24 hours
        );
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/validate")
    public ResponseEntity<Boolean> validateToken(@RequestHeader("Authorization") String authHeader) {
        try {
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                String email = jwtUtil.extractUsername(token);
                return ResponseEntity.ok(jwtUtil.validateToken(token, email));
            }
            return ResponseEntity.ok(false);
        } catch (Exception e) {
            return ResponseEntity.ok(false);
        }
    }
    
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Banking Service is running");
    }
}
