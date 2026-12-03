import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BarChart3,
  Copy,
  Edit3,
  ExternalLink,
  Link2,
  Plus,
  Power,
  QrCode,
  Trash2,
} from 'lucide-react';
import SearchBar from '../components/common/SearchBar';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Pagination from '../components/common/Pagination';
import Tooltip from '../components/common/Tooltip';
import EmptyState from '../components/common/EmptyState';
import { TableSkeleton } from '../components/common/LoadingSkeleton';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import CreateLinkModal from '../components/links/CreateLinkModal';
import EditLinkModal from '../components/links/EditLinkModal';
import QrPreviewModal from '../components/qr/QrPreviewModal';
import linkService from '../services/linkService';
import campaignService from '../services/campaignService';
import tagService from '../services/tagService';
import { extractErrorMessage } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { copyToClipboard, formatDate, formatNumber, truncateUrl } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

export default function LinksPage() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(search, 300);
  const [status, setStatus] = useState(searchParams.get('status') || 'ALL');
  const [campaignId, setCampaignId] = useState(searchParams.get('campaignId') || '');
  const [tagId, setTagId] = useState(searchParams.get('tagId') || '');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(0);

  const [pagedData, setPagedData] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [editingLink, setEditingLink] = useState(null);
  const [deletingLink, setDeletingLink] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [qrLink, setQrLink] = useState(null);

  useEffect(() => {
    const paramSearch = searchParams.get('search') || '';
    const paramTag = searchParams.get('tagId') || '';
    const paramCampaign = searchParams.get('campaignId') || '';
    setSearch(paramSearch);
    setTagId(paramTag);
    setCampaignId(paramCampaign);
    setPage(0);
  }, [searchParams]);

  useEffect(() => {
    Promise.all([campaignService.getCampaigns(), tagService.getTags()])
      .then(([c, t]) => {
        setCampaigns(c || []);
        setTags(t || []);
      })
      .catch(() => {});
  }, []);

  const fetchLinks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await linkService.getLinks({
        search: debouncedSearch,
        status,
        campaignId,
        tagId,
        page,
        size: 10,
        sortBy,
        sortDir,
      });
      setPagedData(data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load links'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, campaignId, tagId, page, sortBy, sortDir, toast]);

  useEffect(() => {
    fetchLinks();
  }, [fetchLinks]);

  const handleToggleStatus = async (link) => {
    const nextStatus = link.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
    try {
      await linkService.updateStatus(link.id, nextStatus);
      toast.success(`Link ${nextStatus === 'ACTIVE' ? 'enabled' : 'disabled'}`);
      fetchLinks();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingLink) return;
    setDeleteLoading(true);
    try {
      await linkService.deleteLink(deletingLink.id);
      toast.success('Link deleted');
      setDeletingLink(null);
      fetchLinks();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleCopy = async (shortUrl) => {
    await copyToClipboard(shortUrl);
    toast.success('Short URL copied to clipboard');
  };

  const clearFilters = () => {
    setSearch('');
    setStatus('ALL');
    setCampaignId('');
    setTagId('');
    setSortBy('createdAt');
    setSortDir('desc');
    setPage(0);
    setSearchParams({});
  };

  const links = pagedData?.content || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">Links Management</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Search, filter, edit, and control every shortened URL in your workspace.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="w-4 h-4" />
          Create Link
        </Button>
      </div>

      {/* Filters Toolbar */}
      <div className="card-surface p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <SearchBar
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(0);
          }}
          placeholder="Search title, code, URL..."
          className="lg:col-span-2"
        />

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(0);
          }}
          aria-label="Filter by status"
          className="h-10 px-3 text-sm bg-white border border-[#E5E7EB] rounded-lg text-[#172033] focus-ring"
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="DISABLED">Disabled</option>
          <option value="EXPIRED">Expired</option>
        </select>

        <select
          value={campaignId}
          onChange={(e) => {
            setCampaignId(e.target.value);
            setPage(0);
          }}
          aria-label="Filter by campaign"
          className="h-10 px-3 text-sm bg-white border border-[#E5E7EB] rounded-lg text-[#172033] focus-ring"
        >
          <option value="">All Campaigns</option>
          {campaigns.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={tagId}
          onChange={(e) => {
            setTagId(e.target.value);
            setPage(0);
          }}
          aria-label="Filter by tag"
          className="h-10 px-3 text-sm bg-white border border-[#E5E7EB] rounded-lg text-[#172033] focus-ring"
        >
          <option value="">All Tags</option>
          {tags.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>

        <select
          value={`${sortBy}:${sortDir}`}
          onChange={(e) => {
            const [sb, sd] = e.target.value.split(':');
            setSortBy(sb);
            setSortDir(sd);
            setPage(0);
          }}
          aria-label="Sort links"
          className="h-10 px-3 text-sm bg-white border border-[#E5E7EB] rounded-lg text-[#172033] focus-ring"
        >
          <option value="createdAt:desc">Newest First</option>
          <option value="createdAt:asc">Oldest First</option>
          <option value="clickCount:desc">Most Clicks</option>
          <option value="title:asc">Title (A-Z)</option>
        </select>
      </div>

      {/* Links Table */}
      {loading && !pagedData ? (
        <TableSkeleton rows={6} cols={7} />
      ) : links.length === 0 ? (
        <div className="card-surface">
          <EmptyState
            icon={Link2}
            title="No matching links found"
            description="Try adjusting your search or filter criteria, or create a new short link."
            action={
              <div className="flex items-center gap-2.5">
                {(search || status !== 'ALL' || campaignId || tagId) && (
                  <Button variant="secondary" onClick={clearFilters}>
                    Clear Filters
                  </Button>
                )}
                <Button onClick={() => setCreateOpen(true)}>
                  <Plus className="w-4 h-4" />
                  Create Short Link
                </Button>
              </div>
            }
          />
        </div>
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB]">
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">Link</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">Short URL</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">Organization</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">Clicks</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">Created</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">Status</th>
                  <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {links.map((link) => (
                  <tr key={link.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3.5 max-w-[260px]">
                      <Link
                        to={`/links/${link.id}`}
                        className="text-sm font-semibold text-[#172033] hover:text-[#635BFF] block truncate"
                      >
                        {link.title || `/${link.shortCode}`}
                      </Link>
                      <a
                        href={link.originalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#64748B] hover:text-[#172033] max-w-full"
                      >
                        <span className="truncate">{truncateUrl(link.originalUrl, 42)}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <a
                        href={link.shortUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-[#635BFF] hover:underline"
                      >
                        /{link.shortCode}
                      </a>
                      {link.customAlias && (
                        <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-indigo-50 text-[#635BFF] font-medium">
                          Custom
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1.5 max-w-[200px]">
                        {link.campaignName && (
                          <Badge variant="purple">{link.campaignName}</Badge>
                        )}
                        {link.tags?.map((tag) => (
                          <span
                            key={tag.id}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border border-[#E5E7EB] bg-white text-[#172033]"
                          >
                            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: tag.color }} />
                            {tag.name}
                          </span>
                        ))}
                        {!link.campaignName && (!link.tags || link.tags.length === 0) && (
                          <span className="text-xs text-[#94A3B8]">—</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-sm font-semibold text-[#172033]">
                      {formatNumber(link.clickCount)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#64748B] whitespace-nowrap">
                      {formatDate(link.createdAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      {link.expired ? (
                        <Badge variant="warning">Expired</Badge>
                      ) : link.status === 'ACTIVE' ? (
                        <Badge variant="success">Active</Badge>
                      ) : (
                        <Badge variant="neutral">Disabled</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <Tooltip label="Copy short URL">
                          <button
                            type="button"
                            onClick={() => handleCopy(link.shortUrl)}
                            aria-label="Copy short URL"
                            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-slate-100"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        </Tooltip>
                        <Tooltip label="QR Code">
                          <button
                            type="button"
                            onClick={() => setQrLink(link)}
                            aria-label="Generate QR Code"
                            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#635BFF] hover:bg-indigo-50"
                          >
                            <QrCode className="w-4 h-4" />
                          </button>
                        </Tooltip>
                        <Tooltip label="Analytics">
                          <Link
                            to={`/links/${link.id}/analytics`}
                            aria-label="View analytics"
                            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#635BFF] hover:bg-indigo-50"
                          >
                            <BarChart3 className="w-4 h-4" />
                          </Link>
                        </Tooltip>
                        <Tooltip label={link.status === 'ACTIVE' ? 'Disable link' : 'Enable link'}>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(link)}
                            aria-label={link.status === 'ACTIVE' ? 'Disable link' : 'Enable link'}
                            className={`p-1.5 rounded-lg ${
                              link.status === 'ACTIVE'
                                ? 'text-[#16A34A] hover:bg-emerald-50'
                                : 'text-[#64748B] hover:bg-slate-100'
                            }`}
                          >
                            <Power className="w-4 h-4" />
                          </button>
                        </Tooltip>
                        <Tooltip label="Edit">
                          <button
                            type="button"
                            onClick={() => setEditingLink(link)}
                            aria-label="Edit link"
                            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-slate-100"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        </Tooltip>
                        <Tooltip label="Delete">
                          <button
                            type="button"
                            onClick={() => setDeletingLink(link)}
                            aria-label="Delete link"
                            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </Tooltip>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            page={pagedData.page}
            totalPages={pagedData.totalPages}
            totalElements={pagedData.totalElements}
            size={pagedData.size}
            onPageChange={(next) => setPage(next)}
          />
        </div>
      )}

      <CreateLinkModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={fetchLinks}
      />
      <EditLinkModal
        link={editingLink}
        isOpen={Boolean(editingLink)}
        onClose={() => setEditingLink(null)}
        onUpdated={fetchLinks}
      />
      <QrPreviewModal
        link={qrLink}
        isOpen={Boolean(qrLink)}
        onClose={() => setQrLink(null)}
      />
      <ConfirmationDialog
        isOpen={Boolean(deletingLink)}
        onClose={() => setDeletingLink(null)}
        onConfirm={handleConfirmDelete}
        title="Delete short link"
        message={`Are you sure you want to permanently delete /${deletingLink?.shortCode}?`}
        loading={deleteLoading}
      />
    </div>
  );
}
