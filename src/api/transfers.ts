import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "./client";
import type { Transfer } from "../types";

export async function listTransfers(limit = 100): Promise<Transfer[]> {
  const { data } = await apiClient.get<Transfer[]>("/v1/transfers", {
    params: { limit },
  });
  return data;
}

export async function getTransfer(transferId: string): Promise<Transfer> {
  const { data } = await apiClient.get<Transfer>(`/v1/transfers/${transferId}`);
  return data;
}

export interface CreateTransferInput {
  paymentLinkId?: string;
  amount: string;
  asset: string;
  destinationAddress?: string;
  integrationId?: string;
}

export async function createTransfer(input: CreateTransferInput): Promise<Transfer> {
  const { data } = await apiClient.post<Transfer>("/v1/transfers", input);
  return data;
}

// --- React Query hooks ---

const PENDING_STATUSES = ["pending", "processing", "requires_action"] as const;

export function useTransfers() {
  return useQuery({
    queryKey: ["transfers"],
    queryFn: listTransfers,
    // Poll every 5s when there are pending transfers in the result
    // TODO: switch to websocket/SSE for real-time updates — Marco has this on the roadmap
    // For now polling is fine, most merchants don't have high transfer volume
    refetchInterval: (query) => {
      const data = query.state.data;
      if (data?.some((t) => PENDING_STATUSES.includes(t.status as any))) {
        return 5_000;
      }
      return false;
    },
  });
}

export function useTransfer(transferId: string) {
  return useQuery({
    queryKey: ["transfers", transferId],
    queryFn: () => getTransfer(transferId),
    enabled: Boolean(transferId),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status && PENDING_STATUSES.includes(status as any) ? 3_000 : false;
    },
  });
}

export function useCreateTransfer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTransfer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transfers"] });
    },
  });
}
