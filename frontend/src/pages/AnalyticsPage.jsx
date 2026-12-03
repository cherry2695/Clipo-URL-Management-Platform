import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Calendar,
  ExternalLink,
  MousePointerClick,
  Users,
} from 'lucide-react';
import StatisticsCard from '../components/dashboard/StatisticsCard';
import {
  ClicksAreaChart,
  DistributionChart,
  DistributionList,
} from '../components/analytics/AnalyticsChart';
import Badge from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';
import { CardSkeleton } from '../components/common/LoadingSkeleton';
import analyticsService from '../services/analyticsService';
import linkService from '../services/linkService';
import { extractErrorMessage } from '../services/api';
import { formatDateTime, formatNumber } from '../utils/formatters';
import { useToast } from '../context/ToastContext';

export default function AnalyticsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [linksList, setLinksList] = useState([]);
  const [selectedLinkId, setSelectedLinkId] = useState(id || '');
  const [range, setRange] = useState('30d');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSelectedLinkId(id || '');
  }, [id]);

  useEffect(() => {
    linkService
      .getLinks({ page: 0, size: 100, sortBy: 'createdAt', sortDir: 'desc' })
      .then((res) => {
        const list = res?.content || [];
        setLinksList(list);
        if (!id && list.length > 0) {
          setSelectedLinkId(String(list[0].id));
        } else if (!id && list.length === 0) {
          setLoading(false);
        }
      })
      .catch(() => setLoading(false));
  }, [id]);

  const fetchLinkAnalytics = useCallback(async () => {
    if (!selectedLinkId) return;
    if (range === 'custom' && (!startDate || !endDate)) return;

    setLoading(true);
    try {
      const data = await analyticsService.getLinkAnalytics(selectedLinkId, {
        range,
        startDate: range === 'custom' ? startDate : undefined,
        endDate: range === 'custom' ? endDate : undefined,
      });
      setAnalytics(data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load link analytics'));
    } finally {
      setLoading(false);
    }
  }, [selectedLinkId, range, startDate, endDate, toast]);

  useEffect(() => {
    fetchLinkAnalytics();
  }, [fetchLinkAnalytics]);

  if (!loading && linksList.length === 0 && !selectedLinkId) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-[#172033]">Link Analytics</h1>
        <div className="card-surface">
          <EmptyState
            icon={BarChart3}
            title="No links available for analytics"
            description="Create a short link first to begin collecting click, device, browser, and referrer analytics."
            action={
              <Link
                to="/links/new"
                className="h-10 px-4 inline-flex items-center rounded-lg bg-[#635BFF] text-white text-sm font-medium"
              >
                Create Short Link
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const link = analytics?.link;

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          {id && (
            <Link
              to={`/links/${id}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] hover:text-[#172033] mb-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Link Details
            </Link>
          )}
          <h1 className="text-2xl font-bold text-[#172033]">Link Analytics</h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            Inspect verified click telemetry, devices, browsers, and traffic sources.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={selectedLinkId}
            onChange={(e) => {
              const nextId = e.target.value;
              setSelectedLinkId(nextId);
              if (id) navigate(`/links/${nextId}/analytics`);
            }}
            aria-label="Select link for analytics"
            className="h-10 px-3 text-sm bg-white border border-[#E5E7EB] rounded-lg text-[#172033] focus-ring max-w-[240px]"
          >
            {linksList.map((item) => (
              <option key={item.id} value={item.id}>
                /{item.shortCode} — {item.title || 'Untitled'}
              </option>
            ))}
          </select>

          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            aria-label="Select date range"
            className="h-10 px-3 text-sm bg-white border border-[#E5E7EB] rounded-lg text-[#172033] focus-ring"
          >
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="custom">Custom range</option>
          </select>

          {range === 'custom' && (
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                aria-label="Start date"
                className="h-10 px-2.5 text-sm bg-white border border-[#E5E7EB] rounded-lg focus-ring"
              />
              <span className="text-xs text-[#64748B]">to</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                aria-label="End date"
                className="h-10 px-2.5 text-sm bg-white border border-[#E5E7EB] rounded-lg focus-ring"
              />
            </div>
          )}
        </div>
      </div>

      {/* Link Metadata Banner */}
      {link && (
        <div className="card-surface p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 text-sm">
          <div className="lg:col-span-2 min-w-0">
            <p className="text-xs text-[#64748B] font-medium">Short URL</p>
            <a
              href={link.shortUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-[#635BFF] hover:underline inline-flex items-center gap-1 mt-0.5 truncate max-w-full"
            >
              {link.shortUrl}
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>
            <p className="text-xs text-[#64748B] truncate mt-1" title={link.originalUrl}>
              &rarr; {link.originalUrl}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64748B] font-medium">Created Date</p>
            <p className="text-xs font-medium text-[#172033] mt-1">{formatDateTime(link.createdAt)}</p>
          </div>
          <div>
            <p className="text-xs text-[#64748B] font-medium">Last Clicked</p>
            <p className="text-xs font-medium text-[#172033] mt-1">{formatDateTime(link.lastClickedAt)}</p>
          </div>
          <div>
            <p className="text-xs text-[#64748B] font-medium">Status</p>
            <div className="mt-1">
              {link.expired ? (
                <Badge variant="warning">Expired</Badge>
              ) : link.status === 'ACTIVE' ? (
                <Badge variant="success">Active</Badge>
              ) : (
                <Badge variant="neutral">Disabled</Badge>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 5 Overview Metrics */}
      {loading && !analytics ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <StatisticsCard
            title="Total Clicks"
            value={formatNumber(analytics?.totalClicks)}
            icon={MousePointerClick}
            accent="purple"
          />
          <StatisticsCard
            title="Est. Unique Visitors"
            value={formatNumber(analytics?.estimatedUniqueVisitors)}
            icon={Users}
            accent="blue"
          />
          <StatisticsCard
            title="Clicks Today"
            value={formatNumber(analytics?.clicksToday)}
            icon={Calendar}
            accent="green"
          />
          <StatisticsCard
            title="Clicks This Week"
            value={formatNumber(analytics?.clicksThisWeek)}
            icon={BarChart3}
            accent="amber"
          />
          <StatisticsCard
            title="Clicks This Month"
            value={formatNumber(analytics?.clicksThisMonth)}
            icon={BarChart3}
            accent="purple"
          />
        </div>
      )}

      {/* Clicks Over Time */}
      <div className="card-surface p-5">
        <h2 className="text-base font-semibold text-[#172033]">Clicks Over Time</h2>
        <p className="text-xs text-[#64748B] mb-4">Click activity in the selected timeframe</p>
        <ClicksAreaChart data={analytics?.clicksOverTime || []} height={300} />
      </div>

      {/* 4 Breakdown Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-surface p-5">
          <h2 className="text-base font-semibold text-[#172033] mb-1">Device Distribution</h2>
          <p className="text-xs text-[#64748B] mb-4">Desktop, Mobile, Tablet, and other clients</p>
          <DistributionChart data={analytics?.deviceDistribution || []} />
        </div>

        <div className="card-surface p-5">
          <h2 className="text-base font-semibold text-[#172033] mb-1">Browser Distribution</h2>
          <p className="text-xs text-[#64748B] mb-4">Detected client browsers</p>
          <DistributionChart data={analytics?.browserDistribution || []} />
        </div>

        <div className="card-surface p-5">
          <h2 className="text-base font-semibold text-[#172033] mb-1">Country Distribution</h2>
          <p className="text-xs text-[#64748B] mb-4">Visitor regions from proxy geo-headers</p>
          <DistributionList data={analytics?.countryDistribution || []} />
        </div>

        <div className="card-surface p-5">
          <h2 className="text-base font-semibold text-[#172033] mb-1">Referrer Distribution</h2>
          <p className="text-xs text-[#64748B] mb-4">Referring websites and direct visits</p>
          <DistributionList data={analytics?.referrerDistribution || []} />
        </div>
      </div>
    </div>
  );
}
