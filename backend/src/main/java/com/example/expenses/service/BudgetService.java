package com.example.expenses.service;

import com.example.expenses.model.Budget;
import com.example.expenses.model.Expense;
import com.example.expenses.model.User;
import com.example.expenses.repository.BudgetRepository;
import com.example.expenses.repository.ExpenseRepository;
import com.example.expenses.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class BudgetService {

    @Autowired
    private BudgetRepository budgetRepository;

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private UserRepository userRepository;

    public List<Budget> getAllBudgets() {
        return budgetRepository.findAll();
    }

    public List<Budget> getBudgetsByDepartment(String department) {
        return budgetRepository.findByDepartmentAndActiveTrue(department);
    }

    public List<Budget> getBudgetsByUser(Long userId) {
        return budgetRepository.findByCreatedByIdAndActiveTrue(userId);
    }

    public Optional<Budget> getBudgetById(Long id) {
        return budgetRepository.findById(id);
    }

    public Budget createBudget(Budget budget) {
        budget.setCreatedAt(java.time.LocalDateTime.now());
        budget.setUpdatedAt(java.time.LocalDateTime.now());
        return budgetRepository.save(budget);
    }

    public Budget updateBudget(Long id, Budget budgetDetails) {
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Budget not found"));

        budget.setName(budgetDetails.getName());
        budget.setTotalAmount(budgetDetails.getTotalAmount());
        budget.setPeriod(budgetDetails.getPeriod());
        budget.setStartDate(budgetDetails.getStartDate());
        budget.setEndDate(budgetDetails.getEndDate());
        budget.setDepartment(budgetDetails.getDepartment());
        budget.setType(budgetDetails.getType());
        budget.setActive(budgetDetails.isActive());
        budget.setUpdatedAt(java.time.LocalDateTime.now());

        return budgetRepository.save(budget);
    }

    public void deleteBudget(Long id) {
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Budget not found"));
        budget.setActive(false);
        budgetRepository.save(budget);
    }

    public void updateBudgetSpending(Budget budget, BigDecimal amount) {
        budget.setSpentAmount(budget.getSpentAmount().add(amount));
        budget.setUpdatedAt(java.time.LocalDateTime.now());
        budgetRepository.save(budget);
    }

    public boolean validateExpenseAgainstBudget(Expense expense) {
        User user = expense.getSubmittedBy();
        List<Budget> activeBudgets = budgetRepository.findActiveBudgetsForUserAndDate(
                user.getId(), expense.getExpenseDate().toLocalDate());

        // Also check department budgets
        if (user.getDepartment() != null) {
            activeBudgets.addAll(budgetRepository.findActiveBudgetsForDepartmentAndDate(
                    user.getDepartment(), expense.getExpenseDate().toLocalDate()));
        }

        BigDecimal totalBudgetAvailable = activeBudgets.stream()
                .map(Budget::getRemainingAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return totalBudgetAvailable.compareTo(expense.getAmount()) >= 0;
    }

    public void recalculateBudgetSpending() {
        List<Budget> activeBudgets = budgetRepository.findByActiveTrue();

        for (Budget budget : activeBudgets) {
            BigDecimal totalSpent = calculateSpentAmountForBudget(budget);
            budget.setSpentAmount(totalSpent);
            budget.setUpdatedAt(java.time.LocalDateTime.now());
            budgetRepository.save(budget);
        }
    }

    private BigDecimal calculateSpentAmountForBudget(Budget budget) {
        // This is a simplified calculation - in a real system you'd have more complex logic
        // based on budget type, period, etc.
        List<Expense> expenses;

        if (budget.getType() == Budget.BudgetType.DEPARTMENT && budget.getDepartment() != null) {
            expenses = expenseRepository.findBySubmittedByDepartmentAndExpenseDateBetween(
                    budget.getDepartment(), budget.getStartDate(), budget.getEndDate());
        } else if (budget.getType() == Budget.BudgetType.USER) {
            expenses = expenseRepository.findBySubmittedByIdAndExpenseDateBetween(
                    budget.getCreatedBy().getId(), budget.getStartDate(), budget.getEndDate());
        } else {
            // For category or project budgets, you'd need additional logic
            expenses = List.of(); // Placeholder
        }

        return expenses.stream()
                .filter(expense -> expense.getStatus() == Expense.Status.APPROVED)
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    public List<Budget> getBudgetsNearLimit(double thresholdPercentage) {
        return budgetRepository.findByActiveTrue().stream()
                .filter(budget -> budget.getUtilizationPercentage() >= thresholdPercentage)
                .toList();
    }
}