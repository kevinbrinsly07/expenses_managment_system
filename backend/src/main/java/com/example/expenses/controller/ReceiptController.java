package com.example.expenses.controller;

import com.example.expenses.model.Receipt;
import com.example.expenses.service.ReceiptService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/receipts")
@CrossOrigin(origins = "*")
public class ReceiptController {

    @Autowired
    private ReceiptService receiptService;

    @PostMapping("/upload")
    @PreAuthorize("hasRole('EMPLOYEE') or hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<Receipt> uploadReceipt(@RequestParam("file") MultipartFile file,
                                                 @RequestParam("userId") Long userId,
                                                 @RequestParam("amount") BigDecimal amount) {
        try {
            Receipt receipt = receiptService.uploadReceipt(file, userId, amount);
            return ResponseEntity.ok(receipt);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('EMPLOYEE') or hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<List<Receipt>> getReceiptsByUser(@PathVariable Long userId) {
        List<Receipt> receipts = receiptService.getReceiptsByUser(userId);
        return ResponseEntity.ok(receipts);
    }
}