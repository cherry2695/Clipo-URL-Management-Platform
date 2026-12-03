package com.urlshortener.service;

import com.urlshortener.dto.request.TagRequest;
import com.urlshortener.dto.response.TagResponse;
import com.urlshortener.entity.Tag;
import com.urlshortener.entity.Url;
import com.urlshortener.entity.User;
import com.urlshortener.exception.ConflictException;
import com.urlshortener.exception.ResourceNotFoundException;
import com.urlshortener.mapper.EntityMapper;
import com.urlshortener.repository.TagRepository;
import com.urlshortener.repository.UrlRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TagService {

    private final TagRepository tagRepository;
    private final UrlRepository urlRepository;
    private final AuthService authService;
    private final EntityMapper mapper;

    @Transactional
    public TagResponse createTag(Long userId, TagRequest request) {
        String name = request.getName().trim();
        if (tagRepository.existsByUserIdAndNameIgnoreCase(userId, name)) {
            throw new ConflictException("A tag with this name already exists");
        }
        User user = authService.findUserOrThrow(userId);
        Tag tag = Tag.builder()
                .user(user)
                .name(name)
                .color(request.getColor() != null ? request.getColor().trim() : "#635BFF")
                .build();
        return mapper.toTagResponse(tagRepository.save(tag));
    }

    @Transactional(readOnly = true)
    public List<TagResponse> getUserTags(Long userId) {
        return tagRepository.findByUserIdOrderByNameAsc(userId).stream()
                .map(mapper::toTagResponse)
                .toList();
    }

    @Transactional
    public TagResponse updateTag(Long userId, Long tagId, TagRequest request) {
        Tag tag = findOwnedTag(userId, tagId);
        String name = request.getName().trim();
        if (tagRepository.existsByUserIdAndNameIgnoreCaseAndIdNot(userId, name, tagId)) {
            throw new ConflictException("Another tag with this name already exists");
        }
        tag.setName(name);
        if (request.getColor() != null && !request.getColor().isBlank()) {
            tag.setColor(request.getColor().trim());
        }
        return mapper.toTagResponse(tagRepository.save(tag));
    }

    @Transactional
    public void deleteTag(Long userId, Long tagId) {
        Tag tag = findOwnedTag(userId, tagId);
        for (Url url : tag.getUrls()) {
            url.getTags().remove(tag);
        }
        urlRepository.saveAll(tag.getUrls());
        tagRepository.delete(tag);
    }

    public Tag findOwnedTag(Long userId, Long tagId) {
        return tagRepository.findByIdAndUserId(tagId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Tag not found"));
    }
}
