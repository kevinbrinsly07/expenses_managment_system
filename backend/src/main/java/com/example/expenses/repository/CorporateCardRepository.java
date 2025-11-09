package com.example.expenses.repository;

import com.example.expenses.model.CorporateCard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CorporateCardRepository extends JpaRepository<CorporateCard, Long> {

    List<CorporateCard> findByUserId(Long userId);

    List<CorporateCard> findByActive(boolean active);
}