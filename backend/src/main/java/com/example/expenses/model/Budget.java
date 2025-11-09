package com.example.expenses.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "budgets")
public class Budget {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String name;

    @NotNull
    private BigDecimal totalAmount;

    private BigDecimal spentAmount = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    private Period period;

    private LocalDate startDate;

    private LocalDate endDate;

    private String department;

    @ManyToOne
    @JoinColumn(name = "created_by")
    @JsonIgnore
    private User createdBy;

    @Enumerated(EnumType.STRING)
    private BudgetType type;

    private boolean active = true;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    // Constructors, getters, setters

    public Budget() {}

    public Budget(String name, BigDecimal totalAmount, Period period, LocalDate startDate,
                  LocalDate endDate, String department, User createdBy, BudgetType type) {
        this.name = name;
        this.totalAmount = totalAmount;
        this.period = period;
        this.startDate = startDate;
        this.endDate = endDate;
        this.department = department;
        this.createdBy = createdBy;
        this.type = type;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    // Getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }

    public BigDecimal getSpentAmount() { return spentAmount; }
    public void setSpentAmount(BigDecimal spentAmount) { this.spentAmount = spentAmount; }

    public Period getPeriod() { return period; }
    public void setPeriod(Period period) { this.period = period; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public User getCreatedBy() { return createdBy; }
    public void setCreatedBy(User createdBy) { this.createdBy = createdBy; }

    public BudgetType getType() { return type; }
    public void setType(BudgetType type) { this.type = type; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    // Helper methods
    public BigDecimal getRemainingAmount() {
        return totalAmount.subtract(spentAmount);
    }

    public double getUtilizationPercentage() {
        if (totalAmount.compareTo(BigDecimal.ZERO) == 0) return 0.0;
        return spentAmount.divide(totalAmount, 4, java.math.RoundingMode.HALF_UP).doubleValue() * 100;
    }

    public boolean isOverBudget() {
        return spentAmount.compareTo(totalAmount) > 0;
    }

    public enum Period {
        MONTHLY, QUARTERLY, YEARLY, CUSTOM
    }

    public enum BudgetType {
        DEPARTMENT, USER, CATEGORY, PROJECT
    }
}