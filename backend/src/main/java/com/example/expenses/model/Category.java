package com.example.expenses.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;

@Entity
@Table(name = "categories")
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(unique = true)
    private String name;

    private String description;

    private String icon; // Icon name or URL

    private String color; // Hex color code

    @Enumerated(EnumType.STRING)
    private CategoryType type;

    private boolean active = true;

    private boolean requiresReceipt = true;

    private Double taxRate; // Optional tax rate for this category

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    // Constructors, getters, setters

    public Category() {}

    public Category(String name, String description, CategoryType type) {
        this.name = name;
        this.description = description;
        this.type = type;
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

    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }

    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }

    public CategoryType getType() { return type; }
    public void setType(CategoryType type) { this.type = type; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public boolean isRequiresReceipt() { return requiresReceipt; }
    public void setRequiresReceipt(boolean requiresReceipt) { this.requiresReceipt = requiresReceipt; }

    public Double getTaxRate() { return taxRate; }
    public void setTaxRate(Double taxRate) { this.taxRate = taxRate; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public enum CategoryType {
        TRAVEL, MEALS, OFFICE_SUPPLIES, SOFTWARE, HARDWARE, TRAINING,
        MARKETING, ENTERTAINMENT, MISCELLANEOUS, ACCOMMODATION, TRANSPORTATION
    }
}