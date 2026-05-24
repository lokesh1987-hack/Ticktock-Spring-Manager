export type TimesheetStatus = "completed" | "incomplete" | "missing";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: "employee" | "manager";
}

export interface Timesheet {
  id: string;
  userId: string;
  weekNumber: number;
  startDate: string;
  endDate: string;
  status: TimesheetStatus;
  totalHours: number;
}

export interface TimesheetEntry {
  id: string;
  timesheetId: string;
  date: string;
  project: string;
  typeOfWork: string;
  description: string;
  hours: number;
  notes?: string;
}

export interface TimesheetEntryInput {
  date: string;
  project: string;
  typeOfWork: string;
  description: string;
  hours: number;
  notes?: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
