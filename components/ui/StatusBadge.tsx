import { TimesheetStatus } from "@/types";
import { getStatusColor, getStatusLabel } from "@/lib/utils";

interface StatusBadgeProps {
  status: TimesheetStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold tracking-wide uppercase border ${getStatusColor(status)}`}
    >
      {getStatusLabel(status)}
    </span>
  );
}
