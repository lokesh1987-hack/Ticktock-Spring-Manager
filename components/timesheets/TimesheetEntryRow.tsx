"use client";

import { useState, useRef, useEffect } from "react";
import { TimesheetEntry } from "@/types";

interface TimesheetEntryRowProps {
  entry: TimesheetEntry;
  onEdit: (entry: TimesheetEntry) => void;
  onDelete: (entryId: string) => void;
}

export function TimesheetEntryRow({
  entry,
  onEdit,
  onDelete,
}: TimesheetEntryRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  return (
    <div className="flex flex-col-reverse md:flex-row md:items-center justify-between py-1 px-1 mb-1 md:py-2 md:px-4 hover:bg-gray-50/60 rounded-lg transition-colors border border-[#E5E7EB] group">
      <span className="text-sm text-gray-800 flex-1 py-3 px-2 md:px-3 md:py-1">{entry.description}</span>
        <div className="flex items-center justify-end gap-3 ">
          <span className="text-sm text-gray-500">{entry.hours} hrs</span>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded bg-blue-50 text-blue-700 text-xs font-medium border border-blue-100">
            {entry.project}
          </span>
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="opacity-100 p-1 rounded hover:bg-gray-200 transition-all text-gray-400 hover:text-gray-600"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                <circle cx="5" cy="12" r="1.5" />
                <circle cx="12" cy="12" r="1.5" />
                <circle cx="19" cy="12" r="1.5" />
              </svg>
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-7 w-28 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-20">
                <button
                  onClick={() => {
                    onEdit(entry);
                    setMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => {
                    onDelete(entry.id);
                    setMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
    </div>
  );
}
