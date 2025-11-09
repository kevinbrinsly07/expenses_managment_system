package com.example.expenses.repository;

import com.example.expenses.model.Budget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, Long> {

    List<Budget> findByDepartmentAndActiveTrue(String department);

    List<Budget> findByCreatedByIdAndActiveTrue(Long userId);

    List<Budget> findByActiveTrue();

    @Query("SELECT b FROM Budget b WHERE b.department = :department AND b.active = true " +
           "AND ((b.startDate <= :date AND b.endDate >= :date) OR b.period != 'CUSTOM')")
    List<Budget> findActiveBudgetsForDepartmentAndDate(@Param("department") String department,
                                                       @Param("date") LocalDate date);

    @Query("SELECT b FROM Budget b WHERE b.createdBy.id = :userId AND b.active = true " +
           "AND ((b.startDate <= :date AND b.endDate >= :date) OR b.period != 'CUSTOM')")
    List<Budget> findActiveBudgetsForUserAndDate(@Param("userId") Long userId,
                                                 @Param("date") LocalDate date);

    @Query("SELECT SUM(b.spentAmount) FROM Budget b WHERE b.department = :department AND b.active = true")
    java.math.BigDecimal getTotalSpentByDepartment(@Param("department") String department);

    @Query("SELECT SUM(b.totalAmount) FROM Budget b WHERE b.department = :department AND b.active = true")
    java.math.BigDecimal getTotalBudgetByDepartment(@Param("department") String department);
}