package com.example.expenses.service;

import com.example.expenses.model.*;
import com.example.expenses.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportService {

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private BudgetRepository budgetRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ReportRepository reportRepository;

    public Map<String, Object> generateExpenseSummaryReport(LocalDate startDate, LocalDate endDate,
                                                           String department, Long userId) {
        List<Expense> expenses = getExpensesForReport(startDate, endDate, department, userId);

        Map<String, Object> report = new HashMap<>();
        report.put("totalExpenses", expenses.size());
        report.put("totalAmount", calculateTotalAmount(expenses));
        report.put("approvedExpenses", expenses.stream()
                .filter(e -> e.getStatus() == Expense.Status.APPROVED).count());
        report.put("pendingExpenses", expenses.stream()
                .filter(e -> e.getStatus() == Expense.Status.PENDING).count());
        report.put("rejectedExpenses", expenses.stream()
                .filter(e -> e.getStatus() == Expense.Status.REJECTED).count());
        report.put("expensesByCategory", getExpensesByCategory(expenses));
        report.put("expensesByStatus", getExpensesByStatus(expenses));
        report.put("monthlyTrend", getMonthlyTrend(expenses, startDate, endDate));

        return report;
    }

    public Map<String, Object> generateBudgetUtilizationReport(String department) {
        List<Budget> budgets = budgetRepository.findByDepartmentAndActiveTrue(department);

        Map<String, Object> report = new HashMap<>();
        report.put("totalBudgets", budgets.size());
        report.put("totalBudgetAmount", budgets.stream()
                .map(Budget::getTotalAmount).reduce(BigDecimal.ZERO, BigDecimal::add));
        report.put("totalSpentAmount", budgets.stream()
                .map(Budget::getSpentAmount).reduce(BigDecimal.ZERO, BigDecimal::add));
        report.put("averageUtilization", budgets.stream()
                .mapToDouble(Budget::getUtilizationPercentage).average().orElse(0.0));
        report.put("budgetsOverLimit", budgets.stream()
                .filter(Budget::isOverBudget).count());
        report.put("budgetDetails", budgets.stream()
                .map(this::createBudgetSummary).collect(Collectors.toList()));

        return report;
    }

    public Map<String, Object> generateCategoryAnalysisReport(LocalDate startDate, LocalDate endDate) {
        List<Expense> expenses = expenseRepository.findAll().stream()
                .filter(e -> !e.getExpenseDate().toLocalDate().isBefore(startDate) &&
                           !e.getExpenseDate().toLocalDate().isAfter(endDate) &&
                           e.getStatus() == Expense.Status.APPROVED)
                .collect(Collectors.toList());

        Map<String, Object> report = new HashMap<>();
        report.put("categorySpending", getCategorySpending(expenses));
        report.put("topCategories", getTopCategories(expenses, 5));
        report.put("categoryTrends", getCategoryTrends(expenses, startDate, endDate));

        return report;
    }

    public Map<String, Object> generateDepartmentSpendingReport(LocalDate startDate, LocalDate endDate) {
        List<User> users = userRepository.findAll();
        Map<String, Object> report = new HashMap<>();

        Map<String, BigDecimal> departmentSpending = new HashMap<>();
        Map<String, Integer> departmentExpenseCount = new HashMap<>();

        for (User user : users) {
            if (user.getDepartment() != null) {
                List<Expense> userExpenses = expenseRepository.findBySubmittedByIdAndExpenseDateBetween(
                        user.getId(), startDate, endDate).stream()
                        .filter(e -> e.getStatus() == Expense.Status.APPROVED)
                        .collect(Collectors.toList());

                BigDecimal totalSpent = userExpenses.stream()
                        .map(Expense::getAmount)
                        .reduce(BigDecimal.ZERO, BigDecimal::add);

                departmentSpending.merge(user.getDepartment(), totalSpent, BigDecimal::add);
                departmentExpenseCount.merge(user.getDepartment(), userExpenses.size(), Integer::sum);
            }
        }

        report.put("departmentSpending", departmentSpending);
        report.put("departmentExpenseCount", departmentExpenseCount);
        report.put("topSpendingDepartments", getTopSpendingDepartments(departmentSpending, 5));

        return report;
    }

    private List<Expense> getExpensesForReport(LocalDate startDate, LocalDate endDate,
                                             String department, Long userId) {
        List<Expense> expenses;

        if (userId != null) {
            expenses = expenseRepository.findBySubmittedByIdAndExpenseDateBetween(userId, startDate, endDate);
        } else if (department != null) {
            expenses = expenseRepository.findBySubmittedByDepartmentAndExpenseDateBetween(department, startDate, endDate);
        } else {
            // Get all expenses in date range - this would need a new repository method
            expenses = expenseRepository.findAll().stream()
                    .filter(e -> !e.getExpenseDate().toLocalDate().isBefore(startDate) &&
                               !e.getExpenseDate().toLocalDate().isAfter(endDate))
                    .collect(Collectors.toList());
        }

        return expenses;
    }

    private BigDecimal calculateTotalAmount(List<Expense> expenses) {
        return expenses.stream()
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private Map<String, BigDecimal> getExpensesByCategory(List<Expense> expenses) {
        return expenses.stream()
                .filter(e -> e.getCategory() != null)
                .collect(Collectors.groupingBy(
                        Expense::getCategory,
                        Collectors.reducing(BigDecimal.ZERO, Expense::getAmount, BigDecimal::add)
                ));
    }

    private Map<String, Long> getExpensesByStatus(List<Expense> expenses) {
        return expenses.stream()
                .collect(Collectors.groupingBy(
                        e -> e.getStatus().toString(),
                        Collectors.counting()
                ));
    }

    private Map<String, BigDecimal> getMonthlyTrend(List<Expense> expenses, LocalDate startDate, LocalDate endDate) {
        return expenses.stream()
                .filter(e -> e.getStatus() == Expense.Status.APPROVED)
                .collect(Collectors.groupingBy(
                        e -> e.getExpenseDate().getMonth().toString() + " " + e.getExpenseDate().getYear(),
                        Collectors.reducing(BigDecimal.ZERO, Expense::getAmount, BigDecimal::add)
                ));
    }

    private Map<String, Object> createBudgetSummary(Budget budget) {
        Map<String, Object> summary = new HashMap<>();
        summary.put("id", budget.getId());
        summary.put("name", budget.getName());
        summary.put("totalAmount", budget.getTotalAmount());
        summary.put("spentAmount", budget.getSpentAmount());
        summary.put("remainingAmount", budget.getRemainingAmount());
        summary.put("utilizationPercentage", budget.getUtilizationPercentage());
        summary.put("isOverBudget", budget.isOverBudget());
        return summary;
    }

    private Map<String, BigDecimal> getCategorySpending(List<Expense> expenses) {
        return expenses.stream()
                .filter(e -> e.getCategory() != null)
                .collect(Collectors.groupingBy(
                        Expense::getCategory,
                        Collectors.reducing(BigDecimal.ZERO, Expense::getAmount, BigDecimal::add)
                ));
    }

    private List<Map<String, Object>> getTopCategories(List<Expense> expenses, int limit) {
        return getCategorySpending(expenses).entrySet().stream()
                .sorted(Map.Entry.<String, BigDecimal>comparingByValue().reversed())
                .limit(limit)
                .map(entry -> {
                    Map<String, Object> category = new HashMap<>();
                    category.put("category", entry.getKey());
                    category.put("amount", entry.getValue());
                    return category;
                })
                .collect(Collectors.toList());
    }

    private Map<String, Map<String, BigDecimal>> getCategoryTrends(List<Expense> expenses, LocalDate startDate, LocalDate endDate) {
        // Simplified trend analysis - group by month and category
        return expenses.stream()
                .filter(e -> e.getCategory() != null)
                .collect(Collectors.groupingBy(
                        e -> e.getExpenseDate().getMonth().toString(),
                        Collectors.groupingBy(
                                Expense::getCategory,
                                Collectors.reducing(BigDecimal.ZERO, Expense::getAmount, BigDecimal::add)
                        )
                ));
    }

    private List<Map<String, Object>> getTopSpendingDepartments(Map<String, BigDecimal> departmentSpending, int limit) {
        return departmentSpending.entrySet().stream()
                .sorted(Map.Entry.<String, BigDecimal>comparingByValue().reversed())
                .limit(limit)
                .map(entry -> {
                    Map<String, Object> dept = new HashMap<>();
                    dept.put("department", entry.getKey());
                    dept.put("amount", entry.getValue());
                    return dept;
                })
                .collect(Collectors.toList());
    }

    // Report CRUD operations
    public Report saveReport(Report report) {
        return reportRepository.save(report);
    }

    public List<Report> getAllReports() {
        return reportRepository.findAll();
    }

    public Optional<Report> getReportById(Long id) {
        return reportRepository.findById(id);
    }

    public void deleteReport(Long id) {
        reportRepository.deleteById(id);
    }
}