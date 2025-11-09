package com.example.expenses.service;

import com.example.expenses.model.Category;
import com.example.expenses.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public List<Category> getActiveCategories() {
        return categoryRepository.findByActiveTrue();
    }

    public List<Category> getCategoriesByType(Category.CategoryType type) {
        return categoryRepository.findByType(type);
    }

    public Optional<Category> getCategoryById(Long id) {
        return categoryRepository.findById(id);
    }

    public Optional<Category> getCategoryByName(String name) {
        return categoryRepository.findByNameAndActiveTrue(name);
    }

    public Category createCategory(Category category) {
        category.setCreatedAt(java.time.LocalDateTime.now());
        category.setUpdatedAt(java.time.LocalDateTime.now());
        return categoryRepository.save(category);
    }

    public Category updateCategory(Long id, Category categoryDetails) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));

        category.setName(categoryDetails.getName());
        category.setDescription(categoryDetails.getDescription());
        category.setIcon(categoryDetails.getIcon());
        category.setColor(categoryDetails.getColor());
        category.setType(categoryDetails.getType());
        category.setActive(categoryDetails.isActive());
        category.setRequiresReceipt(categoryDetails.isRequiresReceipt());
        category.setTaxRate(categoryDetails.getTaxRate());
        category.setUpdatedAt(java.time.LocalDateTime.now());

        return categoryRepository.save(category);
    }

    public void deleteCategory(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category not found"));
        category.setActive(false);
        categoryRepository.save(category);
    }

    public List<Category> getCategoriesRequiringReceipt() {
        return categoryRepository.findByRequiresReceiptTrue();
    }

    public void initializeDefaultCategories() {
        if (categoryRepository.count() == 0) {
            createDefaultCategories();
        }
    }

    private void createDefaultCategories() {
        Category[] defaultCategories = {
            new Category("Travel", "Business travel expenses", Category.CategoryType.TRAVEL),
            new Category("Meals", "Business meals and entertainment", Category.CategoryType.MEALS),
            new Category("Office Supplies", "Office supplies and stationery", Category.CategoryType.OFFICE_SUPPLIES),
            new Category("Software", "Software licenses and subscriptions", Category.CategoryType.SOFTWARE),
            new Category("Hardware", "Computer hardware and equipment", Category.CategoryType.HARDWARE),
            new Category("Training", "Training and development expenses", Category.CategoryType.TRAINING),
            new Category("Marketing", "Marketing and advertising expenses", Category.CategoryType.MARKETING),
            new Category("Entertainment", "Client entertainment expenses", Category.CategoryType.ENTERTAINMENT),
            new Category("Accommodation", "Hotel and accommodation expenses", Category.CategoryType.ACCOMMODATION),
            new Category("Transportation", "Local transportation expenses", Category.CategoryType.TRANSPORTATION),
            new Category("Miscellaneous", "Other miscellaneous expenses", Category.CategoryType.MISCELLANEOUS)
        };

        for (Category category : defaultCategories) {
            categoryRepository.save(category);
        }
    }
}