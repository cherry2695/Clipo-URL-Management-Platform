import { useEffect, useState } from 'react';
import { Download, QrCode as QrIcon } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';
import qrService from '../../services/qrService';
import { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function QrPreviewModal({ link, isOpen, onClose, onGenerated }) {
  const [qr, setQr] = useState(null);
  const [foregroundColor, setForegroundColor] = useState('#172033');
  const [backgroundColor, setBackgroundColor] = useState('#FFFFFF');
  const [loading, setLoading] = useState(false);
  const toast = useToast();

  useEffect(() => {
    if (!isOpen) {
      setQr(null);
    }
  }, [isOpen]);

  if (!link) return null;

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const created = await qrService.createQrCode({
        linkId: link.id,
        foregroundColor,
        backgroundColor,
        size: 320,
      });
      setQr(created);
      onGenerated?.(created);
      toast.success('QR code generated');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!qr) return;
    try {
      await qrService.downloadQrCode(qr.id, link.shortCode);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Generate QR Code"
      description={link.shortUrl}
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#64748B] mb-1">Foreground Color</label>
            <div className="flex items-center gap-2 h-10 px-2.5 border border-[#E5E7EB] rounded-lg">
              <input
                type="color"
                value={foregroundColor}
                onChange={(e) => setForegroundColor(e.target.value)}
                className="w-6 h-6 rounded cursor-pointer border-0"
              />
              <span className="text-xs font-mono text-[#172033]">{foregroundColor}</span>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#64748B] mb-1">Background Color</label>
            <div className="flex items-center gap-2 h-10 px-2.5 border border-[#E5E7EB] rounded-lg">
              <input
                type="color"
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
                className="w-6 h-6 rounded cursor-pointer border-0"
              />
              <span className="text-xs font-mono text-[#172033]">{backgroundColor}</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-6 flex flex-col items-center justify-center min-h-[220px]">
          {qr ? (
            <img
              src={qr.imageDataUrl}
              alt={`QR code for ${link.shortUrl}`}
              className="w-48 h-48 rounded-lg border border-[#E5E7EB] bg-white p-2"
            />
          ) : (
            <div className="text-center space-y-2">
              <QrIcon className="w-10 h-10 text-[#64748B] mx-auto" />
              <p className="text-xs text-[#64748B]">
                Click &quot;Generate QR&quot; to render a scannable PNG for this link.
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          {qr && (
            <Button variant="outline" onClick={handleDownload}>
              <Download className="w-4 h-4" />
              Download PNG
            </Button>
          )}
          <Button onClick={handleGenerate} loading={loading}>
            {qr ? 'Regenerate' : 'Generate QR'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
