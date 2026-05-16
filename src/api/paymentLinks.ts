import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import apiClient from "./client";
import type { PaymentLink } from "../types";

// --- API functions ---

export async function listPaymentLinks(): Promise<PaymentLink[]> {
  const { data } = await apiClient.get<PaymentLink[]>("/v1/payment-links");
  return data;
}

export async function getPaymentLink(linkId: string): Promise<PaymentLink> {
  const { data } = await apiClient.get<PaymentLink>(`/v1/payment-links/${linkId}`);
  return data;
}

export interface CreatePaymentLinkInput {
  amount: string;
  currency: string;
  description?: string;
  expiresAt?: string;
}

export async function createPaymentLink(input: CreatePaymentLinkInput): Promise<PaymentLink> {
  const { data } = await apiClient.post<PaymentLink>("/v1/payment-links", input);
  return data;
}

// --- React Query hooks ---

export function usePaymentLinks() {
  return useQuery({
    queryKey: ["payment-links"],
    queryFn: listPaymentLinks,
    staleTime: 30_000,
  });
}

export function usePaymentLink(linkId: string) {
  return useQuery({
    queryKey: ["payment-links", linkId],
    queryFn: () => getPaymentLink(linkId),
    enabled: Boolean(linkId),
  });
}

export function useCreatePaymentLink() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPaymentLink,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["payment-links"] });
    },
  });
}
