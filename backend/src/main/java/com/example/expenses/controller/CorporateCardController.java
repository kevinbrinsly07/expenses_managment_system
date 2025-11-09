package com.example.expenses.controller;

import com.example.expenses.model.CorporateCard;
import com.example.expenses.service.CorporateCardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/cards")
@CrossOrigin(origins = "*")
public class CorporateCardController {

    @Autowired
    private CorporateCardService cardService;

    @PostMapping("/issue")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CorporateCard> issueCard(@RequestBody IssueCardRequest request) {
        CorporateCard card = cardService.issueCard(request.getUserId(),
                CorporateCard.CardType.valueOf(request.getType().toUpperCase()),
                request.getLimit());
        return ResponseEntity.ok(card);
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('EMPLOYEE') or hasRole('MANAGER') or hasRole('ADMIN')")
    public ResponseEntity<List<CorporateCard>> getCardsByUser(@PathVariable Long userId) {
        List<CorporateCard> cards = cardService.getCardsByUser(userId);
        return ResponseEntity.ok(cards);
    }

    public static class IssueCardRequest {
        private Long userId;
        private String type;
        private BigDecimal limit;

        // getters and setters
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public BigDecimal getLimit() { return limit; }
        public void setLimit(BigDecimal limit) { this.limit = limit; }
    }
}