"use client";

import { useState, useEffect, useCallback } from "react";
import { Timesheet, TimesheetEntry, TimesheetEntryInput } from "@/types";

interface UseEntriesResult {
  entries: TimesheetEntry[];
  timesheet: Timesheet | null;
  isLoading: boolean;
  error: string | null;
  addEntry: (data: TimesheetEntryInput) => Promise<void>;
  updateEntry: (entryId: string, data: TimesheetEntryInput) => Promise<void>;
  deleteEntry: (entryId: string) => Promise<void>;
}

export function useTimesheetEntries(timesheetId: string): UseEntriesResult {
  const [entries, setEntries] = useState<TimesheetEntry[]>([]);
  const [timesheet, setTimesheet] = useState<Timesheet | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEntries = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/timesheets/${timesheetId}/entries`);
      if (!res.ok) throw new Error("Failed to fetch entries");
      const json = await res.json();
      setEntries(json.data);
      setTimesheet(json.timesheet);
    } catch {
      setError("Failed to load timesheet entries.");
    } finally {
      setIsLoading(false);
    }
  }, [timesheetId]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const addEntry = useCallback(
    async (data: TimesheetEntryInput) => {
      const res = await fetch(`/api/timesheets/${timesheetId}/entries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed to add entry");
      }
      await fetchEntries();
    },
    [timesheetId, fetchEntries]
  );

  const updateEntry = useCallback(
    async (entryId: string, data: TimesheetEntryInput) => {
      const res = await fetch(`/api/timesheets/${timesheetId}/entries`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, entryId }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Failed to update entry");
      }
      await fetchEntries();
    },
    [timesheetId, fetchEntries]
  );

  const deleteEntry = useCallback(
    async (entryId: string) => {
      const res = await fetch(
        `/api/timesheets/${timesheetId}/entries?entryId=${entryId}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Failed to delete entry");
      await fetchEntries();
    },
    [timesheetId, fetchEntries]
  );

  return { entries, timesheet, isLoading, error, addEntry, updateEntry, deleteEntry };
}
