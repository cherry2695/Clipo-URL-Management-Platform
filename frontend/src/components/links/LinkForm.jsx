import { useEffect, useState } from 'react';
import Input from '../common/Input';
import Button from '../common/Button';
import campaignService from '../../services/campaignService';
import tagService from '../../services/tagService';
import { toDatetimeLocalValue } from '../../utils/formatters';

export default function LinkForm({
  initialData = null,
  onSubmit,
  onCancel,
  submitLabel = 'Create Short Link',
  loading = false,
}) {
  const [originalUrl, setOriginalUrl] = useState(initialData?.originalUrl || '');
  const [customAlias, setCustomAlias] = useState(initialData?.customAlias ? initialData.shortCode : '');
  const [title, setTitle] = useState(initialData?.title || '');
  const [expiresAt, setExpiresAt] = useState(toDatetimeLocalValue(initialData?.expiresAt));
  const [campaignId, setCampaignId] = useState(initialData?.campaignId ? String(initialData.campaignId) : '');
  const [selectedTagIds, setSelectedTagIds] = useState(
    initialData?.tags ? initialData.tags.map((t) => t.id) : []
  );
  const [errors, setErrors] = useState({});
  const [campaigns, setCampaigns] = useState([]);
  const [tags, setTags] = useState([]);

  useEffect(() => {
    Promise.all([campaignService.getCampaigns(), tagService.getTags()])
      .then(([campList, tagList]) => {
        setCampaigns(campList || []);
        setTags(tagList || []);
      })
      .catch(() => {
        // Non-blocking optional metadata load
      });
  }, []);

  const toggleTag = (tagId) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedUrl = originalUrl.trim();
    if (!trimmedUrl) {
      nextErrors.originalUrl = 'Destination URL is required';
    } else if (!/^https?:\/\/.+/i.test(trimmedUrl)) {
      nextErrors.originalUrl = 'URL must start with http:// or https://';
    }

    if (customAlias.trim()) {
      if (!/^[a-zA-Z0-9_-]{3,32}$/.test(customAlias.trim())) {
        nextErrors.customAlias = 'Alias must be 3-32 characters (letters, numbers, -, _)';
      }
    }

    if (expiresAt) {
      const expDate = new Date(expiresAt);
      if (expDate <= new Date()) {
        nextErrors.expiresAt = 'Expiration date must be in the future';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      originalUrl: originalUrl.trim(),
      customAlias: customAlias.trim() || null,
      title: title.trim() || null,
      expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
      campaignId: campaignId ? Number(campaignId) : null,
      tagIds: selectedTagIds,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Destination URL *"
        name="originalUrl"
        type="url"
        placeholder="https://example.com/your-long-campaign-landing-page"
        value={originalUrl}
        onChange={(e) => setOriginalUrl(e.target.value)}
        error={errors.originalUrl}
        required
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          label="Link Title (Optional)"
          name="title"
          placeholder="Spring Product Launch"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={errors.title}
        />

        <Input
          label="Custom Alias (Optional)"
          name="customAlias"
          placeholder="spring-launch"
          value={customAlias}
          onChange={(e) => setCustomAlias(e.target.value)}
          error={errors.customAlias}
          hint="Leave blank for an auto-generated Base62 code"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="campaignId" className="block text-sm font-medium text-[#172033] mb-1.5">
            Campaign (Optional)
          </label>
          <select
            id="campaignId"
            value={campaignId}
            onChange={(e) => setCampaignId(e.target.value)}
            className="w-full h-10 px-3 text-sm bg-white border border-[#E5E7EB] rounded-lg text-[#172033] focus-ring"
          >
            <option value="">No campaign</option>
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <Input
          label="Expiration Date (Optional)"
          name="expiresAt"
          type="datetime-local"
          value={expiresAt}
          onChange={(e) => setExpiresAt(e.target.value)}
          error={errors.expiresAt}
        />
      </div>

      {tags.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-[#172033] mb-2">Tags (Optional)</label>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => {
              const selected = selectedTagIds.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleTag(tag.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    selected
                      ? 'bg-[#635BFF] text-white border-[#635BFF]'
                      : 'bg-white text-[#172033] border-[#E5E7EB] hover:bg-slate-50'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: selected ? '#FFFFFF' : tag.color }}
                  />
                  {tag.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="pt-2 flex items-center justify-end gap-2.5">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={loading}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
