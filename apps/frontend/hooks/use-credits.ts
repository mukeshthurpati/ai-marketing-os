'use client';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';
import type { CreditBalance } from '../types';

export function useCredits() {
  const { data, isLoading, error, refetch } = useQuery<{ data: CreditBalance }>({
    queryKey: ['credits', 'balance'],
    queryFn: () => api.credits.balance() as any,
    refetchInterval: 30000, // Refresh every 30s
    staleTime: 15000,
  });

  const balance: CreditBalance | null = (data as any)?.data ?? null;

  const isLow = balance ? balance.available < 20 : false;
  const isEmpty = balance ? balance.available === 0 : false;
  const usagePercent = balance && balance.total > 0
    ? Math.round(((balance.total - balance.available - balance.reserved) / balance.total) * 100)
    : 0;

  return {
    balance,
    available: balance?.available ?? 0,
    reserved: balance?.reserved ?? 0,
    total: balance?.total ?? 0,
    isLow,
    isEmpty,
    usagePercent,
    isLoading,
    error,
    refetch,
  };
}

export function useCreditEstimate(operation: string, durationMinutes?: number) {
  return useQuery({
    queryKey: ['credits', 'estimate', operation, durationMinutes],
    queryFn: () => api.credits.estimate({ operation, durationMinutes }) as any,
    enabled: !!operation,
    staleTime: Infinity,
  });
}
