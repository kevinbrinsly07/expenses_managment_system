package com.example.expenses.repository;

import com.example.expenses.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Long> {

    List<Category> findByActiveTrue();

    List<Category> findByType(Category.CategoryType type);

    Optional<Category> findByNameAndActiveTrue(String name);

    List<Category> findByRequiresReceiptTrue();
}