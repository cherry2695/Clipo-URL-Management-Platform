package com.urlshortener.repository;

import com.urlshortener.entity.QrCode;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface QrCodeRepository extends JpaRepository<QrCode, Long> {
    List<QrCode> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<QrCode> findByIdAndUserId(Long id, Long userId);
}
