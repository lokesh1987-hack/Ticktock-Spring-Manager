import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { MOCK_TIMESHEETS } from "@/lib/mock-data";
import { TimesheetStatus } from "@/types";

export async function GET(request: NextRequest) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") ?? "1", 10);
  const pageSize = parseInt(searchParams.get("pageSize") ?? "5", 10);
  const status = searchParams.get("status") as TimesheetStatus | null;
  const dateRange = searchParams.get("dateRange");

  let timesheets = MOCK_TIMESHEETS.filter(
    (ts) => ts.userId === "user-1" // In a real app, use session.user.id
  );

  // Filter by status
  if (status) {
    timesheets = timesheets.filter((ts) => ts.status === status);
  }

  // Filter by date range (e.g., "2024-01" for January 2024)
  if (dateRange) {
    timesheets = timesheets.filter(
      (ts) =>
        ts.startDate.startsWith(dateRange) || ts.endDate.startsWith(dateRange)
    );
  }

  const total = timesheets.length;
  const totalPages = Math.ceil(total / pageSize);
  const paginatedTimesheets = timesheets.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  return NextResponse.json({
    data: paginatedTimesheets,
    total,
    page,
    pageSize,
    totalPages,
  });
}
