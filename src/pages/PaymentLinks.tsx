import { useState } from 'react';
import { Plus, Search, Link as LinkIcon } from 'lucide-react';
import { usePaymentLinks, useCreatePaymentLink } from '../api/paymentLinks';
import { PaymentLinkCard } from '../components/PaymentLinkCard';
import { PaymentLinkStatus } from '../types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';

const STATUS_FILTERS: { label: string; value: PaymentLinkStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Expired', value: 'expired' },
  { label: 'Inactive', value: 'inactive' },
];

const SUPPORTED_TOKENS = ['USDC', 'USDT', 'ETH', 'BTC', 'LTC'];

interface CreateLinkFormData {
  title: string;
  amount: string;
  currency: string;
  expiresInHours: string;
}

function CreateLinkModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState<CreateLinkFormData>({
    title: '',
    amount: '',
    currency: 'USDC',
    expiresInHours: '72',
  });

  const createLink = useCreatePaymentLink();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await createLink.mutateAsync({
      title: form.title || undefined,
      amount: form.amount ? parseFloat(form.amount) : undefined,
      currency: form.currency,
      expiresInHours: parseInt(form.expiresInHours, 10),
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-900">Create payment link</h2>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title (optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Invoice #1042"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Amount (optional)
              </label>
              <input
                type="number"
                placeholder="Any"
                min="0"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Token</label>
              <select
                value={form.currency}
                onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {SUPPORTED_TOKENS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Expires after</label>
            <select
              value={form.expiresInHours}
              onChange={(e) => setForm((f) => ({ ...f, expiresInHours: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="24">24 hours</option>
              <option value="72">3 days</option>
              <option value="168">7 days</option>
              <option value="720">30 days</option>
              <option value="0">Never</option>
            </select>
          </div>

          {createLink.isError && (
            <p className="text-sm text-red-600">
              Failed to create link. Try again.
            </p>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createLink.isPending}
              className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {createLink.isPending ? 'Creating…' : 'Create link'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function PaymentLinks() {
  const [statusFilter, setStatusFilter] = useState<PaymentLinkStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const { data, isLoading, isError } = usePaymentLinks({
    status: statusFilter === 'all' ? undefined : statusFilter,
  });

  const deactivateMutation = useMutation({
    mutationFn: (id: string) =>
      apiClient.patch(`/v1/payment-links/${id}`, { status: 'inactive' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['payment-links'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/v1/payment-links/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['payment-links'] }),
  });

  const handleCopyUrl = (url: string) => {
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const links = data?.items ?? [];
  const filtered = search
    ? links.filter(
        (l) =>
          l.title?.toLowerCase().includes(search.toLowerCase()) ||
          l.id.includes(search)
      )
    : links;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Payment links</h1>
            <p className="text-sm text-gray-500 mt-1">
              {data?.total ?? 0} link{data?.total !== 1 ? 's' : ''} total
            </p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            New link
          </button>
        </div>

        {copiedUrl && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 px-4 py-2.5 text-sm text-green-800">
            <LinkIcon className="h-4 w-4" />
            Copied to clipboard
          </div>
        )}

        <div className="flex items-center gap-3 mb-6">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by title or ID…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-300 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex rounded-lg border border-gray-200 bg-white overflow-hidden">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setStatusFilter(f.value)}
                className={`px-3 py-2 text-xs font-medium transition-colors ${
                  statusFilter === f.value
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {isError && (
          <p className="text-sm text-red-600 mb-4">Failed to load payment links.</p>
        )}

        {isLoading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg border border-gray-200 p-4 animate-pulse h-28" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <LinkIcon className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm">
              {search ? 'No links match your search.' : 'No payment links yet.'}
            </p>
            {!search && (
              <button
                onClick={() => setShowCreate(true)}
                className="mt-3 text-sm text-indigo-600 hover:underline"
              >
                Create your first link
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((link) => (
              <PaymentLinkCard
                key={link.id}
                link={link}
                onCopyUrl={handleCopyUrl}
                onDeactivate={(id) => deactivateMutation.mutate(id)}
                onDelete={(id) => deleteMutation.mutate(id)}
              />
            ))}
          </div>
        )}
      </div>

      {showCreate && <CreateLinkModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
