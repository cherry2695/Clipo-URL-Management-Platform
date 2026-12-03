package com.urlshortener.entity;

import jakarta.persistence.*;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "qr_codes")
public class QrCode extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "url_id", nullable = false)
    private Url url;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "foreground_color", nullable = false, length = 16)
    @Builder.Default
    private String foregroundColor = "#172033";

    @Column(name = "background_color", nullable = false, length = 16)
    @Builder.Default
    private String backgroundColor = "#FFFFFF";

    @Column(nullable = false)
    @Builder.Default
    private int size = 300;

    @Column(nullable = false, length = 10)
    @Builder.Default
    private String format = "PNG";

    @Lob
    @Column(name = "image_data", nullable = false, columnDefinition = "LONGBLOB")
    private byte[] imageData;
}
