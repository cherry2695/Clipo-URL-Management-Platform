package com.urlshortener.service;

import com.urlshortener.dto.request.CampaignRequest;
import com.urlshortener.dto.response.CampaignResponse;
import com.urlshortener.entity.Campaign;
import com.urlshortener.entity.Url;
import com.urlshortener.entity.User;
import com.urlshortener.exception.ConflictException;
import com.urlshortener.exception.ResourceNotFoundException;
import com.urlshortener.mapper.EntityMapper;
import com.urlshortener.repository.CampaignRepository;
import com.urlshortener.repository.UrlRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CampaignService {

    private final CampaignRepository campaignRepository;
    private final UrlRepository urlRepository;
    private final AuthService authService;
    private final EntityMapper mapper;

    @Transactional
    public CampaignResponse createCampaign(Long userId, CampaignRequest request) {
        String name = request.getName().trim();
        if (campaignRepository.existsByUserIdAndNameIgnoreCase(userId, name)) {
            throw new ConflictException("A campaign with this name already exists");
        }
        User user = authService.findUserOrThrow(userId);
        Campaign campaign = Campaign.builder()
                .user(user)
                .name(name)
                .description(request.getDescription() != null ? request.getDescription().trim() : null)
                .build();
        Campaign saved = campaignRepository.save(campaign);
        return mapper.toCampaignResponse(saved, false);
    }

    @Transactional(readOnly = true)
    public List<CampaignResponse> getUserCampaigns(Long userId) {
        return campaignRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(c -> mapper.toCampaignResponse(c, false))
                .toList();
    }

    @Transactional(readOnly = true)
    public CampaignResponse getCampaignById(Long userId, Long campaignId) {
        Campaign campaign = findOwnedCampaign(userId, campaignId);
        return mapper.toCampaignResponse(campaign, true);
    }

    @Transactional
    public CampaignResponse updateCampaign(Long userId, Long campaignId, CampaignRequest request) {
        Campaign campaign = findOwnedCampaign(userId, campaignId);
        String name = request.getName().trim();
        if (campaignRepository.existsByUserIdAndNameIgnoreCaseAndIdNot(userId, name, campaignId)) {
            throw new ConflictException("Another campaign with this name already exists");
        }
        campaign.setName(name);
        campaign.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        return mapper.toCampaignResponse(campaignRepository.save(campaign), true);
    }

    @Transactional
    public void deleteCampaign(Long userId, Long campaignId) {
        Campaign campaign = findOwnedCampaign(userId, campaignId);
        List<Url> assignedLinks = urlRepository.findByCampaignIdAndUserId(campaignId, userId);
        for (Url url : assignedLinks) {
            url.setCampaign(null);
        }
        urlRepository.saveAll(assignedLinks);
        campaignRepository.delete(campaign);
    }

    public Campaign findOwnedCampaign(Long userId, Long campaignId) {
        return campaignRepository.findByIdAndUserId(campaignId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign not found"));
    }
}
