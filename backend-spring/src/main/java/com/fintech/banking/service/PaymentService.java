package com.fintech.banking.service;

import com.fintech.banking.dto.*;
import com.fintech.banking.entity.Profile;
import com.fintech.banking.entity.Transaction;
import com.fintech.banking.entity.Wallet;
import com.fintech.banking.repository.ProfileRepository;
import com.fintech.banking.repository.TransactionRepository;
import com.fintech.banking.repository.WalletRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class PaymentService {
    
    @Autowired
    private WalletRepository walletRepository;
    
    @Autowired
    private TransactionRepository transactionRepository;
    
    @Autowired
    private ProfileRepository profileRepository;
    
    @Transactional(isolation = Isolation.SERIALIZABLE)
    public TransactionResponse transferMoney(UUID senderId, TransferRequest request) {
        // Find recipient by email
        Profile recipient = profileRepository.findByEmail(request.getRecipientEmail())
            .orElseThrow(() -> new RuntimeException("Recipient not found with email: " + request.getRecipientEmail()));
        
        if (senderId.equals(recipient.getId())) {
            throw new RuntimeException("Cannot transfer money to yourself");
        }
        
        // Lock both wallets to prevent race conditions
        Wallet senderWallet = walletRepository.findByUserId(senderId)
            .orElseThrow(() -> new RuntimeException("Sender wallet not found"));
        
        Wallet recipientWallet = walletRepository.findByUserId(recipient.getId())
            .orElseThrow(() -> new RuntimeException("Recipient wallet not found"));
        
        // Validate sufficient balance
        if (senderWallet.getBalance().compareTo(request.getAmount()) < 0) {
            throw new RuntimeException("Insufficient balance");
        }
        
        // Perform transfer
        senderWallet.setBalance(senderWallet.getBalance().subtract(request.getAmount()));
        recipientWallet.setBalance(recipientWallet.getBalance().add(request.getAmount()));
        
        walletRepository.save(senderWallet);
        walletRepository.save(recipientWallet);
        
        // Create sender transaction record
        Transaction senderTransaction = new Transaction();
        senderTransaction.setUserId(senderId);
        senderTransaction.setType("transfer_out");
        senderTransaction.setAmount(request.getAmount());
        senderTransaction.setBalanceAfter(senderWallet.getBalance());
        senderTransaction.setDescription(request.getDescription() != null ? 
            request.getDescription() : "Transfer to " + request.getRecipientEmail());
        senderTransaction.setRecipientId(recipient.getId());
        senderTransaction.setRecipientEmail(request.getRecipientEmail());
        senderTransaction.setStatus("completed");
        
        Transaction savedSenderTransaction = transactionRepository.save(senderTransaction);
        
        // Create recipient transaction record
        Transaction recipientTransaction = new Transaction();
        recipientTransaction.setUserId(recipient.getId());
        recipientTransaction.setType("transfer_in");
        recipientTransaction.setAmount(request.getAmount());
        recipientTransaction.setBalanceAfter(recipientWallet.getBalance());
        recipientTransaction.setDescription("Received from sender");
        recipientTransaction.setReferenceId(savedSenderTransaction.getId());
        recipientTransaction.setStatus("completed");
        
        transactionRepository.save(recipientTransaction);
        
        return mapToResponse(savedSenderTransaction);
    }
    
    @Transactional
    public TransactionResponse deposit(UUID userId, DepositRequest request) {
        Wallet wallet = walletRepository.findByUserId(userId)
            .orElseThrow(() -> new RuntimeException("Wallet not found"));
        
        wallet.setBalance(wallet.getBalance().add(request.getAmount()));
        walletRepository.save(wallet);
        
        Transaction transaction = new Transaction();
        transaction.setUserId(userId);
        transaction.setType("deposit");
        transaction.setAmount(request.getAmount());
        transaction.setBalanceAfter(wallet.getBalance());
        transaction.setDescription(request.getDescription() != null ? 
            request.getDescription() : "Deposit to wallet");
        transaction.setStatus("completed");
        
        Transaction saved = transactionRepository.save(transaction);
        return mapToResponse(saved);
    }
    
    @Transactional
    public TransactionResponse withdraw(UUID userId, WithdrawalRequest request) {
        Wallet wallet = walletRepository.findByUserId(userId)
            .orElseThrow(() -> new RuntimeException("Wallet not found"));
        
        if (wallet.getBalance().compareTo(request.getAmount()) < 0) {
            throw new RuntimeException("Insufficient balance for withdrawal");
        }
        
        wallet.setBalance(wallet.getBalance().subtract(request.getAmount()));
        walletRepository.save(wallet);
        
        Transaction transaction = new Transaction();
        transaction.setUserId(userId);
        transaction.setType("withdrawal");
        transaction.setAmount(request.getAmount());
        transaction.setBalanceAfter(wallet.getBalance());
        transaction.setDescription(request.getDescription() != null ? 
            request.getDescription() : "Withdrawal from wallet");
        transaction.setStatus("completed");
        
        Transaction saved = transactionRepository.save(transaction);
        return mapToResponse(saved);
    }
    
    public WalletBalanceResponse getBalance(UUID userId) {
        Wallet wallet = walletRepository.findByUserId(userId)
            .orElseThrow(() -> new RuntimeException("Wallet not found"));
        
        return new WalletBalanceResponse(
            wallet.getId(),
            wallet.getUserId(),
            wallet.getBalance(),
            wallet.getCurrency()
        );
    }
    
    public List<TransactionResponse> getTransactionHistory(UUID userId) {
        return transactionRepository.findByUserIdOrderByCreatedAtDesc(userId)
            .stream()
            .map(this::mapToResponse)
            .collect(Collectors.toList());
    }
    
    private TransactionResponse mapToResponse(Transaction transaction) {
        return new TransactionResponse(
            transaction.getId(),
            transaction.getUserId(),
            transaction.getType(),
            transaction.getAmount(),
            transaction.getBalanceAfter(),
            transaction.getDescription(),
            transaction.getRecipientId(),
            transaction.getRecipientEmail(),
            transaction.getStatus(),
            transaction.getCreatedAt()
        );
    }
}
