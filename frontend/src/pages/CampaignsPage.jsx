import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Edit3,
  ExternalLink,
  FolderKanban,
  Link2,
  MousePointerClick,
  Plus,
  Trash2,
} from 'lucide-react';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import { CardSkeleton } from '../components/common/LoadingSkeleton';
import CampaignFormModal from '../components/campaigns/CampaignFormModal';
import campaignService from '../services/campaignService';
import { extractErrorMessage } from '../services/api';
import { formatDate, formatNumber } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

export default function CampaignsPage() {
  const toast = useToast();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deletingCampaign, setDeletingCampaign] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [inspectingCampaign, setInspectingCampaign] = useState(null);
  const [inspectLoading, setInspectLoading] = useState(false);

  const loadCampaigns = useCallback(async () => {
    setLoading(true);
    try {
      const list = await campaignService.getCampaigns();
      setCampaigns(list || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load campaigns'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadCampaigns();
  }, [loadCampaigns]);

  const handleSaveCampaign = async (payload) => {
    setSaving(true);
    try {
      if (editingCampaign) {
        await campaignService.updateCampaign(editingCampaign.id, payload);
        toast.success('Campaign updated');
      } else {
        await campaignService.createCampaign(payload);
        toast.success('Campaign created');
      }
      setFormOpen(false);
      setEditingCampaign(null);
      loadCampaigns();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleInspect = async (campaignId) => {
    setInspectLoading(true);
    try {
      const detail = await campaignService.getCampaignById(campaignId);
      setInspectingCampaign(detail);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setInspectLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingCampaign) return;
    setDeleteLoading(true);
    try {
      await campaignService.deleteCampaign(deletingCampaign.id);
      toast.success('Campaign deleted');
      setDeletingCampaign(null);
      loadCampaigns();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">Campaigns</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Organize links into marketing campaigns and measure aggregated click performance.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingCampaign(null);
            setFormOpen(true);
          }}
        >
          <Plus className="w-4 h-4" />
          New Campaign
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : campaigns.length === 0 ? (
        <div className="card-surface">
          <EmptyState
            icon={FolderKanban}
            title="No campaigns created yet"
            description="Create a campaign to group links for product launches, newsletters, or social channels."
            action={
              <Button onClick={() => setFormOpen(true)}>
                <Plus className="w-4 h-4" />
                Create First Campaign
              </Button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {campaigns.map((c) => (
            <div key={c.id} className="card-surface p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-semibold text-[#172033]">{c.name}</h2>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCampaign(c);
                        setFormOpen(true);
                      }}
                      aria-label="Edit campaign"
                      className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-slate-100"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingCampaign(c)}
                      aria-label="Delete campaign"
                      className="p-1.5 rounded-lg text-[#64748B] hover:text-[#DC2626] hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-[#64748B] mt-1.5 line-clamp-2 min-h-[32px]">
                  {c.description || 'No description provided.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB]">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                    <Link2 className="w-3.5 h-3.5" />
                    Links
                  </span>
                  <p className="text-lg font-bold text-[#172033] mt-0.5">{formatNumber(c.linkCount)}</p>
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-[#64748B]">
                    <MousePointerClick className="w-3.5 h-3.5" />
                    Total Clicks
                  </span>
                  <p className="text-lg font-bold text-[#172033] mt-0.5">{formatNumber(c.totalClicks)}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-[#E5E7EB]">
                <span className="text-xs text-[#64748B]">Created {formatDate(c.createdAt)}</span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    loading={inspectLoading && inspectingCampaign?.id === c.id}
                    onClick={() => handleInspect(c.id)}
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    Inspect
                  </Button>
                  <Link
                    to={`/links?campaignId=${c.id}`}
                    className="text-xs font-medium text-[#635BFF] hover:underline"
                  >
                    Filter Links
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <CampaignFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingCampaign(null);
        }}
        initialData={editingCampaign}
        onSubmit={handleSaveCampaign}
        loading={saving}
      />

      <Modal
        isOpen={Boolean(inspectingCampaign)}
        onClose={() => setInspectingCampaign(null)}
        title={inspectingCampaign?.name || 'Campaign Details'}
        description={inspectingCampaign?.description || 'Associated links and click performance'}
        maxWidth="max-w-2xl"
      >
        {inspectingCampaign && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB]">
                <p className="text-xs text-[#64748B]">Assigned Links</p>
                <p className="text-xl font-bold text-[#172033] mt-0.5">
                  {formatNumber(inspectingCampaign.linkCount)}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB]">
                <p className="text-xs text-[#64748B]">Combined Clicks</p>
                <p className="text-xl font-bold text-[#172033] mt-0.5">
                  {formatNumber(inspectingCampaign.totalClicks)}
                </p>
              </div>
            </div>

            {inspectingCampaign.links && inspectingCampaign.links.length > 0 ? (
              <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] rounded-xl overflow-hidden">
                {inspectingCampaign.links.map((link) => (
                  <div key={link.id} className="p-3.5 flex items-center justify-between gap-3 bg-white">
                    <div className="min-w-0">
                      <Link
                        to={`/links/${link.id}`}
                        className="text-sm font-semibold text-[#172033] hover:text-[#635BFF] truncate block"
                      >
                        {link.title || `/${link.shortCode}`}
                      </Link>
                      <a
                        href={link.shortUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#635BFF] hover:underline"
                      >
                        /{link.shortCode}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs font-semibold text-[#172033]">
                        {formatNumber(link.clickCount)} clicks
                      </span>
                      <Link
                        to={`/links/${link.id}/analytics`}
                        className="text-xs font-medium text-[#635BFF] hover:underline"
                      >
                        Analytics
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-sm text-[#64748B] rounded-xl bg-[#F8FAFC] border border-[#E5E7EB]">
                No links assigned to this campaign yet. Edit any link to assign it here.
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(deletingCampaign)}
        onClose={() => setDeletingCampaign(null)}
        onConfirm={handleConfirmDelete}
        title="Delete campaign"
        message={`Delete "${deletingCampaign?.name}"? Associated links will remain active and simply be unassigned from this campaign.`}
        loading={deleteLoading}
      />
    </div>
  );
}
