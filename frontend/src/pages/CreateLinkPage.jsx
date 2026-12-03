import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, BarChart3, CheckCircle2, Copy, ExternalLink, QrCode } from 'lucide-react';
import LinkForm from '../components/links/LinkForm';
import Button from '../components/common/Button';
import QrPreviewModal from '../components/qr/QrPreviewModal';
import linkService from '../services/linkService';
import { extractErrorMessage } from '../services/api';
import { copyToClipboard } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

export default function CreateLinkPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [createdLink, setCreatedLink] = useState(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);

  const handleSubmit = async (payload) => {
    setLoading(true);
    try {
      const link = await linkService.createLink(payload);
      setCreatedLink(link);
      toast.success('Short link created successfully');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!createdLink) return;
    await copyToClipboard(createdLink.shortUrl);
    toast.success('Short URL copied to clipboard');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            to="/links"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#172033] mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Links
          </Link>
          <h1 className="text-2xl font-bold text-[#172033]">Create Short Link</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Shorten a long URL, customize its alias, and organize it with campaigns or tags.
          </p>
        </div>
      </div>

      {createdLink && (
        <div className="card-surface p-6 border-emerald-200 bg-emerald-50/30 space-y-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-semibold text-[#172033]">Your short link is live</h2>
              <p className="text-xs text-[#64748B] mt-1 truncate">
                Original URL: {createdLink.originalUrl}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <a
                  href={createdLink.shortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-[#E5E7EB] text-sm font-semibold text-[#635BFF] hover:underline"
                >
                  {createdLink.shortUrl}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <Button variant="secondary" size="sm" onClick={handleCopy}>
                  <Copy className="w-3.5 h-3.5" />
                  Copy URL
                </Button>
                <Button variant="outline" size="sm" onClick={() => setQrModalOpen(true)}>
                  <QrCode className="w-3.5 h-3.5" />
                  Generate QR Code
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate(`/links/${createdLink.id}/analytics`)}
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  View Analytics
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="card-surface p-6">
        <LinkForm
          onSubmit={handleSubmit}
          onCancel={() => navigate('/links')}
          submitLabel="Create Short Link"
          loading={loading}
        />
      </div>

      <QrPreviewModal
        link={createdLink}
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
      />
    </div>
  );
}
