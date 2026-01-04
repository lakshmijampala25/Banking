package com.fintech.banking.entity;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "transactions")
@Data
public class Transaction {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;
    
    @Column(name = "user_id", nullable = false)
    private UUID userId;
    
    @Column(name = "type", nullable = false, length = 20)
    private String type; // deposit, withdrawal, transfer_in, transfer_out, loan_disbursement
    
    @Column(name = "amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal amount;
    
    @Column(name = "balance_after", precision = 15, scale = 2)
    private BigDecimal balanceAfter;
    
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;
    
    @Column(name = "reference_id")
    private UUID referenceId;
    
    @Column(name = "recipient_id")
    private UUID recipientId;
    
    @Column(name = "recipient_email")
    private String recipientEmail;
    
    @Column(name = "status", nullable = false, length = 20)
    private String status; // pending, completed, failed
    
    @Column(name = "created_at")
    @CreationTimestamp
    private LocalDateTime createdAt;
}
