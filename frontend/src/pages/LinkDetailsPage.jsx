import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Calendar,
  Copy,
  Edit3,
  ExternalLink,
  Power,
  QrCode,
  Trash2,
} from 'lucide-react';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import { CardSkeleton } from '../components/common/LoadingSkeleton';
import EditLinkModal from '../components/links/EditLinkModal';
import QrPreviewModal from '../components/qr/QrPreviewModal';
import linkService from '../services/linkService';
import { extractErrorMessage } from '../services/api';
import { copyToClipboard, formatDateTime, formatNumber } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

export default function LinkDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [link, setLink] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const loadLink = useCallback(async () => {
    setLoading(true);
    try {
      const data = await linkService.getLinkById(id);
      setLink(data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Link not found'));
      navigate('/links');
    } finally {
      setLoading(false);
    }
  }, [id, navigate, toast]);

  useEffect(() => {
    loadLink();
  }, [loadLink]);

  const handleToggleStatus = async () => {
    if (!link) return;
    const nextStatus = link.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
    try {
      const updated = await linkService.updateStatus(link.id, nextStatus);
      setLink(updated);
      toast.success(`Link ${nextStatus === 'ACTIVE' ? 'enabled' : 'disabled'}`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await linkService.deleteLink(link.id);
      toast.success('Link deleted');
      navigate('/links');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading || !link) {
    return (
      <div className="space-y-4 max-w-4xl mx-auto">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <Link
          to="/links"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#172033] mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Links
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-bold text-[#172033] truncate">
                {link.title || `/${link.shortCode}`}
              </h1>
              {link.expired ? (
                <Badge variant="warning">Expired</Badge>
              ) : link.status === 'ACTIVE' ? (
                <Badge variant="success">Active</Badge>
              ) : (
                <Badge variant="neutral">Disabled</Badge>
              )}
            </div>
            <p className="text-sm text-[#64748B] mt-1">Created {formatDateTime(link.createdAt)}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={handleToggleStatus}>
              <Power className="w-4 h-4" />
              {link.status === 'ACTIVE' ? 'Disable' : 'Enable'}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
              <Edit3 className="w-4 h-4" />
              Edit
            </Button>
            <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
              <Trash2 className="w-4 h-4" />
              Delete
            </Button>
          </div>
        </div>
      </div>

      {/* Main Link Summary Card */}
      <div className="card-surface p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E5E7EB]">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#64748B] uppercase tracking-wider">Short URL</p>
            <a
              href={link.shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-lg font-semibold text-[#635BFF] hover:underline inline-flex items-center gap-1.5 mt-1"
            >
              {link.shortUrl}
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              onClick={async () => {
                await copyToClipboard(link.shortUrl);
                toast.success('Short URL copied');
              }}
            >
              <Copy className="w-4 h-4" />
              Copy Link
            </Button>
            <Button variant="outline" onClick={() => setQrOpen(true)}>
              <QrCode className="w-4 h-4" />
              QR Code
            </Button>
            <Button onClick={() => navigate(`/links/${link.id}/analytics`)}>
              <BarChart3 className="w-4 h-4" />
              Analytics
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
          <div>
            <p className="text-xs font-medium text-[#64748B]">Destination URL</p>
            <a
              href={link.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#172033] hover:text-[#635BFF] break-all inline-flex items-center gap-1 mt-1"
            >
              {link.originalUrl}
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
          </div>

          <div>
            <p className="text-xs font-medium text-[#64748B]">Total Clicks</p>
            <p className="text-xl font-bold text-[#172033] mt-1">{formatNumber(link.clickCount)}</p>
          </div>

          <div>
            <p className="text-xs font-medium text-[#64748B]">Last Clicked</p>
            <p className="text-[#172033] mt-1">{formatDateTime(link.lastClickedAt)}</p>
          </div>

          <div>
            <p className="text-xs font-medium text-[#64748B]">Expiration</p>
            <p className="text-[#172033] mt-1 inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#64748B]" />
              {link.expiresAt ? formatDateTime(link.expiresAt) : 'Never expires'}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-[#64748B]">Campaign</p>
            <p className="text-[#172033] mt-1">{link.campaignName || 'None assigned'}</p>
          </div>

          <div>
            <p className="text-xs font-medium text-[#64748B]">Tags</p>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {link.tags && link.tags.length > 0 ? (
                link.tags.map((tag) => (
                  <span
                    key={tag.id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border border-[#E5E7EB] bg-[#F8FAFC]"
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: tag.color }} />
                    {tag.name}
                  </span>
                ))
              ) : (
                <span className="text-[#94A3B8]">No tags</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <EditLinkModal
        link={link}
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onUpdated={(updated) => setLink(updated)}
      />
      <QrPreviewModal link={link} isOpen={qrOpen} onClose={() => setQrOpen(false)} />
      <ConfirmationDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete short link"
        message={`Permanently delete /${link.shortCode}?`}
        loading={deleteLoading}
      />
    </div>
  );
}
