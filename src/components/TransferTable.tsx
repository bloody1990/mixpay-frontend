import React, { useMemo, useState } from "react";
import type { Transfer, TransferStatus } from "../types";

interface TransferTableProps {
  transfers: Transfer[];
  isLoading?: boolean;
}

const STATUS_COLORS: Record<TransferStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  processing: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
  cancelled: "bg-gray-100 text-gray-600",
  requires_action: "bg-orange-100 text-orange-800",
};

function StatusBadge({ status }: { status: TransferStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[status]}`}
    >
      {status.replace("_", " ")}
    </span>
  );
}

function truncateId(id: string): string {
  return `${id.slice(0, 8)}…`;
}

type SortKey = "createdAt" | "amount";
type SortDir = "asc" | "desc";

export function TransferTable({ transfers, isLoading }: TransferTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  // TODO: pagination not implemented — Marco said 100 rows is fine for now.
  // Most merchants have <50 transfers/page anyway.
  // If this becomes a problem: add cursor-based pagination from the API (ADR-014).
  const sorted = useMemo(() => {
    return [...transfers].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "createdAt") {
        cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else if (sortKey === "amount") {
        cmp = parseFloat(a.amount) - parseFloat(b.amount);
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [transfers, sortKey, sortDir]);

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  if (isLoading) {
    return <div className="text-sm text-gray-500 py-8 text-center">Loading transfers…</div>;
  }

  if (transfers.length === 0) {
    return <div className="text-sm text-gray-500 py-8 text-center">No transfers yet.</div>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            <th className="py-3 pr-4">ID</th>
            <th
              className="py-3 pr-4 cursor-pointer hover:text-gray-700"
              onClick={() => handleSort("amount")}
            >
              Amount {sortKey === "amount" ? (sortDir === "asc" ? "↑" : "↓") : ""}
            </th>
            <th className="py-3 pr-4">Asset</th>
            <th className="py-3 pr-4">Status</th>
            <th className="py-3 pr-4">Exchange</th>
            <th
              className="py-3 cursor-pointer hover:text-gray-700"
              onClick={() => handleSort("createdAt")}
            >
              Created {sortKey === "createdAt" ? (sortDir === "asc" ? "↑" : "↓") : ""}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {sorted.map((transfer) => (
            <tr key={transfer.id} className="hover:bg-gray-50 transition-colors">
              <td className="py-3 pr-4 font-mono text-gray-600">{truncateId(transfer.id)}</td>
              <td className="py-3 pr-4 font-medium">{transfer.amount}</td>
              <td className="py-3 pr-4 text-gray-600">{transfer.asset}</td>
              <td className="py-3 pr-4">
                <StatusBadge status={transfer.status} />
              </td>
              <td className="py-3 pr-4 text-gray-500">
                {transfer.integrationId?.split(":")[0] ?? "—"}
              </td>
              <td className="py-3 text-gray-500">
                {new Date(transfer.createdAt).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
