import { Link } from 'react-router-dom';
import { BarChart3, Copy, Edit3, ExternalLink, Link2, Trash2 } from 'lucide-react';
import Badge from '../common/Badge';
import Tooltip from '../common/Tooltip';
import EmptyState from '../common/EmptyState';
import { copyToClipboard, formatDate, formatNumber, truncateUrl } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

export default function RecentLinksTable({
  links = [],
  onEdit,
  onDelete,
  emptyAction,
}) {
  const toast = useToast();

  const handleCopy = async (shortUrl) => {
    try {
      await copyToClipboard(shortUrl);
      toast.success('Short URL copied to clipboard');
    } catch {
      toast.error('Failed to copy URL');
    }
  };

  const renderStatus = (link) => {
    if (link.expired) return <Badge variant="warning">Expired</Badge>;
    if (link.status === 'ACTIVE') return <Badge variant="success">Active</Badge>;
    return <Badge variant="neutral">Disabled</Badge>;
  };

  if (!links || links.length === 0) {
    return (
      <div className="card-surface">
        <EmptyState
          icon={Link2}
          title="No links created yet"
          description="Create your first shortened link to start tracking clicks, devices, and traffic sources."
          action={emptyAction}
        />
      </div>
    );
  }

  return (
    <div className="card-surface overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#E5E7EB]">
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">Link Title</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">Original URL</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">Short URL</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">Clicks</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">Created</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">Status</th>
              <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[#64748B] text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB]">
            {links.map((link) => (
              <tr key={link.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="px-4 py-3.5 text-sm font-medium text-[#172033]">
                  <Link to={`/links/${link.id}`} className="hover:text-[#635BFF] transition-colors">
                    {link.title || `/${link.shortCode}`}
                  </Link>
                </td>
                <td className="px-4 py-3.5 text-xs text-[#64748B] max-w-[220px]">
                  <a
                    href={link.originalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#172033] truncate max-w-full"
                    title={link.originalUrl}
                  >
                    <span className="truncate">{truncateUrl(link.originalUrl, 40)}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </td>
                <td className="px-4 py-3.5 text-sm">
                  <div className="inline-flex items-center gap-1.5">
                    <a
                      href={link.shortUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[#635BFF] hover:underline"
                    >
                      /{link.shortCode}
                    </a>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-sm font-semibold text-[#172033]">
                  {formatNumber(link.clickCount)}
                </td>
                <td className="px-4 py-3.5 text-xs text-[#64748B] whitespace-nowrap">
                  {formatDate(link.createdAt)}
                </td>
                <td className="px-4 py-3.5">{renderStatus(link)}</td>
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
                    <Tooltip label="View analytics">
                      <Link
                        to={`/links/${link.id}/analytics`}
                        aria-label="View analytics"
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#635BFF] hover:bg-indigo-50"
                      >
                        <BarChart3 className="w-4 h-4" />
                      </Link>
                    </Tooltip>
                    <Tooltip label="Edit link">
                      <button
                        type="button"
                        onClick={() => onEdit?.(link)}
                        aria-label="Edit link"
                        className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-slate-100"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </Tooltip>
                    <Tooltip label="Delete link">
                      <button
                        type="button"
                        onClick={() => onDelete?.(link)}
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
    </div>
  );
}
