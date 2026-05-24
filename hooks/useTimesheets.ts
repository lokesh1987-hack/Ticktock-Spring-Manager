"use client";

import { useState, useEffect } from "react";
import { Timesheet, TimesheetStatus } from "@/types";

interface UseTimesheetsParams {
  page: number;
  pageSize: number;
  status?: TimesheetStatus | "";
  dateRange?: string;
}

interface UseTimesheetsResult {
  timesheets: Timesheet[];
  total: number;
  totalPages: number;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function usePaginatedTimesheets({
  page,
  pageSize,
  status,
  dateRange,
}: UseTimesheetsParams): UseTimesheetsResult {
  const [timesheets, setTimesheets] = useState<Timesheet[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchTimesheets() {
      setIsLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(page),
          pageSize: String(pageSize),
        });
        if (status) params.set("status", status);
        if (dateRange) params.set("dateRange", dateRange);

        const res = await fetch(`/api/timesheets?${params}`, {
          signal: controller.signal,
        });

        if (!res.ok) throw new Error("Failed to fetch timesheets");

        const json = await res.json();
        setTimesheets(json.data);
        setTotal(json.total);
        setTotalPages(json.totalPages);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setError("Failed to load timesheets. Please try again.");
        }
      } finally {
        setIsLoading(false);
      }
    }

    fetchTimesheets();
    return () => controller.abort();
  }, [page, pageSize, status, dateRange, tick]);

  return {
    timesheets,
    total,
    totalPages,
    isLoading,
    error,
    refetch: () => setTick((t) => t + 1),
  };
}
