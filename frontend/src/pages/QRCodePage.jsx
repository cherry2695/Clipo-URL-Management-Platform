import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, ExternalLink, Plus, QrCode as QrIcon, Trash2 } from 'lucide-react';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import { CardSkeleton } from '../components/common/LoadingSkeleton';
import qrService from '../services/qrService';
import linkService from '../services/linkService';
import { extractErrorMessage } from '../services/api';
import { formatDate } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

export default function QRCodePage() {
  const toast = useToast();
  const [qrCodes, setQrCodes] = useState([]);
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedLinkId, setSelectedLinkId] = useState('');
  const [foregroundColor, setForegroundColor] = useState('#172033');
  const [backgroundColor, setBackgroundColor] = useState('#FFFFFF');
  const [size, setSize] = useState(320);
  const [creating, setCreating] = useState(false);

  const [deletingQr, setDeletingQr] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [qrList, linkPage] = await Promise.all([
        qrService.getQrCodes(),
        linkService.getLinks({ page: 0, size: 100 }),
      ]);
      setQrCodes(qrList || []);
      const linkItems = linkPage?.content || [];
      setLinks(linkItems);
      if (linkItems.length > 0 && !selectedLinkId) {
        setSelectedLinkId(String(linkItems[0].id));
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load QR codes'));
    } finally {
      setLoading(false);
    }
  }, [selectedLinkId, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedLinkId) {
      toast.warning('Please select a short link first');
      return;
    }
    setCreating(true);
    try {
      const created = await qrService.createQrCode({
        linkId: Number(selectedLinkId),
        foregroundColor,
        backgroundColor,
        size: Number(size),
      });
      setQrCodes((prev) => [created, ...prev]);
      toast.success('QR code generated and saved');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setCreating(false);
    }
  };

  const handleDownload = async (qr) => {
    try {
      await qrService.downloadQrCode(qr.id, qr.shortCode);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Download failed'));
    }
  };

  const handleDelete = async () => {
    if (!deletingQr) return;
    setDeleteLoading(true);
    try {
      await qrService.deleteQrCode(deletingQr.id);
      setQrCodes((prev) => prev.filter((item) => item.id !== deletingQr.id));
      toast.success('QR code deleted');
      setDeletingQr(null);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#172033]">QR Codes</h1>
        <p className="text-sm text-[#64748B] mt-0.5">
          Generate high-resolution PNG QR codes powered by ZXing for any shortened link.
        </p>
      </div>

      {/* Generator Card */}
      <div className="card-surface p-5 sm:p-6">
        <h2 className="text-base font-semibold text-[#172033] mb-4">Generate New QR Code</h2>
        {links.length === 0 && !loading ? (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB]">
            <p className="text-sm text-[#64748B]">
              Create a short link first so your QR code has a tracked short URL destination.
            </p>
            <Link
              to="/links/new"
              className="h-9 px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-[#635BFF] text-white text-xs font-medium shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Create Short Link
            </Link>
          </div>
        ) : (
          <form onSubmit={handleGenerate} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div className="lg:col-span-2">
              <label htmlFor="qr-link" className="block text-xs font-medium text-[#64748B] mb-1.5">
                Select Short Link
              </label>
              <select
                id="qr-link"
                value={selectedLinkId}
                onChange={(e) => setSelectedLinkId(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-white border border-[#E5E7EB] rounded-lg text-[#172033] focus-ring"
              >
                {links.map((l) => (
                  <option key={l.id} value={l.id}>
                    /{l.shortCode} — {l.title || l.originalUrl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#64748B] mb-1.5">Colors (FG / BG)</label>
              <div className="flex items-center gap-2 h-10 px-2.5 border border-[#E5E7EB] rounded-lg bg-white">
                <input
                  type="color"
                  value={foregroundColor}
                  onChange={(e) => setForegroundColor(e.target.value)}
                  aria-label="Foreground color"
                  className="w-6 h-6 rounded cursor-pointer border-0"
                />
                <input
                  type="color"
                  value={backgroundColor}
                  onChange={(e) => setBackgroundColor(e.target.value)}
                  aria-label="Background color"
                  className="w-6 h-6 rounded cursor-pointer border-0"
                />
                <span className="text-xs text-[#64748B] font-mono truncate">{foregroundColor}</span>
              </div>
            </div>

            <div>
              <label htmlFor="qr-size" className="block text-xs font-medium text-[#64748B] mb-1.5">
                Resolution
              </label>
              <select
                id="qr-size"
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="w-full h-10 px-3 text-sm bg-white border border-[#E5E7EB] rounded-lg text-[#172033] focus-ring"
              >
                <option value={250}>250 x 250 px</option>
                <option value={320}>320 x 320 px</option>
                <option value={500}>500 x 500 px</option>
                <option value={800}>800 x 800 px</option>
              </select>
            </div>

            <Button type="submit" loading={creating} className="w-full">
              <QrIcon className="w-4 h-4" />
              Generate QR
            </Button>
          </form>
        )}
      </div>

      {/* Saved QR Codes Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : qrCodes.length === 0 ? (
        <div className="card-surface">
          <EmptyState
            icon={QrIcon}
            title="No QR codes generated yet"
            description="Choose a short link above to generate and download your first scannable QR code."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {qrCodes.map((qr) => (
            <div key={qr.id} className="card-surface p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link
                    to={`/links/${qr.linkId}`}
                    className="text-sm font-semibold text-[#172033] hover:text-[#635BFF] truncate block"
                  >
                    {qr.linkTitle || `/${qr.shortCode}`}
                  </Link>
                  <a
                    href={qr.shortUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#635BFF] hover:underline mt-0.5"
                  >
                    /{qr.shortCode}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-[#64748B]">
                  {qr.size}px PNG
                </span>
              </div>

              <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 flex items-center justify-center">
                <img
                  src={qr.imageDataUrl}
                  alt={`QR code for ${qr.shortUrl}`}
                  className="w-40 h-40 rounded-lg bg-white p-1.5 border border-[#E5E7EB]"
                />
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-xs text-[#64748B]">{formatDate(qr.createdAt)}</span>
                <div className="flex items-center gap-2">
                  <Button variant="secondary" size="sm" onClick={() => handleDownload(qr)}>
                    <Download className="w-3.5 h-3.5" />
                    PNG
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeletingQr(qr)}
                    aria-label="Delete QR code"
                    className="text-[#DC2626] hover:bg-red-50 hover:text-[#DC2626]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmationDialog
        isOpen={Boolean(deletingQr)}
        onClose={() => setDeletingQr(null)}
        onConfirm={handleDelete}
        title="Delete QR code"
        message={`Remove this saved QR code for /${deletingQr?.shortCode}? The underlying short link will remain active.`}
        loading={deleteLoading}
      />
    </div>
  );
}
