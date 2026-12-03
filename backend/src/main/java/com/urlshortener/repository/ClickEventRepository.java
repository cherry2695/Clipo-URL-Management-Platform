package com.urlshortener.repository;

import com.urlshortener.entity.ClickEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface ClickEventRepository extends JpaRepository<ClickEvent, Long> {

    @Query("SELECT COUNT(c) FROM ClickEvent c WHERE c.url.user.id = :userId AND c.clickedAt >= :since")
    long countUserClicksSince(@Param("userId") Long userId, @Param("since") Instant since);

    @Query("SELECT c FROM ClickEvent c WHERE c.url.user.id = :userId AND c.clickedAt BETWEEN :start AND :end ORDER BY c.clickedAt ASC")
    List<ClickEvent> findUserClicksBetween(
            @Param("userId") Long userId,
            @Param("start") Instant start,
            @Param("end") Instant end
    );

    @Query("SELECT c FROM ClickEvent c WHERE c.url.id = :urlId AND c.clickedAt BETWEEN :start AND :end ORDER BY c.clickedAt ASC")
    List<ClickEvent> findUrlClicksBetween(
            @Param("urlId") Long urlId,
            @Param("start") Instant start,
            @Param("end") Instant end
    );

    @Query("SELECT COUNT(c) FROM ClickEvent c WHERE c.url.id = :urlId AND c.clickedAt >= :since")
    long countUrlClicksSince(@Param("urlId") Long urlId, @Param("since") Instant since);

    @Query("SELECT COUNT(DISTINCT c.visitorHash) FROM ClickEvent c WHERE c.url.id = :urlId")
    long countDistinctVisitorsByUrlId(@Param("urlId") Long urlId);
}
