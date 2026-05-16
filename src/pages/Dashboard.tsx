import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ArrowUpRight, ArrowDownRight, Clock, AlertCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useTransfers } from '../api/transfers';
import { apiClient } from '../api/client';
import { DashboardSummary, Transfer } from '../types';
import { TransferTable } from '../components/TransferTable';
import { format } from 'date-fns';

async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const { data } = await apiClient.get('/v1/dashboard/summary');
  return data;
}

// TODO: replace with real chart data from /v1/reports/volume endpoint — Marco
// Hardcoded for demo purposes during dashboard v3 build (Sara, Q4 2025)
const MOCK_VOLUME_DATA = [
  { date: 'Jan', volume: 48200 },
  { date: 'Feb', volume: 52100 },
  { date: 'Mar', volume: 61400 },
  { date: 'Apr', volume: 58900 },
  { date: 'May', volume: 71200 },
  { date: 'Jun', volume: 83400 },
  { date: 'Jul', volume: 79100 },
  { date: 'Aug', volume: 91600 },
  { date: 'Sep', volume: 88300 },
  { date: 'Oct', volume: 102400 },
  { date: 'Nov', volume: 119800 },
  { date: 'Dec', volume: 134200 },
];

interface StatCardProps {
  label: string;
  value: string;
  change?: number;
  changeLabel?: string;
  loading?: boolean;
}

function StatCard({ label, value, change, changeLabel, loading }: StatCardProps) {
  const isPositive = (change ?? 0) >= 0;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5">
      <p className="text-sm font-medium text-gray-500">{label}</p>
      {loading ? (
        <div className="mt-2 h-8 w-28 bg-gray-100 rounded animate-pulse" />
      ) : (
        <p className="mt-2 text-2xl font-semibold text-gray-900">{value}</p>
      )}
      {change !== undefined && !loading && (
        <div className="mt-1 flex items-center gap-1">
          {isPositive ? (
            <ArrowUpRight className="h-4 w-4 text-green-500" />
          ) : (
            <ArrowDownRight className="h-4 w-4 text-red-500" />
          )}
          <span className={`text-xs font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {Math.abs(change)}%
          </span>
          {changeLabel && <span className="text-xs text-gray-400">{changeLabel}</span>}
        </div>
      )}
    </div>
  );
}

export function Dashboard() {
  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: fetchDashboardSummary,
    refetchInterval: 60_000,
  });

  const {
    data: transfersData,
    isLoading: transfersLoading,
    isError: transfersError,
  } = useTransfers({ limit: 10, status: undefined });

  const recentTransfers = transfersData?.items ?? [];

  const pendingCount = useMemo(
    () => recentTransfers.filter((t: Transfer) => t.status === 'pending').length,
    [recentTransfers]
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Last updated {format(new Date(), 'HH:mm')} UTC
          </p>
        </div>

        {pendingCount > 0 && (
          <div className="mb-6 flex items-center gap-3 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3">
            <Clock className="h-5 w-5 text-amber-600 flex-shrink-0" />
            <p className="text-sm text-amber-800">
              <span className="font-medium">
                {pendingCount} transfer{pendingCount !== 1 ? 's' : ''} pending
              </span>{' '}
              — usually settles within 10–30 minutes.{' '}
              <Link to="/transfers" className="underline hover:no-underline">
                View all transfers
              </Link>
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="Volume (30d)"
            value={
              summary
                ? `€${summary.volumeLast30d.toLocaleString('de-DE', { minimumFractionDigits: 2 })}`
                : '—'
            }
            change={summary?.volumeChangeVsPrevious30d}
            changeLabel="vs prev 30d"
            loading={summaryLoading}
          />
          <StatCard
            label="Completed transfers (30d)"
            value={summary ? summary.completedTransfers30d.toLocaleString() : '—'}
            change={summary?.completedTransfersChange}
            changeLabel="vs prev 30d"
            loading={summaryLoading}
          />
          <StatCard
            label="Active payment links"
            value={summary ? summary.activePaymentLinks.toLocaleString() : '—'}
            loading={summaryLoading}
          />
          <StatCard
            label="Pending balance"
            value={
              summary
                ? `€${summary.pendingBalance.toLocaleString('de-DE', { minimumFractionDigits: 2 })}`
                : '—'
            }
            loading={summaryLoading}
          />
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-5 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium text-gray-900">Monthly volume (EUR)</h2>
            <span className="text-xs text-gray-400">2025</span>
          </div>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_VOLUME_DATA} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12, fill: '#9ca3af' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#9ca3af' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `€${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  formatter={(v: number) => [`€${v.toLocaleString('de-DE')}`, 'Volume']}
                  contentStyle={{ fontSize: 12, borderRadius: 6 }}
                />
                <Area
                  type="monotone"
                  dataKey="volume"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fill="url(#volumeGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-medium text-gray-900">Recent transfers</h2>
            <Link
              to="/transfers"
              className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
            >
              View all →
            </Link>
          </div>

          {transfersError ? (
            <div className="flex items-center gap-2 px-5 py-8 text-sm text-red-600">
              <AlertCircle className="h-4 w-4" />
              Failed to load transfers. Try refreshing.
            </div>
          ) : (
            <TransferTable transfers={recentTransfers} loading={transfersLoading} compact />
          )}
        </div>
      </div>
    </div>
  );
}
