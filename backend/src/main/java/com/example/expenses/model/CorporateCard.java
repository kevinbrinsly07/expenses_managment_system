package com.example.expenses.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "corporate_cards")
public class CorporateCard {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String cardNumber;

    @Enumerated(EnumType.STRING)
    private CardType type;

    @NotNull
    private BigDecimal spendingLimit;

    private BigDecimal currentSpent = BigDecimal.ZERO;

    @ManyToOne
    @JoinColumn(name = "user_id")
    @JsonIgnore
    private User user;

    private boolean active = true;

    private LocalDateTime issuedAt;

    private LocalDateTime expiresAt;

    // Constructors, getters, setters

    public CorporateCard() {}

    public CorporateCard(String cardNumber, CardType type, BigDecimal spendingLimit, User user) {
        this.cardNumber = cardNumber;
        this.type = type;
        this.spendingLimit = spendingLimit;
        this.user = user;
        this.issuedAt = LocalDateTime.now();
        this.expiresAt = LocalDateTime.now().plusYears(3);
    }

    // Getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCardNumber() { return cardNumber; }
    public void setCardNumber(String cardNumber) { this.cardNumber = cardNumber; }

    public CardType getType() { return type; }
    public void setType(CardType type) { this.type = type; }

    public BigDecimal getSpendingLimit() { return spendingLimit; }
    public void setSpendingLimit(BigDecimal spendingLimit) { this.spendingLimit = spendingLimit; }

    public BigDecimal getCurrentSpent() { return currentSpent; }
    public void setCurrentSpent(BigDecimal currentSpent) { this.currentSpent = currentSpent; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public LocalDateTime getIssuedAt() { return issuedAt; }
    public void setIssuedAt(LocalDateTime issuedAt) { this.issuedAt = issuedAt; }

    public LocalDateTime getExpiresAt() { return expiresAt; }
    public void setExpiresAt(LocalDateTime expiresAt) { this.expiresAt = expiresAt; }

    public enum CardType {
        PHYSICAL, VIRTUAL
    }
}