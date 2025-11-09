package com.example.expenses.service;

import com.example.expenses.model.CorporateCard;
import com.example.expenses.model.User;
import com.example.expenses.repository.CorporateCardRepository;
import com.example.expenses.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class CorporateCardService {

    @Autowired
    private CorporateCardRepository cardRepository;

    @Autowired
    private UserRepository userRepository;

    public CorporateCard issueCard(Long userId, CorporateCard.CardType type, BigDecimal limit) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String cardNumber = generateCardNumber();
        CorporateCard card = new CorporateCard(cardNumber, type, limit, user);
        return cardRepository.save(card);
    }

    public List<CorporateCard> getCardsByUser(Long userId) {
        return cardRepository.findByUserId(userId);
    }

    public CorporateCard updateSpending(Long cardId, BigDecimal amount) {
        CorporateCard card = cardRepository.findById(cardId)
                .orElseThrow(() -> new RuntimeException("Card not found"));

        card.setCurrentSpent(card.getCurrentSpent().add(amount));
        return cardRepository.save(card);
    }

    private String generateCardNumber() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 16);
    }
}