package com.example.expenses.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

@Entity
@Table(name = "approval_workflows")
public class ApprovalWorkflow {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    private BigDecimal minAmount;

    @NotNull
    private BigDecimal maxAmount;

    @Enumerated(EnumType.STRING)
    private ApproverRole approverRole;

    private String department;

    // Constructors, getters, setters

    public ApprovalWorkflow() {}

    public ApprovalWorkflow(BigDecimal minAmount, BigDecimal maxAmount, ApproverRole approverRole, String department) {
        this.minAmount = minAmount;
        this.maxAmount = maxAmount;
        this.approverRole = approverRole;
        this.department = department;
    }

    // Getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public BigDecimal getMinAmount() { return minAmount; }
    public void setMinAmount(BigDecimal minAmount) { this.minAmount = minAmount; }

    public BigDecimal getMaxAmount() { return maxAmount; }
    public void setMaxAmount(BigDecimal maxAmount) { this.maxAmount = maxAmount; }

    public ApproverRole getApproverRole() { return approverRole; }
    public void setApproverRole(ApproverRole approverRole) { this.approverRole = approverRole; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public enum ApproverRole {
        MANAGER, FINANCE, ADMIN
    }
}