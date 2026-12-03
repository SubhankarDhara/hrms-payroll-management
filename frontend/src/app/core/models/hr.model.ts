export type EmployeeLifecycleStatus =
  | 'ONBOARDING'
  | 'ACTIVE'
  | 'PROBATION'
  | 'CONFIRMED'
  | 'RESIGNED'
  | 'TERMINATED'
  | 'EXIT_COMPLETED';

export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERN';

export interface CompanyRecord {
  id: number;
  code: string;
  name: string;
  legalName: string;
  gstin: string;
  pan: string;
  pfNumber: string;
  esiNumber: string;
  financialYearStart: string;
  workweek: string;
  active: boolean;
}

export interface BranchRecord {
  id: number;
  companyId: number;
  code: string;
  name: string;
  city: string;
  state: string;
  timezone: string;
  headOffice: boolean;
}

export interface DepartmentRecord {
  id: number;
  companyId: number;
  name: string;
  code: string;
  headName: string;
  headcount: number;
}

export interface DesignationRecord {
  id: number;
  name: string;
  grade: string;
  level: number;
}

export interface EmployeeRecord {
  id: number;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  branchName: string;
  department: string;
  designation: string;
  reportingManager: string;
  employmentType: EmploymentType;
  joiningDate: string;
  probationMonths: number;
  status: EmployeeLifecycleStatus;
  ctcAnnual: number;
  location: string;
  panMasked: string;
  uanNumber: string;
  bankMasked: string;
  emergencyContact: string;
}

export interface EmployeeHistoryEvent {
  id: number;
  employeeId: number;
  eventType: string;
  effectiveDate: string;
  summary: string;
  actor: string;
}

export type CandidateStage =
  | 'APPLIED'
  | 'SCREENING'
  | 'INTERVIEW'
  | 'TECHNICAL_ROUND'
  | 'HR_ROUND'
  | 'SELECTED'
  | 'OFFER_RELEASED'
  | 'JOINED'
  | 'REJECTED';

export interface JobPosting {
  id: number;
  code: string;
  title: string;
  department: string;
  location: string;
  employmentType: EmploymentType;
  openings: number;
  applicantsCount: number;
  status: 'OPEN' | 'PAUSED' | 'CLOSED';
}

export interface CandidateApplication {
  id: number;
  jobId: number;
  jobTitle: string;
  candidateName: string;
  email: string;
  phone: string;
  experienceYears: number;
  currentCtc: number;
  expectedCtc: number;
  stage: CandidateStage;
  interviewer: string;
  rating: number | null;
  appliedDate: string;
}

export interface OnboardingTask {
  id: number;
  employeeName: string;
  employeeCode: string;
  department: string;
  joiningDate: string;
  checklistDone: number;
  checklistTotal: number;
  kycStatus: 'VERIFIED' | 'PENDING';
  bankCollected: boolean;
  policyAccepted: boolean;
  assetAllocated: boolean;
  status: 'IN_PROGRESS' | 'COMPLETED';
}

export type AttendanceStatus =
  | 'PRESENT'
  | 'ABSENT'
  | 'HALF_DAY'
  | 'WEEKLY_OFF'
  | 'HOLIDAY'
  | 'PAID_LEAVE'
  | 'UNPAID_LEAVE'
  | 'WORK_FROM_HOME'
  | 'ON_DUTY';

export interface AttendanceRecord {
  id: number;
  employeeCode: string;
  employeeName: string;
  department: string;
  date: string;
  shiftName: string;
  checkIn: string | null;
  checkOut: string | null;
  workHours: number;
  overtimeHours: number;
  source: 'WEB' | 'BIOMETRIC' | 'GPS' | 'MANUAL';
  status: AttendanceStatus;
  regularizationStatus: 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED';
}

export interface LeaveBalance {
  leaveTypeCode: string;
  leaveTypeName: string;
  allocated: number;
  used: number;
  pending: number;
  available: number;
  carryForwardMax: number;
}

export interface LeaveApplication {
  id: number;
  employeeCode: string;
  employeeName: string;
  department: string;
  leaveType: string;
  fromDate: string;
  toDate: string;
  days: number;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  approverName: string;
}

export interface ShiftDefinition {
  id: number;
  code: string;
  name: string;
  shiftType: 'FIXED' | 'ROTATIONAL' | 'NIGHT' | 'FLEXIBLE';
  startTime: string;
  endTime: string;
  graceMinutes: number;
  assignedCount: number;
}

export interface ShiftRosterAssignment {
  id: number;
  employeeCode: string;
  employeeName: string;
  department: string;
  shiftCode: string;
  shiftName: string;
  weekRange: string;
  weeklyOff: string;
  status: 'ACTIVE' | 'SWAPPED' | 'PENDING';
}

export interface SalaryComponentRule {
  id: number;
  code: string;
  name: string;
  category: 'EARNING' | 'DEDUCTION';
  calculationType: 'PERCENT_OF_BASIC' | 'PERCENT_OF_GROSS' | 'FIXED_MONTHLY' | 'STATUTORY_SLAB';
  formulaValue: string;
  taxable: boolean;
  statutory: boolean;
}

export interface SalaryStructure {
  id: number;
  name: string;
  code: string;
  effectiveFrom: string;
  basicPct: number;
  hraPct: number;
  conveyanceFixed: number;
  pfEmployerPct: number;
  pfEmployeePct: number;
  esiApplicableLimit: number;
  ptMonthly: number;
  assignedEmployees: number;
}

export interface PayrollEmployeeLine {
  employeeId: number;
  employeeCode: string;
  employeeName: string;
  department: string;
  payableDays: number;
  basic: number;
  hra: number;
  allowances: number;
  overtimePay: number;
  grossSalary: number;
  pfEmployee: number;
  esiEmployee: number;
  professionalTax: number;
  tds: number;
  totalDeductions: number;
  netSalary: number;
}

export interface PayrollRun {
  id: number;
  periodLabel: string;
  payDate: string;
  status: 'DRAFT' | 'CALCULATED' | 'VALIDATED' | 'APPROVED' | 'FINALIZED';
  employeeCount: number;
  totalGross: number;
  totalDeductions: number;
  totalNet: number;
  lines: PayrollEmployeeLine[];
}

export interface PerformanceGoal {
  id: number;
  employeeName: string;
  cycleName: string;
  goalTitle: string;
  weightage: number;
  progressPct: number;
  selfRating: number | null;
  managerRating: number | null;
  status: 'ON_TRACK' | 'AT_RISK' | 'REVIEWED';
}

export interface ExpenseClaim {
  id: number;
  employeeName: string;
  category: string;
  title: string;
  expenseDate: string;
  amount: number;
  receiptName: string;
  status: 'SUBMITTED' | 'MANAGER_APPROVED' | 'FINANCE_APPROVED' | 'PAID' | 'REJECTED';
}

export interface AssetItem {
  id: number;
  assetCode: string;
  name: string;
  category: 'LAPTOP' | 'DESKTOP' | 'MOBILE' | 'ACCESSORY';
  serialNumber: string;
  assignedTo: string | null;
  assignedDate: string | null;
  condition: 'EXCELLENT' | 'GOOD' | 'MAINTENANCE' | 'DAMAGED';
  status: 'AVAILABLE' | 'ASSIGNED' | 'MAINTENANCE';
}

export interface TrainingProgram {
  id: number;
  title: string;
  category: string;
  instructor: string;
  scheduleDate: string;
  durationHours: number;
  enrolledCount: number;
  completionRate: number;
  status: 'UPCOMING' | 'ONGOING' | 'COMPLETED';
}

export interface SeparationRequest {
  id: number;
  employeeCode: string;
  employeeName: string;
  department: string;
  resignationDate: string;
  lastWorkingDay: string;
  noticeDays: number;
  ktCompleted: boolean;
  assetsReturned: boolean;
  fnfAmount: number;
  status: 'SUBMITTED' | 'NOTICE_PERIOD' | 'CLEARANCE' | 'FNF_PROCESSED' | 'COMPLETED';
}

export interface RoleSummary {
  id: number;
  code: string;
  name: string;
  description: string;
  systemRole: boolean;
  userCount: number;
  permissions: string[];
}

export interface TenantUserAccount {
  id: number;
  fullName: string;
  email: string;
  roleCode: string;
  companyName: string;
  mfaEnabled: boolean;
  status: 'ACTIVE' | 'INVITED' | 'LOCKED';
  lastLogin: string;
}

export interface HolidayItem {
  id: number;
  date: string;
  name: string;
  type: 'NATIONAL' | 'REGIONAL' | 'COMPANY';
  branch: string;
}
