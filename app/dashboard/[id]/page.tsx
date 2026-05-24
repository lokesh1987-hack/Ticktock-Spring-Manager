import Link from "next/link";
import { TimesheetDetail } from "@/components/timesheets/TimesheetDetail";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function TimesheetPage({ params }: Props) {
  const { id } = await params;

  return (
    <div>
      <div className="mb-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to timesheets
        </Link>
      </div>
      <TimesheetDetail timesheetId={id} />
    </div>
  );
}
