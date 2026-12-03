package com.urlshortener.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "click_events")
public class ClickEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "url_id", nullable = false)
    private Url url;

    @Column(name = "clicked_at", nullable = false)
    private Instant clickedAt;

    @Column(name = "visitor_hash", nullable = false, length = 64)
    private String visitorHash;

    @Column(name = "device_type", nullable = false, length = 32)
    private String deviceType;

    @Column(nullable = false, length = 64)
    private String browser;

    @Column(nullable = false, length = 64)
    private String os;

    @Column(nullable = false, length = 64)
    private String country;

    @Column(nullable = false, length = 255)
    private String referrer;
}
