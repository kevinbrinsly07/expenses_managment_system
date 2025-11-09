package com.example.expenses.repository;

import com.example.expenses.model.Report;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReportRepository extends JpaRepository<Report, Long> {

    List<Report> findByCreatedById(Long userId);

    List<Report> findByScheduledTrue();

    List<Report> findByDepartment(String department);
}