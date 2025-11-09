package com.example.expenses.service;

import com.example.expenses.model.Budget;
import com.example.expenses.model.Expense;
import com.example.expenses.model.User;
import com.example.expenses.repository.ExpenseRepository;
import com.example.expenses.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class ExpenseService {

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BudgetService budgetService;

    public Expense submitExpense(String description, BigDecimal amount, String category,
                                 LocalDateTime expenseDate, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Expense expense = new Expense(description, amount, category, expenseDate, user);

        // Check budget limits
        if (!budgetService.validateExpenseAgainstBudget(expense)) {
            throw new RuntimeException("Expense exceeds available budget");
        }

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

        Expense approvedExpense = expenseRepository.save(expense);

        // Update budget spending after approval
        updateBudgetSpendingAfterApproval(approvedExpense);

        return approvedExpense;
    }

    private void updateBudgetSpendingAfterApproval(Expense expense) {
        User user = expense.getSubmittedBy();
        List<Budget> activeBudgets = budgetService.getBudgetsByUser(user.getId());

        if (user.getDepartment() != null) {
            activeBudgets.addAll(budgetService.getBudgetsByDepartment(user.getDepartment()));
        }

        // Update spending for relevant budgets
        for (Budget budget : activeBudgets) {
            // Check if expense falls within budget period and criteria
            if (isExpenseApplicableToBudget(expense, budget)) {
                budgetService.updateBudgetSpending(budget, expense.getAmount());
            }
        }
    }

    private boolean isExpenseApplicableToBudget(Expense expense, Budget budget) {
        // Simplified logic - in a real system this would be more complex
        // based on budget type, category matching, etc.
        if (budget.getStartDate() != null && budget.getEndDate() != null) {
            LocalDateTime expenseDate = expense.getExpenseDate();
            return !expenseDate.toLocalDate().isBefore(budget.getStartDate()) &&
                   !expenseDate.toLocalDate().isAfter(budget.getEndDate());
        }
        return true; // For non-custom periods
    }

    public Expense rejectExpense(Long expenseId, Long approverId) {
        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));

        User approver = userRepository.findById(approverId)
                .orElseThrow(() -> new RuntimeException("Approver not found"));

        expense.setStatus(Expense.Status.REJECTED);
        expense.setApprovedBy(approver);
        expense.setApprovedAt(LocalDateTime.now());
        return expenseRepository.save(expense);
    }

    public List<Expense> getAllExpenses() {
        return expenseRepository.findAll();
    }

    public Expense getExpenseById(Long id) {
        return expenseRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Expense not found"));
    }
}