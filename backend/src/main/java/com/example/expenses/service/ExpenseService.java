package com.example.expenses.service;

import com.example.expenses.model.Expense;
import com.example.expenses.model.User;
import com.example.expenses.repository.ExpenseRepository;
import com.example.expenses.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ExpenseService {

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private UserRepository userRepository;

    public Expense submitExpense(String description, BigDecimal amount, String category,
                                 LocalDateTime expenseDate, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Expense expense = new Expense(description, amount, category, expenseDate, user);
        return expenseRepository.save(expense);
    }

    public List<Expense> getExpensesByUser(Long userId) {
        return expenseRepository.findBySubmittedById(userId);
    }

    public Expense approveExpense(Long expenseId, Long approverId) {
        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));

        User approver = userRepository.findById(approverId)
                .orElseThrow(() -> new RuntimeException("Approver not found"));

        expense.setStatus(Expense.Status.APPROVED);
        expense.setApprovedBy(approver);
        expense.setApprovedAt(LocalDateTime.now());
        return expenseRepository.save(expense);
    }
}