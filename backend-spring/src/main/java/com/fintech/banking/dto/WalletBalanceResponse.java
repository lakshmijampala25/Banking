package com.fintech.banking.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@AllArgsConstructor
public class WalletBalanceResponse {
    private UUID walletId;
    private UUID userId;
    private BigDecimal balance;
    private String currency;
}
