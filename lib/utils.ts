import { TimesheetStatus } from "@/types";

export function formatDateRange(startDate: string, endDate: string): string {
  const start = new Date(startDate);
  const end = new Date(endDate);

  const startDay = start.getDate();
  const endDay = end.getDate();
  const startMonth = start.toLocaleString("en-US", { month: "long" });
  const endMonth = end.toLocaleString("en-US", { month: "long" });
  const year = end.getFullYear();

  if (startMonth === endMonth) {
    return `${startDay} - ${endDay} ${startMonth}, ${year}`;
  }
  return `${startDay} ${startMonth} - ${endDay} ${endMonth}, ${year}`;
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDayMonth(date: string): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function getStatusColor(status: TimesheetStatus): string {
  switch (status) {
    case "completed":
      return "text-green-700 bg-green-50 border-green-200";
    case "incomplete":
      return "text-yellow-700 bg-yellow-50 border-yellow-200";
    case "missing":
      return "text-pink-700 bg-pink-50 border-pink-200";
  }
}

export function getStatusLabel(status: TimesheetStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}
