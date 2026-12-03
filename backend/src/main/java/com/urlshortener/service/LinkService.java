package com.urlshortener.service;

import com.urlshortener.dto.request.CreateLinkRequest;
import com.urlshortener.dto.request.UpdateLinkRequest;
import com.urlshortener.dto.response.LinkResponse;
import com.urlshortener.dto.response.PagedResponse;
import com.urlshortener.entity.*;
import com.urlshortener.exception.BadRequestException;
import com.urlshortener.exception.ConflictException;
import com.urlshortener.exception.ResourceNotFoundException;
import com.urlshortener.mapper.EntityMapper;
import com.urlshortener.repository.CampaignRepository;
import com.urlshortener.repository.TagRepository;
import com.urlshortener.repository.UrlRepository;
import com.urlshortener.util.Base62Generator;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
public class LinkService {

    private static final int MAX_GENERATION_ATTEMPTS = 10;

    private final UrlRepository urlRepository;
    private final CampaignRepository campaignRepository;
    private final TagRepository tagRepository;
    private final AuthService authService;
    private final Base62Generator base62Generator;
    private final CacheService cacheService;
    private final EntityMapper mapper;

    @Transactional
    public LinkResponse createLink(Long userId, CreateLinkRequest request) {
        User user = authService.findUserOrThrow(userId);

        if (request.getExpiresAt() != null && request.getExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("Expiration date must be in the future");
        }

        boolean isCustomAlias = request.getCustomAlias() != null && !request.getCustomAlias().isBlank();
        String shortCode;
        if (isCustomAlias) {
            shortCode = request.getCustomAlias().trim();
            if (urlRepository.existsByShortCode(shortCode)) {
                throw new ConflictException("Custom alias '" + shortCode + "' is already in use");
            }
        } else {
            shortCode = generateUniqueShortCode();
        }

        Campaign campaign = resolveCampaign(userId, request.getCampaignId());
        Set<Tag> tags = resolveTags(userId, request.getTagIds());

        String cleanUrl = request.getOriginalUrl().trim();
        String title = (request.getTitle() != null && !request.getTitle().isBlank())
                ? request.getTitle().trim()
                : deriveDefaultTitle(cleanUrl);

        Url url = Url.builder()
                .user(user)
                .campaign(campaign)
                .shortCode(shortCode)
                .originalUrl(cleanUrl)
                .title(title)
                .customAlias(isCustomAlias)
                .status(LinkStatus.ACTIVE)
                .expiresAt(request.getExpiresAt())
                .tags(tags)
                .build();

        Url saved = urlRepository.save(url);
        cacheService.putLink(new CacheService.CachedLink(
                saved.getId(), saved.getShortCode(), saved.getOriginalUrl(), saved.getStatus(), saved.getExpiresAt()
        ));
        return mapper.toLinkResponse(saved);
    }

    @Transactional(readOnly = true)
    public PagedResponse<LinkResponse> getLinks(
            Long userId,
            String search,
            String status,
            Long campaignId,
            Long tagId,
            int page,
            int size,
            String sortBy,
            String sortDir
    ) {
        Sort sort = buildSort(sortBy, sortDir);
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 100), sort);

        Specification<Url> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.equal(root.get("user").get("id"), userId));

            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(cb.coalesce(root.get("title"), "")), pattern),
                        cb.like(cb.lower(root.get("originalUrl")), pattern),
                        cb.like(cb.lower(root.get("shortCode")), pattern)
                ));
            }

            if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
                if ("EXPIRED".equalsIgnoreCase(status)) {
                    predicates.add(cb.isNotNull(root.get("expiresAt")));
                    predicates.add(cb.lessThan(root.get("expiresAt"), Instant.now()));
                } else {
                    try {
                        LinkStatus parsed = LinkStatus.valueOf(status.trim().toUpperCase(Locale.ROOT));
                        predicates.add(cb.equal(root.get("status"), parsed));
                    } catch (IllegalArgumentException ignored) {
                        // Ignore unrecognized status value
                    }
                }
            }

            if (campaignId != null) {
                predicates.add(cb.equal(root.get("campaign").get("id"), campaignId));
            }

            if (tagId != null) {
                query.distinct(true);
                Join<Url, Tag> tagJoin = root.join("tags", JoinType.INNER);
                predicates.add(cb.equal(tagJoin.get("id"), tagId));
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Url> resultPage = urlRepository.findAll(spec, pageable);
        List<LinkResponse> content = resultPage.getContent().stream()
                .map(mapper::toLinkResponse)
                .toList();

        return PagedResponse.<LinkResponse>builder()
                .content(content)
                .page(resultPage.getNumber())
                .size(resultPage.getSize())
                .totalElements(resultPage.getTotalElements())
                .totalPages(resultPage.getTotalPages())
                .first(resultPage.isFirst())
                .last(resultPage.isLast())
                .build();
    }

    @Transactional(readOnly = true)
    public LinkResponse getLinkById(Long userId, Long linkId) {
        Url url = findOwnedLink(userId, linkId);
        return mapper.toLinkResponse(url);
    }

    @Transactional
    public LinkResponse updateLink(Long userId, Long linkId, UpdateLinkRequest request) {
        Url url = findOwnedLink(userId, linkId);
        String oldShortCode = url.getShortCode();

        if (request.getExpiresAt() != null && request.getExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("Expiration date must be in the future");
        }

        if (request.getCustomAlias() != null && !request.getCustomAlias().isBlank()) {
            String newCode = request.getCustomAlias().trim();
            if (!newCode.equals(oldShortCode)) {
                if (urlRepository.existsByShortCode(newCode)) {
                    throw new ConflictException("Custom alias '" + newCode + "' is already in use");
                }
                url.setShortCode(newCode);
                url.setCustomAlias(true);
            }
        }

        url.setOriginalUrl(request.getOriginalUrl().trim());
        url.setTitle(request.getTitle() != null && !request.getTitle().isBlank()
                ? request.getTitle().trim()
                : deriveDefaultTitle(url.getOriginalUrl()));
        url.setExpiresAt(request.getExpiresAt());
        url.setCampaign(resolveCampaign(userId, request.getCampaignId()));

        if (request.getTagIds() != null) {
            url.setTags(resolveTags(userId, request.getTagIds()));
        }

        Url saved = urlRepository.save(url);
        cacheService.evictLink(oldShortCode);
        cacheService.putLink(new CacheService.CachedLink(
                saved.getId(), saved.getShortCode(), saved.getOriginalUrl(), saved.getStatus(), saved.getExpiresAt()
        ));
        return mapper.toLinkResponse(saved);
    }

    @Transactional
    public LinkResponse updateLinkStatus(Long userId, Long linkId, LinkStatus status) {
        Url url = findOwnedLink(userId, linkId);
        url.setStatus(status);
        Url saved = urlRepository.save(url);
        cacheService.evictLink(saved.getShortCode());
        if (status == LinkStatus.ACTIVE) {
            cacheService.putLink(new CacheService.CachedLink(
                    saved.getId(), saved.getShortCode(), saved.getOriginalUrl(), saved.getStatus(), saved.getExpiresAt()
            ));
        }
        return mapper.toLinkResponse(saved);
    }

    @Transactional
    public void deleteLink(Long userId, Long linkId) {
        Url url = findOwnedLink(userId, linkId);
        String shortCode = url.getShortCode();
        urlRepository.delete(url);
        cacheService.evictLink(shortCode);
    }

    public Url findOwnedLink(Long userId, Long linkId) {
        return urlRepository.findByIdAndUserId(linkId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Link not found"));
    }

    private String generateUniqueShortCode() {
        int length = 7;
        for (int attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
            String candidate = base62Generator.generateCode(length);
            if (!urlRepository.existsByShortCode(candidate)) {
                return candidate;
            }
            if (attempt == 5) {
                length = 8;
            }
        }
        throw new IllegalStateException("Unable to generate a unique short code after multiple attempts");
    }

    private Campaign resolveCampaign(Long userId, Long campaignId) {
        if (campaignId == null) {
            return null;
        }
        return campaignRepository.findByIdAndUserId(campaignId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Selected campaign not found"));
    }

    private Set<Tag> resolveTags(Long userId, List<Long> tagIds) {
        if (tagIds == null || tagIds.isEmpty()) {
            return new HashSet<>();
        }
        List<Tag> found = tagRepository.findByIdInAndUserId(tagIds, userId);
        if (found.size() != new HashSet<>(tagIds).size()) {
            throw new BadRequestException("One or more selected tags were not found");
        }
        return new HashSet<>(found);
    }

    private Sort buildSort(String sortBy, String sortDir) {
        String field = switch (sortBy != null ? sortBy : "createdAt") {
            case "clickCount" -> "clickCount";
            case "title" -> "title";
            case "lastClickedAt" -> "lastClickedAt";
            default -> "createdAt";
        };
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        return Sort.by(direction, field);
    }

    private String deriveDefaultTitle(String originalUrl) {
        try {
            java.net.URI uri = new java.net.URI(originalUrl);
            String host = uri.getHost();
            return host != null ? host : "Shortened Link";
        } catch (Exception e) {
            return "Shortened Link";
        }
    }
}
