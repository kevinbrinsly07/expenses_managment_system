package com.example.expenses.controller;

import com.example.expenses.model.Expense;
import com.example.expenses.service.ExpenseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/expenses")
@CrossOrigin(origins = "*")
public class ExpenseController {

    @Autowired
    private ExpenseService expenseService;

    @PostMapping
    @PreAuthorize("hasRole('EMPLOYEE') or hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<Expense> submitExpense(@RequestBody SubmitExpenseRequest request) {
        Expense expense = expenseService.submitExpense(
                request.getDescription(),
                request.getAmount(),
                request.getCategory(),
                request.getExpenseDate(),
                request.getUserId()
        );
        return ResponseEntity.ok(expense);
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('EMPLOYEE') or hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<List<Expense>> getExpensesByUser(@PathVariable Long userId) {
        List<Expense> expenses = expenseService.getExpensesByUser(userId);
        return ResponseEntity.ok(expenses);
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<Expense> approveExpense(@PathVariable Long id, @RequestParam Long approverId) {
        Expense expense = expenseService.approveExpense(id, approverId);
        return ResponseEntity.ok(expense);
    }

    public static class SubmitExpenseRequest {
        private String description;
        private BigDecimal amount;
        private String category;
        private LocalDateTime expenseDate;
        private Long userId;

        // getters and setters
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public BigDecimal getAmount() { return amount; }
        public void setAmount(BigDecimal amount) { this.amount = amount; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public LocalDateTime getExpenseDate() { return expenseDate; }
        public void setExpenseDate(LocalDateTime expenseDate) { this.expenseDate = expenseDate; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
    }
}