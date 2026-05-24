import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { MOCK_ENTRIES, MOCK_TIMESHEETS } from "@/lib/mock-data";
import { TimesheetEntryInput } from "@/types";

// In-memory store for created entries (in production, use a database)
const runtimeEntries: Record<string, (typeof MOCK_ENTRIES)[string]> = {};

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const timesheet = MOCK_TIMESHEETS.find((ts) => ts.id === id);

  if (!timesheet) {
    return NextResponse.json({ error: "Timesheet not found" }, { status: 404 });
  }

  const entries = runtimeEntries[id] ?? MOCK_ENTRIES[id] ?? [];

  return NextResponse.json({ data: entries, timesheet });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const timesheet = MOCK_TIMESHEETS.find((ts) => ts.id === id);

  if (!timesheet) {
    return NextResponse.json({ error: "Timesheet not found" }, { status: 404 });
  }

  const body: TimesheetEntryInput = await request.json();

  // Validation
  if (!body.project || !body.typeOfWork || !body.description || !body.hours) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 }
    );
  }

  if (body.hours <= 0 || body.hours > 24) {
    return NextResponse.json(
      { error: "Hours must be between 1 and 24" },
      { status: 400 }
    );
  }

  const newEntry = {
    id: `e-${id}-${Date.now()}`,
    timesheetId: id,
    date: body.date,
    project: body.project,
    typeOfWork: body.typeOfWork,
    description: body.description,
    hours: body.hours,
    notes: body.notes ?? "",
  };

  if (!runtimeEntries[id]) {
    runtimeEntries[id] = [...(MOCK_ENTRIES[id] ?? [])];
  }
  runtimeEntries[id].push(newEntry);

  return NextResponse.json({ data: newEntry }, { status: 201 });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body: TimesheetEntryInput & { entryId: string } = await request.json();

  if (!runtimeEntries[id]) {
    runtimeEntries[id] = [...(MOCK_ENTRIES[id] ?? [])];
  }

  const idx = runtimeEntries[id].findIndex((e) => e.id === body.entryId);
  if (idx === -1) {
    return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  }

  runtimeEntries[id][idx] = {
    ...runtimeEntries[id][idx],
    project: body.project,
    typeOfWork: body.typeOfWork,
    description: body.description,
    hours: body.hours,
    notes: body.notes ?? "",
    date: body.date,
  };

  return NextResponse.json({ data: runtimeEntries[id][idx] });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const entryId = searchParams.get("entryId");

  if (!entryId) {
    return NextResponse.json({ error: "entryId required" }, { status: 400 });
  }

  if (!runtimeEntries[id]) {
    runtimeEntries[id] = [...(MOCK_ENTRIES[id] ?? [])];
  }

  runtimeEntries[id] = runtimeEntries[id].filter((e) => e.id !== entryId);

  return NextResponse.json({ success: true });
}
