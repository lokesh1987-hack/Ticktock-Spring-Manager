"use client";

import { useState, useMemo } from "react";
import { TimesheetEntry, TimesheetEntryInput } from "@/types";
import { useTimesheetEntries } from "@/hooks/useTimesheetEntries";
import { AddEntryModal } from "@/components/timesheets/AddEntryModal";
import { TimesheetEntryRow } from "@/components/timesheets/TimesheetEntryRow";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { formatDayMonth, formatDateRange } from "@/lib/utils";

interface TimesheetDetailProps {
  timesheetId: string;
}

export function TimesheetDetail({ timesheetId }: TimesheetDetailProps) {
  const { entries, timesheet, isLoading, error, addEntry, updateEntry, deleteEntry } =
    useTimesheetEntries(timesheetId);

  const [modalOpen, setModalOpen] = useState(false);
  const [editEntry, setEditEntry] = useState<TimesheetEntry | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");

  // Generate all weekdays between startDate and endDate
  const weekDays = useMemo(() => {
    if (!timesheet) return [];
    const days: string[] = [];
    const start = new Date(timesheet.startDate);
    const end = new Date(timesheet.endDate);
    const cur = new Date(start);
    while (cur <= end) {
      days.push(cur.toISOString().split("T")[0]);
      cur.setDate(cur.getDate() + 1);
    }
    return days;
  }, [timesheet]);

  const entriesByDate = useMemo(() => {
    const map: Record<string, TimesheetEntry[]> = {};
    for (const entry of entries) {
      if (!map[entry.date]) map[entry.date] = [];
      map[entry.date].push(entry);
    }
    return map;
  }, [entries]);

  const totalHours = entries.reduce((sum, e) => sum + e.hours, 0);
  const targetHours = 40;
  const progressPct = Math.min((totalHours / targetHours) * 100, 100);

  const openAddModal = (date: string) => {
    setEditEntry(null);
    setSelectedDate(date);
    setModalOpen(true);
  };

  const openEditModal = (entry: TimesheetEntry) => {
    setEditEntry(entry);
    setSelectedDate(entry.date);
    setModalOpen(true);
  };

  const handleSubmit = async (data: TimesheetEntryInput) => {
    if (editEntry) {
      await updateEntry(editEntry.id, data);
    } else {
      await addEntry(data);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-24">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !timesheet) {
    return (
      <div className="text-center py-16 text-sm text-red-500">
        {error ?? "Timesheet not found"}
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100">
          <div className="flex flex-col gap-3 items-start md:flex-row md:justify-between">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">
                This week&apos;s timesheet
              </h1>
              <p className="mt-0.5 text-sm text-gray-500">
                {formatDateRange(timesheet.startDate, timesheet.endDate)}
              </p>
            </div>
            <div className="w-full md:w-auto md:text-right">
              <div className="flex items-center gap-2 justify-center md:justify-end mb-1.5">
                <span className="text-sm font-semibold text-gray-900">
                  {totalHours}/{targetHours} hrs
                </span>
                <span className="text-xs text-gray-400">{Math.round(progressPct)}%</span>
              </div>
              <div className="w-full md:w-40 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-orange-400 rounded-full transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Daily entries */}
        <div className="divide-y divide-gray-200">
          {weekDays.map((date) => {
            const dayEntries = entriesByDate[date] ?? [];
            const label = formatDayMonth(date);

            return (
              <div key={date} className="px-4 py-3 md:px-6 md:py-4">
                <div className="flex gap-3 md:gap-6">
                  {/* Day label */}
                  <div className="w-14 shrink-0 pt-3">
                    <span className="text-sm font-medium text-gray-700">{label}</span>
                  </div>

                  {/* Entries */}
                  <div className="flex-1">
                    <div className="space-y-0.5">
                      {dayEntries.map((entry) => (
                        <TimesheetEntryRow
                          key={entry.id}
                          entry={entry}
                          onEdit={openEditModal}
                          onDelete={deleteEntry}
                        />
                      ))}
                    </div>

                    {/* Add new task */}
                    <button
                      onClick={() => openAddModal(date)}
                      className={`mt-2 w-full flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm text-blue-500 hover:text-blue-700 border transition-colors ${
                        dayEntries.length === 0
                          ? "border-blue-100 bg-blue-50/50 hover:bg-blue-50"
                          : "border-transparent hover:border-gray-200 hover:bg-gray-50/50"
                      }`}
                    >
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Add new task
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <AddEntryModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditEntry(null); }}
        onSubmit={handleSubmit}
        initialDate={selectedDate}
        editEntry={editEntry}
        availableDates={weekDays}
      />
    </>
  );
}
