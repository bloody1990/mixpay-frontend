import { useState } from 'react';
import { Copy, ExternalLink, QrCode, MoreHorizontal, Trash2, Pause } from 'lucide-react';
import { PaymentLink, PaymentLinkStatus } from '../types';
import { formatDistanceToNow } from 'date-fns';

interface PaymentLinkCardProps {
  link: PaymentLink;
  onCopyUrl: (url: string) => void;
  onDeactivate: (id: string) => void;
  onDelete: (id: string) => void;
}

const STATUS_STYLES: Record<PaymentLinkStatus, string> = {
  active: 'bg-green-50 text-green-700 ring-green-600/20',
  expired: 'bg-gray-50 text-gray-600 ring-gray-500/10',
  inactive: 'bg-yellow-50 text-yellow-700 ring-yellow-600/20',
};

const STATUS_LABELS: Record<PaymentLinkStatus, string> = {
  active: 'Active',
  expired: 'Expired',
  inactive: 'Inactive',
};

export function PaymentLinkCard({ link, onCopyUrl, onDeactivate, onDelete }: PaymentLinkCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const payUrl = `https://pay.mixpay.io/${link.shortCode}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(payUrl);
    onCopyUrl(payUrl);
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:border-gray-300 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-sm font-medium text-gray-900 truncate">
              {link.title || 'Untitled payment link'}
            </h3>
            <span
              className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${STATUS_STYLES[link.status]}`}
            >
              {STATUS_LABELS[link.status]}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-3">
            <span className="font-mono text-gray-400 truncate">{payUrl}</span>
            <button
              onClick={handleCopy}
              className="flex-shrink-0 p-0.5 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600"
              title="Copy URL"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <a
              href={payUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 p-0.5 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600"
              title="Open link"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-3 gap-4 text-xs">
            <div>
              <p className="text-gray-500">Amount</p>
              <p className="font-medium text-gray-900 mt-0.5">
                {link.amount
                  ? `${link.amount.toLocaleString('de-DE', { minimumFractionDigits: 2 })} ${link.currency}`
                  : 'Any amount'}
              </p>
            </div>
            <div>
              <p className="text-gray-500">Payments</p>
              <p className="font-medium text-gray-900 mt-0.5">
                {link.completedPayments ?? 0}
              </p>
            </div>
            <div>
              <p className="text-gray-500">Created</p>
              <p className="font-medium text-gray-900 mt-0.5">
                {formatDistanceToNow(new Date(link.createdAt), { addSuffix: true })}
              </p>
            </div>
          </div>

          {link.expiresAt && (
            <p className="text-xs text-gray-400 mt-2">
              Expires {formatDistanceToNow(new Date(link.expiresAt), { addSuffix: true })}
            </p>
          )}
        </div>

        <div className="relative flex-shrink-0">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600"
          >
            <MoreHorizontal className="h-4 w-4" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-8 z-10 w-44 rounded-lg bg-white shadow-lg border border-gray-200 py-1">
              <button
                onClick={() => {
                  setMenuOpen(false);
                  // QR modal — TODO: implement QR code modal — Sara
                }}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
              >
                <QrCode className="h-4 w-4" />
                Show QR code
              </button>
              {link.status === 'active' && (
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onDeactivate(link.id);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
                >
                  <Pause className="h-4 w-4" />
                  Deactivate
                </button>
              )}
              <button
                onClick={() => {
                  setMenuOpen(false);
                  onDelete(link.id);
                }}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
