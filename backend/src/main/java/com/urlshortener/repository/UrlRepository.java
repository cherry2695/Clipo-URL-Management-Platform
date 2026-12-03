package com.urlshortener.repository;

import com.urlshortener.entity.LinkStatus;
import com.urlshortener.entity.Url;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface UrlRepository extends JpaRepository<Url, Long>, JpaSpecificationExecutor<Url> {

    Optional<Url> findByShortCode(String shortCode);

    boolean existsByShortCode(String shortCode);

    Optional<Url> findByIdAndUserId(Long id, Long userId);

    long countByUserId(Long userId);

    long countByUserIdAndStatus(Long userId, LinkStatus status);

    @Query("SELECT COALESCE(SUM(u.clickCount), 0) FROM Url u WHERE u.user.id = :userId")
    long sumClicksByUserId(@Param("userId") Long userId);

    @Query("SELECT u FROM Url u WHERE u.user.id = :userId ORDER BY u.clickCount DESC, u.createdAt DESC")
    List<Url> findTopLinksByUserId(@Param("userId") Long userId, Pageable pageable);

    @Query("SELECT u FROM Url u WHERE u.user.id = :userId ORDER BY u.createdAt DESC")
    List<Url> findRecentLinksByUserId(@Param("userId") Long userId, Pageable pageable);

    @Query("SELECT u FROM Url u WHERE u.user.id = :userId AND u.expiresAt IS NOT NULL AND u.expiresAt BETWEEN :now AND :soon")
    List<Url> findExpiringSoon(@Param("userId") Long userId, @Param("now") Instant now, @Param("soon") Instant soon);

    List<Url> findByCampaignIdAndUserId(Long campaignId, Long userId);

    @Modifying
    @Query("UPDATE Url u SET u.clickCount = u.clickCount + 1, u.lastClickedAt = :clickedAt WHERE u.id = :urlId")
    void incrementClickStats(@Param("urlId") Long urlId, @Param("clickedAt") Instant clickedAt);

    Page<Url> findByUserId(Long userId, Pageable pageable);
}
