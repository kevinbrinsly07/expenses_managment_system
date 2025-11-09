package com.example.expenses.service;

import com.example.expenses.model.Invoice;
import com.example.expenses.repository.InvoiceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class InvoiceService {

    @Autowired
    private InvoiceRepository invoiceRepository;

    public Invoice createInvoice(String invoiceNumber, String vendorName, java.math.BigDecimal amount,
                                 LocalDateTime invoiceDate, LocalDateTime dueDate) {
        Invoice invoice = new Invoice(invoiceNumber, vendorName, amount, invoiceDate, dueDate);
        // Mock AI extraction
        invoice.setExtractedData("{\"vendor\":\"" + vendorName + "\", \"amount\":" + amount + "}");
        return invoiceRepository.save(invoice);
    }

    public List<Invoice> getAllInvoices() {
        return invoiceRepository.findAll();
    }

    public Invoice approveInvoice(Long invoiceId, Long approverId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));

        invoice.setStatus(Invoice.Status.APPROVED);
        invoice.setApprovedAt(LocalDateTime.now());
        // Set approver if needed
        return invoiceRepository.save(invoice);
    }
}