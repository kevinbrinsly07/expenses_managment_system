package com.example.expenses.service;

import com.example.expenses.model.Receipt;
import com.example.expenses.model.User;
import com.example.expenses.repository.ReceiptRepository;
import com.example.expenses.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Service
public class ReceiptService {

    @Autowired
    private ReceiptRepository receiptRepository;

    @Autowired
    private UserRepository userRepository;

    private static final String UPLOAD_DIR = "uploads/receipts/";

    public Receipt uploadReceipt(MultipartFile file, Long userId, BigDecimal amount) throws IOException {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Create upload directory if it doesn't exist
        Path uploadPath = Paths.get(UPLOAD_DIR);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }

        // Generate unique filename
        String originalFilename = file.getOriginalFilename();
        String fileExtension = originalFilename != null && originalFilename.contains(".")
            ? originalFilename.substring(originalFilename.lastIndexOf("."))
            : "";
        String uniqueFilename = UUID.randomUUID().toString() + fileExtension;
        Path filePath = uploadPath.resolve(uniqueFilename);

        // Save file to filesystem
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        Receipt receipt = new Receipt(originalFilename, filePath.toString(), file.getContentType(), amount, user);

        // Mock OCR extraction
        receipt.setExtractedText("Extracted text from OCR: Amount $" + amount);
        // Mock AI categorization
        receipt.setCategory("Office Supplies");

        return receiptRepository.save(receipt);
    }

    public List<Receipt> getReceiptsByUser(Long userId) {
        return receiptRepository.findByUploadedById(userId);
    }
}