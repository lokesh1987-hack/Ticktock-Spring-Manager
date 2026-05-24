"use client";

import { useState, useEffect } from "react";
import { TimesheetEntry, TimesheetEntryInput } from "@/types";
import { PROJECTS, WORK_TYPES } from "@/lib/mock-data";

interface AddEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: TimesheetEntryInput) => Promise<void>;
  initialDate?: string;
  editEntry?: TimesheetEntry | null;
  availableDates: string[];
}

const EMPTY_FORM: TimesheetEntryInput = {
  date: "",
  project: "",
  typeOfWork: "",
  description: "",
  hours: 1,
  notes: "",
};

export function AddEntryModal({
  isOpen,
  onClose,
  onSubmit,
  initialDate,
  editEntry,
  availableDates,
}: AddEntryModalProps) {
  const [form, setForm] = useState<TimesheetEntryInput>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof TimesheetEntryInput, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (editEntry) {
      setForm({
        date: editEntry.date,
        project: editEntry.project,
        typeOfWork: editEntry.typeOfWork,
        description: editEntry.description,
        hours: editEntry.hours,
        notes: editEntry.notes ?? "",
      });
    } else {
      setForm({ ...EMPTY_FORM, date: initialDate ?? "" });
    }
    setErrors({});
    setSubmitError("");
  }, [editEntry, initialDate, isOpen]);

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof TimesheetEntryInput, string>> = {};
    if (!form.date) newErrors.date = "Date is required";
    if (!form.project) newErrors.project = "Project is required";
    if (!form.typeOfWork) newErrors.typeOfWork = "Type of work is required";
    if (!form.description.trim()) newErrors.description = "Description is required";
    if (!form.hours || form.hours <= 0) newErrors.hours = "Hours must be greater than 0";
    if (form.hours > 24) newErrors.hours = "Hours cannot exceed 24";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setIsSubmitting(true);
    setSubmitError("");
    try {
      await onSubmit(form);
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to save entry");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleHoursChange = (delta: number) => {
    setForm((f) => ({ ...f, hours: Math.max(1, Math.min(24, f.hours + delta)) }));
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">
            {editEntry ? "Edit Entry" : "Add New Entry"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          {submitError && (
            <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-sm text-red-700">
              {submitError}
            </div>
          )}

          {/* Date */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Date <span className="text-red-500">*</span>
            </label>
            <select
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              className={`w-full border rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.date ? "border-red-400" : "border-gray-300"}`}
            >
              <option value="">Select date</option>
              {availableDates.map((d) => (
                <option key={d} value={d}>
                  {new Date(d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                </option>
              ))}
            </select>
            {errors.date && <p className="mt-1 text-xs text-red-500">{errors.date}</p>}
          </div>

          {/* Select Project */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Select Project <span className="text-red-500">*</span>
            </label>
            <select
              value={form.project}
              onChange={(e) => setForm((f) => ({ ...f, project: e.target.value }))}
              className={`w-full border rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.project ? "border-red-400" : "border-gray-300"}`}
            >
              <option value="">Project Name</option>
              {PROJECTS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
            {errors.project && <p className="mt-1 text-xs text-red-500">{errors.project}</p>}
          </div>

          {/* Type of Work */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Type of Work <span className="text-red-500">*</span>
            </label>
            <select
              value={form.typeOfWork}
              onChange={(e) => setForm((f) => ({ ...f, typeOfWork: e.target.value }))}
              className={`w-full border rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.typeOfWork ? "border-red-400" : "border-gray-300"}`}
            >
              <option value="">Bug fixes</option>
              {WORK_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            {errors.typeOfWork && <p className="mt-1 text-xs text-red-500">{errors.typeOfWork}</p>}
          </div>

          {/* Task Description */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Task description <span className="text-red-500">*</span>
            </label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Write text here ..."
              rows={4}
              className={`w-full border rounded-lg px-3 py-2 text-sm text-gray-900 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.description ? "border-red-400" : "border-gray-300"}`}
            />
            {errors.description && <p className="mt-1 text-xs text-red-500">{errors.description}</p>}
            <p className="mt-1 text-xs text-gray-400">A note for extra info</p>
          </div>

          {/* Hours */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Hours <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleHoursChange(-1)}
                className="h-8 w-8 flex items-center justify-center border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors text-lg font-medium"
              >
                −
              </button>
              <span className="w-10 text-center text-sm font-medium text-gray-900">
                {form.hours}
              </span>
              <button
                type="button"
                onClick={() => handleHoursChange(1)}
                className="h-8 w-8 flex items-center justify-center border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors text-lg font-medium"
              >
                +
              </button>
            </div>
            {errors.hours && <p className="mt-1 text-xs text-red-500">{errors.hours}</p>}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-3 px-6 py-4 border-t border-gray-100">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium py-2 px-4 rounded-lg transition-colors"
          >
            {isSubmitting ? "Saving..." : editEntry ? "Update entry" : "Add entry"}
          </button>
          <button
            onClick={onClose}
            className="text-sm text-gray-500 hover:text-gray-700 transition-colors px-2"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
