package com.urlshortener.service;

import com.urlshortener.dto.request.CreateLinkRequest;
import com.urlshortener.dto.response.LinkResponse;
import com.urlshortener.entity.LinkStatus;
import com.urlshortener.entity.Url;
import com.urlshortener.entity.User;
import com.urlshortener.exception.ConflictException;
import com.urlshortener.exception.ResourceNotFoundException;
import com.urlshortener.mapper.EntityMapper;
import com.urlshortener.repository.CampaignRepository;
import com.urlshortener.repository.TagRepository;
import com.urlshortener.repository.UrlRepository;
import com.urlshortener.util.Base62Generator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class LinkServiceTest {

    @Mock private UrlRepository urlRepository;
    @Mock private CampaignRepository campaignRepository;
    @Mock private TagRepository tagRepository;
    @Mock private AuthService authService;
    @Mock private Base62Generator base62Generator;
    @Mock private CacheService cacheService;
    @Mock private EntityMapper mapper;

    @InjectMocks
    private LinkService linkService;

    private User owner;

    @BeforeEach
    void setUp() {
        owner = User.builder().id(10L).name("Owner").email("owner@example.com").passwordHash("hash").build();
    }

    @Test
    void createLinkHandlesShortCodeCollisionAndSaves() {
        CreateLinkRequest req = new CreateLinkRequest();
        req.setOriginalUrl("https://example.com/product/launch");
        req.setTitle("Product Launch");

        when(authService.findUserOrThrow(10L)).thenReturn(owner);
        when(base62Generator.generateCode(7)).thenReturn("dup1234", "uniq567");
        when(urlRepository.existsByShortCode("dup1234")).thenReturn(true);
        when(urlRepository.existsByShortCode("uniq567")).thenReturn(false);

        Url saved = Url.builder().id(100L).user(owner).shortCode("uniq567").originalUrl(req.getOriginalUrl()).status(LinkStatus.ACTIVE).build();
        when(urlRepository.save(any(Url.class))).thenReturn(saved);
        when(mapper.toLinkResponse(saved)).thenReturn(LinkResponse.builder().id(100L).shortCode("uniq567").build());

        LinkResponse resp = linkService.createLink(10L, req);

        assertThat(resp.getShortCode()).isEqualTo("uniq567");
        verify(cacheService).putLink(any());
    }

    @Test
    void createLinkRejectsDuplicateCustomAlias() {
        CreateLinkRequest req = new CreateLinkRequest();
        req.setOriginalUrl("https://example.com");
        req.setCustomAlias("spring-sale");

        when(authService.findUserOrThrow(10L)).thenReturn(owner);
        when(urlRepository.existsByShortCode("spring-sale")).thenReturn(true);

        assertThatThrownBy(() -> linkService.createLink(10L, req))
                .isInstanceOf(ConflictException.class);
        verify(urlRepository, never()).save(any());
    }

    @Test
    void findOwnedLinkEnforcesOwnership() {
        when(urlRepository.findByIdAndUserId(99L, 10L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> linkService.getLinkById(10L, 99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
