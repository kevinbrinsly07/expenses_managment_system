package com.example.expenses.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

@Entity
@Table(name = "reports")
public class Report {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String name;

    private String description;

    @Enumerated(EnumType.STRING)
    private ReportType type;

    @Enumerated(EnumType.STRING)
    private ReportFormat format;

    private LocalDate startDate;

    private LocalDate endDate;

    private String filters; // JSON string of filters

    private String department;

    @ManyToOne
    @JoinColumn(name = "created_by")
    @JsonIgnore
    private User createdBy;

    private boolean scheduled = false;

    private String scheduleFrequency; // DAILY, WEEKLY, MONTHLY

    private LocalDateTime lastGenerated;

    private String filePath; // Path to generated report file

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    // Constructors, getters, setters

    public Report() {}

    public Report(String name, ReportType type, ReportFormat format, LocalDate startDate,
                  LocalDate endDate, User createdBy) {
        this.name = name;
        this.type = type;
        this.format = format;
        this.startDate = startDate;
        this.endDate = endDate;
        this.createdBy = createdBy;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    // Getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public ReportType getType() { return type; }
    public void setType(ReportType type) { this.type = type; }

    public ReportFormat getFormat() { return format; }
    public void setFormat(ReportFormat format) { this.format = format; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public String getFilters() { return filters; }
    public void setFilters(String filters) { this.filters = filters; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public User getCreatedBy() { return createdBy; }
    public void setCreatedBy(User createdBy) { this.createdBy = createdBy; }

    public boolean isScheduled() { return scheduled; }
    public void setScheduled(boolean scheduled) { this.scheduled = scheduled; }

    public String getScheduleFrequency() { return scheduleFrequency; }
    public void setScheduleFrequency(String scheduleFrequency) { this.scheduleFrequency = scheduleFrequency; }

    public LocalDateTime getLastGenerated() { return lastGenerated; }
    public void setLastGenerated(LocalDateTime lastGenerated) { this.lastGenerated = lastGenerated; }

    public String getFilePath() { return filePath; }
    public void setFilePath(String filePath) { this.filePath = filePath; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public enum ReportType {
        EXPENSE_SUMMARY, BUDGET_UTILIZATION, CATEGORY_ANALYSIS,
        DEPARTMENT_SPENDING, USER_SPENDING, TREND_ANALYSIS
    }

    public enum ReportFormat {
        PDF, CSV, EXCEL
    }
}