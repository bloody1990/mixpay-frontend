import React, { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import apiClient from "../api/client";
import type { ConversionQuote, Token } from "../types";

// Dead import — useExchangeRate was the old hook that fetched rates from the pricing service directly.
// Replaced by the conversion quotes API which gives a locked rate + fee breakdown.
// Keeping the import commented so we remember what was here.
// import { useExchangeRate } from "../hooks/useExchangeRate";

interface ConversionWidgetProps {
  onQuoteAccepted?: (quote: ConversionQuote) => void;
}

async function fetchSupportedTokens(): Promise<Token[]> {
  const { data } = await apiClient.get<Token[]>("/v1/clients/me/supported-tokens");
  return data;
}

async function fetchPayerTokens(): Promise<Token[]> {
  const { data } = await apiClient.get<Token[]>("/v1/clients/me/payer-tokens");
  return data;
}

async function createQuote(input: {
  fromAsset: string;
  toAsset: string;
  fromAmount: string;
}): Promise<ConversionQuote> {
  const { data } = await apiClient.post<ConversionQuote>("/v1/conversion/quotes", input);
  return data;
}

async function acceptQuote(quoteId: string): Promise<ConversionQuote> {
  const { data } = await apiClient.post<ConversionQuote>(
    `/v1/conversion/quotes/${quoteId}/accept`
  );
  return data;
}

export function ConversionWidget({ onQuoteAccepted }: ConversionWidgetProps) {
  const [fromAsset, setFromAsset] = useState("");
  const [toAsset, setToAsset] = useState("");
  const [amount, setAmount] = useState("");
  const [activeQuote, setActiveQuote] = useState<ConversionQuote | null>(null);

  const { data: payerTokens, isLoading: tokensLoading } = useQuery({
    queryKey: ["payer-tokens"],
    queryFn: fetchPayerTokens,
  });

  const { data: supportedTokens } = useQuery({
    queryKey: ["supported-tokens"],
    queryFn: fetchSupportedTokens,
  });

  const quoteMutation = useMutation({
    mutationFn: createQuote,
    onSuccess: (quote) => setActiveQuote(quote),
    onError: () => setActiveQuote(null),
  });

  const acceptMutation = useMutation({
    mutationFn: acceptQuote,
    onSuccess: (quote) => {
      onQuoteAccepted?.(quote);
      setActiveQuote(null);
      setAmount("");
    },
  });

  const isConversionConfigured =
    supportedTokens && supportedTokens.length > 0;

  if (tokensLoading) {
    return <div className="text-sm text-gray-500">Loading conversion options…</div>;
  }

  if (!isConversionConfigured) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm text-amber-800">
          Conversion is not configured for your account. Contact support or configure your
          preferred settlement asset in account settings.
        </p>
      </div>
    );
  }

  const quoteExpired =
    activeQuote && new Date(activeQuote.expiresAt) < new Date();

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-4">
      <h3 className="text-sm font-semibold text-gray-700">Convert assets</h3>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1">From</label>
          <select
            value={fromAsset}
            onChange={(e) => {
              setFromAsset(e.target.value);
              setActiveQuote(null);
            }}
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">Select asset</option>
            {payerTokens?.map((t) => (
              <option key={t.id} value={t.symbol}>
                {t.symbol} — {t.blockchainName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">To</label>
          <select
            value={toAsset}
            onChange={(e) => {
              setToAsset(e.target.value);
              setActiveQuote(null);
            }}
            className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">Select asset</option>
            {supportedTokens?.map((t) => (
              <option key={t.id} value={t.symbol}>
                {t.symbol}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs text-gray-500 mb-1">Amount</label>
        <input
          type="number"
          value={amount}
          onChange={(e) => {
            setAmount(e.target.value);
            setActiveQuote(null);
          }}
          placeholder="0.00"
          className="w-full rounded border border-gray-300 px-3 py-2 text-sm"
        />
      </div>

      <button
        onClick={() =>
          quoteMutation.mutate({ fromAsset, toAsset, fromAmount: amount })
        }
        disabled={!fromAsset || !toAsset || !amount || quoteMutation.isPending}
        className="w-full rounded bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {quoteMutation.isPending ? "Getting quote…" : "Get quote"}
      </button>

      {quoteMutation.isError && (
        <p className="text-xs text-red-600">
          Could not get quote. Check that this conversion pair is supported.
        </p>
      )}

      {activeQuote && !quoteExpired && (
        <div className="rounded border border-gray-100 bg-gray-50 p-3 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">You send</span>
            <span className="font-medium">
              {activeQuote.fromAmount} {activeQuote.fromAsset}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">You receive</span>
            <span className="font-medium text-green-700">
              {activeQuote.toAmount} {activeQuote.toAsset}
            </span>
          </div>
          <div className="flex justify-between text-xs text-gray-400">
            <span>Fee</span>
            <span>
              {activeQuote.fee} {activeQuote.feeAsset}
            </span>
          </div>
          <div className="flex justify-between text-xs text-gray-400">
            <span>Rate</span>
            <span>{activeQuote.exchangeRate.toFixed(6)}</span>
          </div>
          <p className="text-xs text-gray-400">
            Quote expires {new Date(activeQuote.expiresAt).toLocaleTimeString()}
          </p>
          <button
            onClick={() => acceptMutation.mutate(activeQuote.id)}
            disabled={acceptMutation.isPending}
            className="w-full rounded bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
          >
            {acceptMutation.isPending ? "Accepting…" : "Accept quote"}
          </button>
        </div>
      )}

      {quoteExpired && (
        <p className="text-xs text-amber-600">
          Quote expired — get a new quote to continue.
        </p>
      )}
    </div>
  );
}
