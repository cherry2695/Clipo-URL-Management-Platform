import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Link2,
  MousePointerClick,
  Plus,
  TrendingUp,
} from 'lucide-react';
import StatisticsCard from '../components/dashboard/StatisticsCard';
import RecentLinksTable from '../components/dashboard/RecentLinksTable';
import {
  ClicksAreaChart,
  DistributionChart,
  DistributionList,
  TrafficBarChart,
} from '../components/analytics/AnalyticsChart';
import Button from '../components/common/Button';
import ConfirmationDialog from '../components/common/ConfirmationDialog';
import { CardSkeleton, TableSkeleton } from '../components/common/LoadingSkeleton';
import CreateLinkModal from '../components/links/CreateLinkModal';
import EditLinkModal from '../components/links/EditLinkModal';
import analyticsService from '../services/analyticsService';
import linkService from '../services/linkService';
import { extractErrorMessage } from '../services/api';
import { formatNumber } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

export default function DashboardPage() {
  const toast = useToast();
  const [range, setRange] = useState('30d');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingLink, setEditingLink] = useState(null);
  const [deletingLink, setDeletingLink] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await analyticsService.getDashboard({ range });
      setData(res);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load dashboard data'));
    } finally {
      setLoading(false);
    }
  }, [range, toast]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleConfirmDelete = async () => {
    if (!deletingLink) return;
    setDeleteLoading(true);
    try {
      await linkService.deleteLink(deletingLink.id);
      toast.success('Link deleted');
      setDeletingLink(null);
      fetchDashboard();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">Dashboard</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Monitor link performance, visitor devices, and campaign traffic in real time.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            aria-label="Select analytics time range"
            className="h-10 px-3 text-sm bg-white border border-[#E5E7EB] rounded-lg text-[#172033] focus-ring"
          >
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4" />
            Quick Shorten
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      {loading && !data ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatisticsCard
            title="Total Links"
            value={formatNumber(data?.totalLinks)}
            subtitle="All shortened URLs in workspace"
            icon={Link2}
            accent="purple"
          />
          <StatisticsCard
            title="Total Clicks"
            value={formatNumber(data?.totalClicks)}
            subtitle="Cumulative verified redirects"
            icon={MousePointerClick}
            accent="blue"
          />
          <StatisticsCard
            title="Active Links"
            value={formatNumber(data?.activeLinks)}
            subtitle="Currently enabled short links"
            icon={Activity}
            accent="green"
          />
          <StatisticsCard
            title="Clicks Today"
            value={formatNumber(data?.clicksToday)}
            subtitle="UTC traffic recorded today"
            icon={TrendingUp}
            accent="amber"
          />
        </div>
      )}

      {/* Primary Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#172033]">Clicks Over Time</h2>
              <p className="text-xs text-[#64748B]">Daily redirect trend for selected window</p>
            </div>
            <Link to="/analytics" className="text-xs font-medium text-[#635BFF] hover:underline">
              Full Analytics &rarr;
            </Link>
          </div>
          <ClicksAreaChart data={data?.clicksOverTime || []} />
        </div>

        <div className="lg:col-span-5 card-surface p-5">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-[#172033]">Monthly Traffic</h2>
            <p className="text-xs text-[#64748B]">6-month redirect volume overview</p>
          </div>
          <TrafficBarChart data={data?.monthlyTraffic || []} />
        </div>
      </div>

      {/* Breakdown Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <div className="card-surface p-5 xl:col-span-2">
          <h2 className="text-base font-semibold text-[#172033] mb-1">Device Distribution</h2>
          <p className="text-xs text-[#64748B] mb-4">Visitor breakdown by device category</p>
          <DistributionChart data={data?.deviceDistribution || []} />
        </div>

        <div className="card-surface p-5">
          <h2 className="text-base font-semibold text-[#172033] mb-1">Geographic Distribution</h2>
          <p className="text-xs text-[#64748B] mb-4">Countries detected from request headers</p>
          <DistributionList data={data?.countryDistribution || []} emptyText="No geographic traffic recorded yet." />
        </div>

        <div className="card-surface p-5">
          <h2 className="text-base font-semibold text-[#172033] mb-1">Traffic Sources</h2>
          <p className="text-xs text-[#64748B] mb-4">Top referring domains &amp; direct clicks</p>
          <DistributionList data={data?.referrerDistribution || []} emptyText="No referrer traffic recorded yet." />
        </div>
      </div>

      {/* Top Performing Links */}
      {data?.topLinks && data.topLinks.length > 0 && (
        <div className="card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-[#172033]">Top-Performing Links</h2>
              <p className="text-xs text-[#64748B]">Highest total clicks across your workspace</p>
            </div>
            <Link to="/links" className="text-xs font-medium text-[#635BFF] hover:underline">
              View All Links
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.topLinks.map((link) => (
              <div
                key={link.id}
                className="p-3.5 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <Link
                    to={`/links/${link.id}`}
                    className="text-sm font-semibold text-[#172033] hover:text-[#635BFF] truncate block"
                  >
                    {link.title || `/${link.shortCode}`}
                  </Link>
                  <p className="text-xs text-[#635BFF] font-medium truncate">/{link.shortCode}</p>
                </div>
                <Link
                  to={`/links/${link.id}/analytics`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#E5E7EB] text-xs font-semibold text-[#172033] hover:border-[#635BFF] shrink-0"
                >
                  <BarChart3 className="w-3.5 h-3.5 text-[#635BFF]" />
                  {formatNumber(link.clickCount)}
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Links Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#172033]">Recent Links</h2>
          <Link to="/links" className="text-sm font-medium text-[#635BFF] hover:underline">
            Manage All Links &rarr;
          </Link>
        </div>

        {loading && !data ? (
          <TableSkeleton rows={4} cols={6} />
        ) : (
          <RecentLinksTable
            links={data?.recentLinks || []}
            onEdit={(link) => setEditingLink(link)}
            onDelete={(link) => setDeletingLink(link)}
            emptyAction={
              <Button onClick={() => setCreateOpen(true)}>
                <Plus className="w-4 h-4" />
                Create Your First Link
              </Button>
            }
          />
        )}
      </div>

      <CreateLinkModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={fetchDashboard}
      />
      <EditLinkModal
        link={editingLink}
        isOpen={Boolean(editingLink)}
        onClose={() => setEditingLink(null)}
        onUpdated={fetchDashboard}
      />
      <ConfirmationDialog
        isOpen={Boolean(deletingLink)}
        onClose={() => setDeletingLink(null)}
        onConfirm={handleConfirmDelete}
        title="Delete short link"
        message={`Are you sure you want to permanently delete /${deletingLink?.shortCode}? Existing QR codes and analytics history for this link will also be removed.`}
        loading={deleteLoading}
      />
    </div>
  );
}
