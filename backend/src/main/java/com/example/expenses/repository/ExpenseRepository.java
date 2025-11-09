package com.example.expenses.repository;

import com.example.expenses.model.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    List<Expense> findBySubmittedById(Long userId);

    List<Expense> findByStatus(Expense.Status status);

    @Query("SELECT e FROM Expense e WHERE e.submittedBy.department = :department " +
           "AND DATE(e.expenseDate) BETWEEN :startDate AND :endDate")
    List<Expense> findBySubmittedByDepartmentAndExpenseDateBetween(@Param("department") String department,
                                                                  @Param("startDate") LocalDate startDate,
                                                                  @Param("endDate") LocalDate endDate);

    @Query("SELECT e FROM Expense e WHERE e.submittedBy.id = :userId " +
           "AND DATE(e.expenseDate) BETWEEN :startDate AND :endDate")
    List<Expense> findBySubmittedByIdAndExpenseDateBetween(@Param("userId") Long userId,
                                                          @Param("startDate") LocalDate startDate,
                                                          @Param("endDate") LocalDate endDate);
}