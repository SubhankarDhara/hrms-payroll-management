import { Injectable, WritableSignal, computed, signal } from '@angular/core';
import {
  AssetItem,
  AttendanceRecord,
  BranchRecord,
  CandidateApplication,
  CandidateStage,
  CompanyRecord,
  DepartmentRecord,
  DesignationRecord,
  EmployeeHistoryEvent,
  EmployeeRecord,
  ExpenseClaim,
  HolidayItem,
  JobPosting,
  LeaveApplication,
  LeaveBalance,
  OnboardingTask,
  PayrollEmployeeLine,
  PayrollRun,
  PerformanceGoal,
  RoleSummary,
  SalaryComponentRule,
  SalaryStructure,
  SeparationRequest,
  ShiftDefinition,
  ShiftRosterAssignment,
  TenantUserAccount,
  TrainingProgram,
} from '../models/hr.model';

/**
 * Client-side stateful workspace store for HRMS modules whose Spring Boot REST
 * controllers are planned in subsequent backend phases (Org, Employee, ATS,
 * Attendance, Leave, Payroll, Performance, Expenses, Assets, Training, Exit).
 */
@Injectable({ providedIn: 'root' })
export class HrWorkspaceStore {
  readonly companies = signal<CompanyRecord[]>([
    { id: 1, code: 'ACME-HQ', name: 'Acme Technologies India Pvt Ltd', legalName: 'Acme Technologies India Private Limited', gstin: '29AABCA1234F1Z5', pan: 'AABCA1234F', pfNumber: 'KN/BLR/0094821/000', esiNumber: '53000492810001099', financialYearStart: 'April - March', workweek: 'Mon - Fri (5 Days)', active: true },
    { id: 2, code: 'ACME-DIGI', name: 'Acme Digital Labs LLP', legalName: 'Acme Digital Labs LLP', gstin: '27AADFA8812K1Z1', pan: 'AADFA8812K', pfNumber: 'MH/PUN/0123400/000', esiNumber: '31000849200001001', financialYearStart: 'April - March', workweek: 'Mon - Sat (Alt Sat Off)', active: true },
    { id: 3, code: 'ACME-PAY', name: 'Acme FinTech Services Pvt Ltd', legalName: 'Acme FinTech Services Private Limited', gstin: '36AAECA9921M1Z8', pan: 'AAECA9921M', pfNumber: 'AP/HYD/0078122/000', esiNumber: '52000112940001003', financialYearStart: 'April - March', workweek: 'Mon - Fri (5 Days)', active: true },
    { id: 4, code: 'ACME-OPS', name: 'Acme Cloud Operations Pvt Ltd', legalName: 'Acme Cloud Operations Private Limited', gstin: '33AAICA4410R1Z2', pan: 'AAICA4410R', pfNumber: 'TN/CHN/0064219/000', esiNumber: '51000772100001012', financialYearStart: 'April - March', workweek: '24x7 Rotational Shift', active: true },
  ]);

  readonly branches = signal<BranchRecord[]>([
    { id: 1, companyId: 1, code: 'BLR-HO', name: 'Bengaluru Indiranagar HQ', city: 'Bengaluru', state: 'Karnataka', timezone: 'Asia/Kolkata', headOffice: true },
    { id: 2, companyId: 1, code: 'HYD-01', name: 'Hyderabad HITEC City', city: 'Hyderabad', state: 'Telangana', timezone: 'Asia/Kolkata', headOffice: false },
    { id: 3, companyId: 2, code: 'PUN-01', name: 'Pune Baner Studio', city: 'Pune', state: 'Maharashtra', timezone: 'Asia/Kolkata', headOffice: true },
    { id: 4, companyId: 1, code: 'MUM-01', name: 'Mumbai BKC Financial Hub', city: 'Mumbai', state: 'Maharashtra', timezone: 'Asia/Kolkata', headOffice: false },
    { id: 5, companyId: 3, code: 'DEL-01', name: 'Gurugram Cyber City', city: 'Gurugram', state: 'Haryana', timezone: 'Asia/Kolkata', headOffice: false },
    { id: 6, companyId: 4, code: 'CHN-01', name: 'Chennai Tidel Park', city: 'Chennai', state: 'Tamil Nadu', timezone: 'Asia/Kolkata', headOffice: true },
    { id: 7, companyId: 2, code: 'COK-01', name: 'Kochi Infopark Phase II', city: 'Kochi', state: 'Kerala', timezone: 'Asia/Kolkata', headOffice: false },
  ]);

  readonly departments = signal<DepartmentRecord[]>([
    { id: 1, companyId: 1, code: 'ENG', name: 'Engineering', headName: 'Raghavendra Rao', headcount: 28 },
    { id: 2, companyId: 1, code: 'HR', name: 'People & Culture', headName: 'Ananya Deshmukh', headcount: 6 },
    { id: 3, companyId: 1, code: 'FIN', name: 'Finance & Payroll', headName: 'Vikramjit Singh', headcount: 8 },
    { id: 4, companyId: 2, code: 'PROD', name: 'Product & Design', headName: 'Meera Krishnan', headcount: 12 },
    { id: 5, companyId: 1, code: 'SALES', name: 'Enterprise Sales', headName: 'Siddharth Khanna', headcount: 14 },
    { id: 6, companyId: 4, code: 'DEVOPS', name: 'Cloud & SRE', headName: 'Nikhil Subramanian', headcount: 9 },
    { id: 7, companyId: 3, code: 'CS', name: 'Customer Success', headName: 'Pallavi Joshi', headcount: 11 },
    { id: 8, companyId: 1, code: 'QA', name: 'Quality Assurance', headName: 'Harishankar Nair', headcount: 10 },
  ]);

  readonly designations = signal<DesignationRecord[]>([
    { id: 1, name: 'Principal Software Engineer', grade: 'L6', level: 6 },
    { id: 2, name: 'Senior Software Engineer', grade: 'L5', level: 5 },
    { id: 3, name: 'Software Engineer II', grade: 'L4', level: 4 },
    { id: 4, name: 'HR Business Partner', grade: 'M3', level: 4 },
    { id: 5, name: 'Payroll Specialist', grade: 'F3', level: 3 },
    { id: 6, name: 'Product Designer', grade: 'D4', level: 4 },
    { id: 7, name: 'Enterprise Account Executive', grade: 'S4', level: 4 },
    { id: 8, name: 'Site Reliability Engineer', grade: 'L5', level: 5 },
    { id: 9, name: 'QA Automation Lead', grade: 'Q5', level: 5 },
    { id: 10, name: 'Customer Success Manager', grade: 'C4', level: 4 },
  ]);

  readonly employees = signal<EmployeeRecord[]>([
    { id: 101, employeeCode: 'EMP-0101', fullName: 'Aarav Sharma', email: 'aarav.sharma@acme.in', phone: '+91 98450 11223', companyName: 'Acme Technologies India Pvt Ltd', branchName: 'Bengaluru Indiranagar HQ', department: 'Engineering', designation: 'Senior Software Engineer', reportingManager: 'Raghavendra Rao', employmentType: 'FULL_TIME', joiningDate: '2023-04-10', probationMonths: 6, status: 'CONFIRMED', ctcAnnual: 1800000, location: 'Bengaluru', panMasked: 'ABCPS****F', uanNumber: '101283940112', bankMasked: 'HDFC •••• 4829', emergencyContact: 'Neha Sharma (+91 98450 99881)' },
    { id: 102, employeeCode: 'EMP-0102', fullName: 'Priya Nair', email: 'priya.nair@acme.in', phone: '+91 98201 44556', companyName: 'Acme Technologies India Pvt Ltd', branchName: 'Bengaluru Indiranagar HQ', department: 'People & Culture', designation: 'HR Business Partner', reportingManager: 'Ananya Deshmukh', employmentType: 'FULL_TIME', joiningDate: '2024-01-15', probationMonths: 6, status: 'CONFIRMED', ctcAnnual: 1200000, location: 'Bengaluru', panMasked: 'BCKPN****L', uanNumber: '101483920551', bankMasked: 'ICICI •••• 9102', emergencyContact: 'Suresh Nair (+91 98201 00112)' },
    { id: 103, employeeCode: 'EMP-0103', fullName: 'Karthik Reddy', email: 'karthik.reddy@acme.in', phone: '+91 99081 77889', companyName: 'Acme Technologies India Pvt Ltd', branchName: 'Hyderabad HITEC City', department: 'Engineering', designation: 'Principal Software Engineer', reportingManager: 'Raghavendra Rao', employmentType: 'FULL_TIME', joiningDate: '2022-07-01', probationMonths: 3, status: 'CONFIRMED', ctcAnnual: 2800000, location: 'Hyderabad', panMasked: 'ADGPR****M', uanNumber: '100991234812', bankMasked: 'AXIS •••• 3319', emergencyContact: 'Lakshmi Reddy (+91 99081 11220)' },
    { id: 104, employeeCode: 'EMP-0104', fullName: 'Sneha Kulkarni', email: 'sneha.kulkarni@acme.in', phone: '+91 97654 22334', companyName: 'Acme Digital Labs LLP', branchName: 'Pune Baner Studio', department: 'Product & Design', designation: 'Product Designer', reportingManager: 'Meera Krishnan', employmentType: 'FULL_TIME', joiningDate: '2026-09-01', probationMonths: 6, status: 'PROBATION', ctcAnnual: 1080000, location: 'Pune', panMasked: 'BLWPK****Q', uanNumber: '101993847120', bankMasked: 'SBI •••• 7741', emergencyContact: 'Amit Kulkarni (+91 97654 99001)' },
    { id: 105, employeeCode: 'EMP-0105', fullName: 'Rohan Malhotra', email: 'rohan.malhotra@acme.in', phone: '+91 98112 66778', companyName: 'Acme Technologies India Pvt Ltd', branchName: 'Bengaluru Indiranagar HQ', department: 'Finance & Payroll', designation: 'Payroll Specialist', reportingManager: 'Vikramjit Singh', employmentType: 'FULL_TIME', joiningDate: '2024-06-03', probationMonths: 6, status: 'CONFIRMED', ctcAnnual: 960000, location: 'Bengaluru', panMasked: 'AWCPM****R', uanNumber: '101552091844', bankMasked: 'KOTAK •••• 6012', emergencyContact: 'Deepak Malhotra (+91 98112 33210)' },
    { id: 106, employeeCode: 'EMP-0106', fullName: 'Tanvi Joshi', email: 'tanvi.joshi@acme.in', phone: '+91 98220 51920', companyName: 'Acme Technologies India Pvt Ltd', branchName: 'Mumbai BKC Financial Hub', department: 'Enterprise Sales', designation: 'Enterprise Account Executive', reportingManager: 'Siddharth Khanna', employmentType: 'FULL_TIME', joiningDate: '2026-11-18', probationMonths: 6, status: 'ONBOARDING', ctcAnnual: 1440000, location: 'Mumbai', panMasked: 'CJVPJ****K', uanNumber: '102004819201', bankMasked: 'HDFC •••• 1924', emergencyContact: 'Prakash Joshi (+91 98220 88210)' },
    { id: 107, employeeCode: 'EMP-0107', fullName: 'Arjun Menon', email: 'arjun.menon@acme.in', phone: '+91 94471 80234', companyName: 'Acme Digital Labs LLP', branchName: 'Kochi Infopark Phase II', department: 'Product & Design', designation: 'Software Engineer II', reportingManager: 'Meera Krishnan', employmentType: 'FULL_TIME', joiningDate: '2025-03-03', probationMonths: 6, status: 'CONFIRMED', ctcAnnual: 1320000, location: 'Kochi', panMasked: 'BDPPM****D', uanNumber: '101782319401', bankMasked: 'FEDERAL •••• 5501', emergencyContact: 'Geetha Menon (+91 94471 11009)' },
    { id: 108, employeeCode: 'EMP-0108', fullName: 'Ishita Chatterjee', email: 'ishita.c@acme.in', phone: '+91 98301 77410', companyName: 'Acme FinTech Services Pvt Ltd', branchName: 'Gurugram Cyber City', department: 'Customer Success', designation: 'Customer Success Manager', reportingManager: 'Pallavi Joshi', employmentType: 'FULL_TIME', joiningDate: '2024-08-12', probationMonths: 6, status: 'CONFIRMED', ctcAnnual: 1140000, location: 'Gurugram', panMasked: 'AGQPC****N', uanNumber: '101644812093', bankMasked: 'ICICI •••• 8044', emergencyContact: 'Subrata Chatterjee (+91 98301 12004)' },
    { id: 109, employeeCode: 'EMP-0109', fullName: 'Nikhil Subramanian', email: 'nikhil.s@acme.in', phone: '+91 98409 30112', companyName: 'Acme Cloud Operations Pvt Ltd', branchName: 'Chennai Tidel Park', department: 'Cloud & SRE', designation: 'Site Reliability Engineer', reportingManager: 'Raghavendra Rao', employmentType: 'FULL_TIME', joiningDate: '2023-11-06', probationMonths: 6, status: 'CONFIRMED', ctcAnnual: 2100000, location: 'Chennai', panMasked: 'AKZPS****T', uanNumber: '101392019481', bankMasked: 'AXIS •••• 2290', emergencyContact: 'Revathi S (+91 98409 55110)' },
    { id: 110, employeeCode: 'EMP-0110', fullName: 'Pooja Deshpande', email: 'pooja.d@acme.in', phone: '+91 98670 91234', companyName: 'Acme Technologies India Pvt Ltd', branchName: 'Pune Baner Studio', department: 'Quality Assurance', designation: 'QA Automation Lead', reportingManager: 'Harishankar Nair', employmentType: 'FULL_TIME', joiningDate: '2023-02-20', probationMonths: 6, status: 'CONFIRMED', ctcAnnual: 1560000, location: 'Pune', panMasked: 'BAUPD****V', uanNumber: '101188291033', bankMasked: 'HDFC •••• 6732', emergencyContact: 'Milind Deshpande (+91 98670 00211)' },
    { id: 111, employeeCode: 'EMP-0111', fullName: 'Kunal Bansal', email: 'kunal.b@acme.in', phone: '+91 97110 44882', companyName: 'Acme FinTech Services Pvt Ltd', branchName: 'Gurugram Cyber City', department: 'Finance & Payroll', designation: 'Payroll Specialist', reportingManager: 'Vikramjit Singh', employmentType: 'CONTRACT', joiningDate: '2026-06-15', probationMonths: 3, status: 'ACTIVE', ctcAnnual: 240000, location: 'Gurugram', panMasked: 'CDLPB****H', uanNumber: '101889012341', bankMasked: 'SBI •••• 1180', emergencyContact: 'Rajesh Bansal (+91 97110 88221)' },
    { id: 112, employeeCode: 'EMP-0112', fullName: 'Vikash Verma', email: 'vikash.v@acme.in', phone: '+91 99160 33118', companyName: 'Acme Technologies India Pvt Ltd', branchName: 'Bengaluru Indiranagar HQ', department: 'Engineering', designation: 'Software Engineer II', reportingManager: 'Karthik Reddy', employmentType: 'FULL_TIME', joiningDate: '2024-02-05', probationMonths: 6, status: 'RESIGNED', ctcAnnual: 1380000, location: 'Bengaluru', panMasked: 'AJKPV****W', uanNumber: '101499201883', bankMasked: 'ICICI •••• 4409', emergencyContact: 'Meena Verma (+91 99160 11200)' },
  ]);

  readonly employeeHistory = signal<EmployeeHistoryEvent[]>([
    { id: 1, employeeId: 101, eventType: 'CONFIRMATION', effectiveDate: '2023-10-10', summary: 'Completed 6-month probation and confirmed', actor: 'Ananya Deshmukh' },
    { id: 2, employeeId: 101, eventType: 'PROMOTION', effectiveDate: '2025-04-01', summary: 'Promoted to Senior Software Engineer (L5)', actor: 'Raghavendra Rao' },
    { id: 3, employeeId: 103, eventType: 'BRANCH_TRANSFER', effectiveDate: '2024-02-01', summary: 'Transferred from Bengaluru HQ to Hyderabad HITEC City', actor: 'Priya Nair' },
    { id: 4, employeeId: 109, eventType: 'SALARY_REVISION', effectiveDate: '2026-04-01', summary: 'Annual merit revision +14% CTC', actor: 'Vikramjit Singh' },
  ]);

  readonly jobs = signal<JobPosting[]>([
    { id: 1, code: 'REQ-2026-14', title: 'Staff Java / Spring Boot Engineer', department: 'Engineering', location: 'Bengaluru (Hybrid)', employmentType: 'FULL_TIME', openings: 2, applicantsCount: 18, status: 'OPEN' },
    { id: 2, code: 'REQ-2026-15', title: 'Angular 22 Frontend Architect', department: 'Engineering', location: 'Hyderabad / Remote', employmentType: 'FULL_TIME', openings: 1, applicantsCount: 11, status: 'OPEN' },
    { id: 3, code: 'REQ-2026-16', title: 'India Payroll & Compliance Lead', department: 'Finance & Payroll', location: 'Bengaluru', employmentType: 'FULL_TIME', openings: 1, applicantsCount: 6, status: 'OPEN' },
    { id: 4, code: 'REQ-2026-17', title: 'Senior Product Designer (Design Systems)', department: 'Product & Design', location: 'Pune (Hybrid)', employmentType: 'FULL_TIME', openings: 1, applicantsCount: 14, status: 'OPEN' },
    { id: 5, code: 'REQ-2026-18', title: 'Cloud SRE & Kubernetes Engineer', department: 'Cloud & SRE', location: 'Chennai', employmentType: 'FULL_TIME', openings: 2, applicantsCount: 9, status: 'OPEN' },
    { id: 6, code: 'REQ-2026-19', title: 'Enterprise SaaS Sales Manager', department: 'Enterprise Sales', location: 'Mumbai BKC', employmentType: 'FULL_TIME', openings: 1, applicantsCount: 15, status: 'PAUSED' },
    { id: 7, code: 'REQ-2026-20', title: 'QA Playwright Automation Intern', department: 'Quality Assurance', location: 'Pune', employmentType: 'INTERN', openings: 3, applicantsCount: 42, status: 'OPEN' },
    { id: 8, code: 'REQ-2026-11', title: 'Talent Acquisition Specialist', department: 'People & Culture', location: 'Bengaluru', employmentType: 'FULL_TIME', openings: 1, applicantsCount: 23, status: 'CLOSED' },
  ]);

  readonly candidates = signal<CandidateApplication[]>([
    { id: 1, jobId: 1, jobTitle: 'Staff Java / Spring Boot Engineer', candidateName: 'Siddharth Verma', email: 'siddharth.v@mail.in', phone: '+91 98801 11223', experienceYears: 8, currentCtc: 2400000, expectedCtc: 3100000, stage: 'TECHNICAL_ROUND', interviewer: 'Karthik Reddy', rating: 4.5, appliedDate: '2026-11-18' },
    { id: 2, jobId: 2, jobTitle: 'Angular 22 Frontend Architect', candidateName: 'Divya Iyer', email: 'divya.iyer@mail.in', phone: '+91 98401 33445', experienceYears: 6, currentCtc: 1900000, expectedCtc: 2400000, stage: 'HR_ROUND', interviewer: 'Priya Nair', rating: 4.8, appliedDate: '2026-11-20' },
    { id: 3, jobId: 3, jobTitle: 'India Payroll & Compliance Lead', candidateName: 'Manish Agarwal', email: 'manish.a@mail.in', phone: '+91 98109 77665', experienceYears: 7, currentCtc: 1500000, expectedCtc: 1850000, stage: 'OFFER_RELEASED', interviewer: 'Vikramjit Singh', rating: 4.6, appliedDate: '2026-11-10' },
    { id: 4, jobId: 1, jobTitle: 'Staff Java / Spring Boot Engineer', candidateName: 'Nandini Bose', email: 'nandini.b@mail.in', phone: '+91 98300 55441', experienceYears: 5, currentCtc: 1650000, expectedCtc: 2100000, stage: 'SCREENING', interviewer: 'Aarav Sharma', rating: null, appliedDate: '2026-11-28' },
    { id: 5, jobId: 4, jobTitle: 'Senior Product Designer (Design Systems)', candidateName: 'Ritika Sen', email: 'ritika.sen@mail.in', phone: '+91 98200 11882', experienceYears: 5, currentCtc: 1400000, expectedCtc: 1800000, stage: 'SELECTED', interviewer: 'Meera Krishnan', rating: 4.7, appliedDate: '2026-11-12' },
    { id: 6, jobId: 5, jobTitle: 'Cloud SRE & Kubernetes Engineer', candidateName: 'Pranav Hegde', email: 'pranav.h@mail.in', phone: '+91 99002 66110', experienceYears: 4, currentCtc: 1500000, expectedCtc: 1950000, stage: 'INTERVIEW', interviewer: 'Nikhil Subramanian', rating: 4.2, appliedDate: '2026-11-22' },
    { id: 7, jobId: 6, jobTitle: 'Enterprise SaaS Sales Manager', candidateName: 'Gaurav Saxena', email: 'gaurav.s@mail.in', phone: '+91 98180 44210', experienceYears: 9, currentCtc: 2200000, expectedCtc: 2800000, stage: 'APPLIED', interviewer: 'Siddharth Khanna', rating: null, appliedDate: '2026-11-30' },
    { id: 8, jobId: 7, jobTitle: 'QA Playwright Automation Intern', candidateName: 'Anjali Krishnan', email: 'anjali.k@mail.in', phone: '+91 94441 22990', experienceYears: 1, currentCtc: 0, expectedCtc: 360000, stage: 'JOINED', interviewer: 'Pooja Deshpande', rating: 4.9, appliedDate: '2026-11-01' },
    { id: 9, jobId: 2, jobTitle: 'Angular 22 Frontend Architect', candidateName: 'Sameer Qureshi', email: 'sameer.q@mail.in', phone: '+91 98230 99123', experienceYears: 7, currentCtc: 2000000, expectedCtc: 2700000, stage: 'REJECTED', interviewer: 'Karthik Reddy', rating: 2.8, appliedDate: '2026-11-15' },
  ]);

  readonly onboardingTasks = signal<OnboardingTask[]>([
    { id: 1, employeeName: 'Tanvi Joshi', employeeCode: 'EMP-0106', department: 'Enterprise Sales', joiningDate: '2026-12-07', checklistDone: 6, checklistTotal: 8, kycStatus: 'VERIFIED', bankCollected: true, policyAccepted: true, assetAllocated: false, status: 'IN_PROGRESS' },
    { id: 2, employeeName: 'Anjali Krishnan', employeeCode: 'EMP-0113', department: 'Quality Assurance', joiningDate: '2026-12-09', checklistDone: 5, checklistTotal: 8, kycStatus: 'VERIFIED', bankCollected: true, policyAccepted: false, assetAllocated: false, status: 'IN_PROGRESS' },
    { id: 3, employeeName: 'Manish Agarwal', employeeCode: 'EMP-0114', department: 'Finance & Payroll', joiningDate: '2026-12-14', checklistDone: 3, checklistTotal: 8, kycStatus: 'PENDING', bankCollected: false, policyAccepted: false, assetAllocated: false, status: 'IN_PROGRESS' },
    { id: 4, employeeName: 'Ritika Sen', employeeCode: 'EMP-0115', department: 'Product & Design', joiningDate: '2026-12-21', checklistDone: 2, checklistTotal: 8, kycStatus: 'PENDING', bankCollected: false, policyAccepted: false, assetAllocated: false, status: 'IN_PROGRESS' },
    { id: 5, employeeName: 'Sneha Kulkarni', employeeCode: 'EMP-0104', department: 'Product & Design', joiningDate: '2026-09-01', checklistDone: 8, checklistTotal: 8, kycStatus: 'VERIFIED', bankCollected: true, policyAccepted: true, assetAllocated: true, status: 'COMPLETED' },
    { id: 6, employeeName: 'Kunal Bansal', employeeCode: 'EMP-0111', department: 'Finance & Payroll', joiningDate: '2026-06-15', checklistDone: 8, checklistTotal: 8, kycStatus: 'VERIFIED', bankCollected: true, policyAccepted: true, assetAllocated: true, status: 'COMPLETED' },
  ]);

  readonly attendanceRecords = signal<AttendanceRecord[]>([
    { id: 1, employeeCode: 'EMP-0101', employeeName: 'Aarav Sharma', department: 'Engineering', date: '2026-12-02', shiftName: 'General (09:30 - 18:30)', checkIn: '09:28', checkOut: null, workHours: 4.5, overtimeHours: 0, source: 'WEB', status: 'PRESENT', regularizationStatus: 'NONE' },
    { id: 2, employeeCode: 'EMP-0102', employeeName: 'Priya Nair', department: 'People & Culture', date: '2026-12-02', shiftName: 'General (09:30 - 18:30)', checkIn: '09:35', checkOut: null, workHours: 4.4, overtimeHours: 0, source: 'BIOMETRIC', status: 'PRESENT', regularizationStatus: 'NONE' },
    { id: 3, employeeCode: 'EMP-0103', employeeName: 'Karthik Reddy', department: 'Engineering', date: '2026-12-02', shiftName: 'General (09:30 - 18:30)', checkIn: '09:15', checkOut: null, workHours: 4.7, overtimeHours: 0, source: 'GPS', status: 'WORK_FROM_HOME', regularizationStatus: 'NONE' },
    { id: 4, employeeCode: 'EMP-0104', employeeName: 'Sneha Kulkarni', department: 'Product & Design', date: '2026-12-02', shiftName: 'Flexible (10:00 - 19:00)', checkIn: '10:05', checkOut: null, workHours: 4.1, overtimeHours: 0, source: 'WEB', status: 'PRESENT', regularizationStatus: 'NONE' },
    { id: 5, employeeCode: 'EMP-0105', employeeName: 'Rohan Malhotra', department: 'Finance & Payroll', date: '2026-12-02', shiftName: 'General (09:30 - 18:30)', checkIn: '09:22', checkOut: null, workHours: 4.6, overtimeHours: 0, source: 'BIOMETRIC', status: 'PRESENT', regularizationStatus: 'NONE' },
    { id: 6, employeeCode: 'EMP-0106', employeeName: 'Tanvi Joshi', department: 'Enterprise Sales', date: '2026-12-02', shiftName: 'General (09:30 - 18:30)', checkIn: '09:45', checkOut: null, workHours: 4.2, overtimeHours: 0, source: 'GPS', status: 'ON_DUTY', regularizationStatus: 'NONE' },
    { id: 7, employeeCode: 'EMP-0107', employeeName: 'Arjun Menon', department: 'Product & Design', date: '2026-12-02', shiftName: 'Flexible (10:00 - 19:00)', checkIn: null, checkOut: null, workHours: 0, overtimeHours: 0, source: 'MANUAL', status: 'PAID_LEAVE', regularizationStatus: 'NONE' },
    { id: 8, employeeCode: 'EMP-0108', employeeName: 'Ishita Chatterjee', department: 'Customer Success', date: '2026-12-02', shiftName: 'UK Overlap (13:30 - 22:30)', checkIn: '13:25', checkOut: null, workHours: 0, overtimeHours: 0, source: 'WEB', status: 'WORK_FROM_HOME', regularizationStatus: 'NONE' },
    { id: 9, employeeCode: 'EMP-0109', employeeName: 'Nikhil Subramanian', department: 'Cloud & SRE', date: '2026-12-01', shiftName: 'US Night (21:00 - 06:00)', checkIn: '21:00', checkOut: '07:15', workHours: 10.2, overtimeHours: 1.2, source: 'BIOMETRIC', status: 'PRESENT', regularizationStatus: 'APPROVED' },
    { id: 10, employeeCode: 'EMP-0110', employeeName: 'Pooja Deshpande', department: 'Quality Assurance', date: '2026-12-01', shiftName: 'General (09:30 - 18:30)', checkIn: '11:40', checkOut: '19:30', workHours: 7.8, overtimeHours: 0, source: 'WEB', status: 'HALF_DAY', regularizationStatus: 'PENDING' },
    { id: 11, employeeCode: 'EMP-0111', employeeName: 'Kunal Bansal', department: 'Finance & Payroll', date: '2026-12-01', shiftName: 'General (09:30 - 18:30)', checkIn: null, checkOut: null, workHours: 0, overtimeHours: 0, source: 'MANUAL', status: 'ABSENT', regularizationStatus: 'PENDING' },
  ]);

  readonly leaveBalances = signal<LeaveBalance[]>([
    { leaveTypeCode: 'CL', leaveTypeName: 'Casual Leave', allocated: 12, used: 4, pending: 1, available: 7, carryForwardMax: 0 },
    { leaveTypeCode: 'SL', leaveTypeName: 'Sick Leave', allocated: 8, used: 2, pending: 0, available: 6, carryForwardMax: 4 },
    { leaveTypeCode: 'EL', leaveTypeName: 'Earned / Privilege Leave', allocated: 18, used: 5, pending: 0, available: 13, carryForwardMax: 30 },
    { leaveTypeCode: 'WFH', leaveTypeName: 'Work From Home Quota', allocated: 24, used: 9, pending: 0, available: 15, carryForwardMax: 0 },
    { leaveTypeCode: 'PL', leaveTypeName: 'Paternity Leave', allocated: 15, used: 0, pending: 0, available: 15, carryForwardMax: 0 },
    { leaveTypeCode: 'CO', leaveTypeName: 'Compensatory Off', allocated: 3, used: 1, pending: 0, available: 2, carryForwardMax: 2 },
  ]);

  readonly leaveApplications = signal<LeaveApplication[]>([
    { id: 1, employeeCode: 'EMP-0101', employeeName: 'Aarav Sharma', department: 'Engineering', leaveType: 'Casual Leave', fromDate: '2026-12-11', toDate: '2026-12-11', days: 1, reason: 'Family function in Mysuru', status: 'PENDING', approverName: 'Raghavendra Rao' },
    { id: 2, employeeCode: 'EMP-0104', employeeName: 'Sneha Kulkarni', department: 'Product & Design', leaveType: 'Earned / Privilege Leave', fromDate: '2026-12-24', toDate: '2026-12-26', days: 3, reason: 'Year-end family trip', status: 'PENDING', approverName: 'Meera Krishnan' },
    { id: 3, employeeCode: 'EMP-0107', employeeName: 'Arjun Menon', department: 'Product & Design', leaveType: 'Casual Leave', fromDate: '2026-12-02', toDate: '2026-12-02', days: 1, reason: 'Personal errand in Kochi', status: 'APPROVED', approverName: 'Meera Krishnan' },
    { id: 4, employeeCode: 'EMP-0105', employeeName: 'Rohan Malhotra', department: 'Finance & Payroll', leaveType: 'Sick Leave', fromDate: '2026-11-18', toDate: '2026-11-19', days: 2, reason: 'Viral fever recovery', status: 'APPROVED', approverName: 'Vikramjit Singh' },
    { id: 5, employeeCode: 'EMP-0110', employeeName: 'Pooja Deshpande', department: 'Quality Assurance', leaveType: 'Earned / Privilege Leave', fromDate: '2026-12-29', toDate: '2026-12-31', days: 3, reason: 'New Year break', status: 'PENDING', approverName: 'Harishankar Nair' },
    { id: 6, employeeCode: 'EMP-0108', employeeName: 'Ishita Chatterjee', department: 'Customer Success', leaveType: 'Compensatory Off', fromDate: '2026-12-04', toDate: '2026-12-04', days: 1, reason: 'Weekend deployment support', status: 'APPROVED', approverName: 'Pallavi Joshi' },
    { id: 7, employeeCode: 'EMP-0103', employeeName: 'Karthik Reddy', department: 'Engineering', leaveType: 'Casual Leave', fromDate: '2026-11-10', toDate: '2026-11-10', days: 1, reason: 'Dental appointment', status: 'CANCELLED', approverName: 'Raghavendra Rao' },
    { id: 8, employeeCode: 'EMP-0111', employeeName: 'Kunal Bansal', department: 'Finance & Payroll', leaveType: 'Sick Leave', fromDate: '2026-11-04', toDate: '2026-11-05', days: 2, reason: 'Migraine rest', status: 'REJECTED', approverName: 'Vikramjit Singh' },
  ]);

  readonly shifts = signal<ShiftDefinition[]>([
    { id: 1, code: 'GEN', name: 'General Day Shift', shiftType: 'FIXED', startTime: '09:30', endTime: '18:30', graceMinutes: 15, assignedCount: 44 },
    { id: 2, code: 'FLEX', name: 'Product Flexible Shift', shiftType: 'FLEXIBLE', startTime: '10:00', endTime: '19:00', graceMinutes: 30, assignedCount: 16 },
    { id: 3, code: 'UK-ROT', name: 'UK Overlap Rotational', shiftType: 'ROTATIONAL', startTime: '13:30', endTime: '22:30', graceMinutes: 15, assignedCount: 11 },
    { id: 4, code: 'US-NGT', name: 'US Support Night Shift', shiftType: 'NIGHT', startTime: '21:00', endTime: '06:00', graceMinutes: 10, assignedCount: 9 },
    { id: 5, code: 'EARLY', name: 'APAC Early Morning Shift', shiftType: 'FIXED', startTime: '07:00', endTime: '16:00', graceMinutes: 15, assignedCount: 6 },
    { id: 6, code: 'WKND-SRE', name: 'SRE On-Call Weekend', shiftType: 'ROTATIONAL', startTime: '10:00', endTime: '19:00', graceMinutes: 15, assignedCount: 5 },
  ]);

  readonly shiftRoster = signal<ShiftRosterAssignment[]>([
    { id: 1, employeeCode: 'EMP-0101', employeeName: 'Aarav Sharma', department: 'Engineering', shiftCode: 'GEN', shiftName: 'General Day Shift', weekRange: '01 Dec - 07 Dec 2026', weeklyOff: 'Sat, Sun', status: 'ACTIVE' },
    { id: 2, employeeCode: 'EMP-0102', employeeName: 'Priya Nair', department: 'People & Culture', shiftCode: 'GEN', shiftName: 'General Day Shift', weekRange: '01 Dec - 07 Dec 2026', weeklyOff: 'Sat, Sun', status: 'ACTIVE' },
    { id: 3, employeeCode: 'EMP-0103', employeeName: 'Karthik Reddy', department: 'Engineering', shiftCode: 'GEN', shiftName: 'General Day Shift', weekRange: '01 Dec - 07 Dec 2026', weeklyOff: 'Sat, Sun', status: 'ACTIVE' },
    { id: 4, employeeCode: 'EMP-0104', employeeName: 'Sneha Kulkarni', department: 'Product & Design', shiftCode: 'FLEX', shiftName: 'Product Flexible Shift', weekRange: '01 Dec - 07 Dec 2026', weeklyOff: 'Sat, Sun', status: 'ACTIVE' },
    { id: 5, employeeCode: 'EMP-0107', employeeName: 'Arjun Menon', department: 'Product & Design', shiftCode: 'FLEX', shiftName: 'Product Flexible Shift', weekRange: '01 Dec - 07 Dec 2026', weeklyOff: 'Sat, Sun', status: 'ACTIVE' },
    { id: 6, employeeCode: 'EMP-0108', employeeName: 'Ishita Chatterjee', department: 'Customer Success', shiftCode: 'UK-ROT', shiftName: 'UK Overlap Rotational', weekRange: '01 Dec - 07 Dec 2026', weeklyOff: 'Sun, Mon', status: 'SWAPPED' },
    { id: 7, employeeCode: 'EMP-0109', employeeName: 'Nikhil Subramanian', department: 'Cloud & SRE', shiftCode: 'US-NGT', shiftName: 'US Support Night Shift', weekRange: '01 Dec - 07 Dec 2026', weeklyOff: 'Sat, Sun', status: 'ACTIVE' },
    { id: 8, employeeCode: 'EMP-0110', employeeName: 'Pooja Deshpande', department: 'Quality Assurance', shiftCode: 'EARLY', shiftName: 'APAC Early Morning Shift', weekRange: '01 Dec - 07 Dec 2026', weeklyOff: 'Sat, Sun', status: 'PENDING' },
  ]);

  readonly salaryStructures = signal<SalaryStructure[]>([
    { id: 1, code: 'IND-STD-2026', name: 'India Standard CTC (PF + PT + TDS)', effectiveFrom: '2026-04-01', basicPct: 50, hraPct: 40, conveyanceFixed: 1600, pfEmployerPct: 12, pfEmployeePct: 12, esiApplicableLimit: 21000, ptMonthly: 200, assignedEmployees: 64 },
    { id: 2, code: 'IND-EXEC-2026', name: 'India Executive / Leadership CTC', effectiveFrom: '2026-04-01', basicPct: 45, hraPct: 50, conveyanceFixed: 3200, pfEmployerPct: 12, pfEmployeePct: 12, esiApplicableLimit: 21000, ptMonthly: 200, assignedEmployees: 14 },
    { id: 3, code: 'IND-SALES-2026', name: 'Sales Fixed + Monthly Incentive Plan', effectiveFrom: '2026-04-01', basicPct: 50, hraPct: 40, conveyanceFixed: 2400, pfEmployerPct: 12, pfEmployeePct: 12, esiApplicableLimit: 21000, ptMonthly: 200, assignedEmployees: 14 },
    { id: 4, code: 'IND-ESI-2026', name: 'India Operations (PF + ESI Covered)', effectiveFrom: '2026-04-01', basicPct: 55, hraPct: 30, conveyanceFixed: 1200, pfEmployerPct: 12, pfEmployeePct: 12, esiApplicableLimit: 21000, ptMonthly: 200, assignedEmployees: 8 },
    { id: 5, code: 'IND-CON-2026', name: 'Retainer / Consultant (TDS 194J)', effectiveFrom: '2026-04-01', basicPct: 100, hraPct: 0, conveyanceFixed: 0, pfEmployerPct: 0, pfEmployeePct: 0, esiApplicableLimit: 0, ptMonthly: 0, assignedEmployees: 4 },
  ]);

  readonly salaryComponents = signal<SalaryComponentRule[]>([
    { id: 1, code: 'BASIC', name: 'Basic Salary', category: 'EARNING', calculationType: 'PERCENT_OF_GROSS', formulaValue: '50% of CTC', taxable: true, statutory: true },
    { id: 2, code: 'HRA', name: 'House Rent Allowance (HRA)', category: 'EARNING', calculationType: 'PERCENT_OF_BASIC', formulaValue: '40% of Basic', taxable: true, statutory: false },
    { id: 3, code: 'CONV', name: 'Conveyance Allowance', category: 'EARNING', calculationType: 'FIXED_MONTHLY', formulaValue: '₹1,600 / mo', taxable: true, statutory: false },
    { id: 4, code: 'SPL', name: 'Special Allowance', category: 'EARNING', calculationType: 'PERCENT_OF_GROSS', formulaValue: 'Balancing Component', taxable: true, statutory: false },
    { id: 5, code: 'EPF_EE', name: 'Provident Fund (Employee)', category: 'DEDUCTION', calculationType: 'STATUTORY_SLAB', formulaValue: '12% (capped ₹15,000 Basic)', taxable: false, statutory: true },
    { id: 6, code: 'ESI_EE', name: 'ESI Contribution (Employee)', category: 'DEDUCTION', calculationType: 'STATUTORY_SLAB', formulaValue: '0.75% if Gross ≤ ₹21,000', taxable: false, statutory: true },
    { id: 7, code: 'PT', name: 'Professional Tax (State Slab)', category: 'DEDUCTION', calculationType: 'STATUTORY_SLAB', formulaValue: '₹200 / mo (KA/MH/TN)', taxable: false, statutory: true },
    { id: 8, code: 'TDS', name: 'Income Tax (TDS Sec 192)', category: 'DEDUCTION', calculationType: 'STATUTORY_SLAB', formulaValue: 'New Regime FY 26-27 Slab', taxable: false, statutory: true },
  ]);

  readonly payrollRuns = signal<PayrollRun[]>(this.buildInitialPayrollRuns());

  readonly performanceGoals = signal<PerformanceGoal[]>([
    { id: 1, employeeName: 'Aarav Sharma', cycleName: 'FY 2026-27 H2', goalTitle: 'Zero-downtime multi-tenant Flyway migration pipeline', weightage: 40, progressPct: 85, selfRating: 4.5, managerRating: 4.6, status: 'ON_TRACK' },
    { id: 2, employeeName: 'Karthik Reddy', cycleName: 'FY 2026-27 H2', goalTitle: 'Reduce Payroll batch calculation latency under 3s per 1k employees', weightage: 50, progressPct: 92, selfRating: 4.8, managerRating: 4.8, status: 'REVIEWED' },
    { id: 3, employeeName: 'Sneha Kulkarni', cycleName: 'FY 2026-27 H2', goalTitle: 'Design Employee Self-Service & Payslip mobile-first screens', weightage: 35, progressPct: 70, selfRating: 4.0, managerRating: null, status: 'ON_TRACK' },
    { id: 4, employeeName: 'Priya Nair', cycleName: 'FY 2026-27 H2', goalTitle: 'Achieve < 18 days average time-to-offer across Engineering roles', weightage: 45, progressPct: 90, selfRating: 4.7, managerRating: 4.7, status: 'REVIEWED' },
    { id: 5, employeeName: 'Rohan Malhotra', cycleName: 'FY 2026-27 H2', goalTitle: '100% on-time PF ECR, ESIC & Form 24Q quarterly filings', weightage: 50, progressPct: 96, selfRating: 4.9, managerRating: 4.8, status: 'REVIEWED' },
    { id: 6, employeeName: 'Nikhil Subramanian', cycleName: 'FY 2026-27 H2', goalTitle: '99.95% API uptime SLA & multi-region Redis failover', weightage: 40, progressPct: 82, selfRating: 4.4, managerRating: 4.5, status: 'ON_TRACK' },
    { id: 7, employeeName: 'Pooja Deshpande', cycleName: 'FY 2026-27 H2', goalTitle: 'Automate regression suite for Payroll & Leave workflows', weightage: 35, progressPct: 58, selfRating: 3.6, managerRating: null, status: 'AT_RISK' },
    { id: 8, employeeName: 'Ishita Chatterjee', cycleName: 'FY 2026-27 H2', goalTitle: 'Maintain Net Revenue Retention > 112% for Enterprise accounts', weightage: 40, progressPct: 88, selfRating: 4.5, managerRating: 4.6, status: 'ON_TRACK' },
  ]);

  readonly expenseClaims = signal<ExpenseClaim[]>([
    { id: 1, employeeName: 'Karthik Reddy', category: 'Travel & Lodging', title: 'Client workshop Bengaluru - Hyderabad flight', expenseDate: '2026-11-22', amount: 11450, receiptName: 'indigo_boarding_pass.pdf', status: 'SUBMITTED' },
    { id: 2, employeeName: 'Priya Nair', category: 'Team Engagement', title: 'New hire onboarding welcome kit', expenseDate: '2026-11-26', amount: 4800, receiptName: 'vendor_gst_inv_291.pdf', status: 'MANAGER_APPROVED' },
    { id: 3, employeeName: 'Aarav Sharma', category: 'Internet & WFH', title: 'Broadband reimbursement Nov 2026', expenseDate: '2026-11-30', amount: 1499, receiptName: 'act_fibernet_nov.pdf', status: 'PAID' },
    { id: 4, employeeName: 'Tanvi Joshi', category: 'Travel & Lodging', title: 'Mumbai BKC enterprise prospect cab & travel', expenseDate: '2026-11-29', amount: 3250, receiptName: 'uber_trip_summary.pdf', status: 'SUBMITTED' },
    { id: 5, employeeName: 'Nikhil Subramanian', category: 'Software & Learning', title: 'CKA Kubernetes recertification exam', expenseDate: '2026-11-19', amount: 16500, receiptName: 'cncf_invoice_8812.pdf', status: 'FINANCE_APPROVED' },
    { id: 6, employeeName: 'Ishita Chatterjee', category: 'Client Meal', title: 'QBR lunch with FinCorp HR Leadership', expenseDate: '2026-11-24', amount: 4280, receiptName: 'restaurant_gst_bill.pdf', status: 'MANAGER_APPROVED' },
    { id: 7, employeeName: 'Sneha Kulkarni', category: 'Internet & WFH', title: 'Ergonomic laptop stand & USB-C hub', expenseDate: '2026-11-12', amount: 3900, receiptName: 'amazon_tax_inv.pdf', status: 'PAID' },
    { id: 8, employeeName: 'Kunal Bansal', category: 'Travel & Lodging', title: 'Outstation audit visit Gurugram - Noida', expenseDate: '2026-11-08', amount: 1850, receiptName: 'metro_cab_receipt.pdf', status: 'REJECTED' },
  ]);

  readonly assets = signal<AssetItem[]>([
    { id: 1, assetCode: 'AST-LTP-041', name: 'MacBook Pro 14" M4 Pro (32GB)', category: 'LAPTOP', serialNumber: 'C02YM4PRO991', assignedTo: 'Aarav Sharma', assignedDate: '2024-05-12', condition: 'EXCELLENT', status: 'ASSIGNED' },
    { id: 2, assetCode: 'AST-LTP-042', name: 'ThinkPad X1 Carbon Gen 12', category: 'LAPTOP', serialNumber: 'PF4X1C00882', assignedTo: 'Rohan Malhotra', assignedDate: '2024-06-05', condition: 'GOOD', status: 'ASSIGNED' },
    { id: 3, assetCode: 'AST-LTP-055', name: 'MacBook Air 15" M3 (24GB)', category: 'LAPTOP', serialNumber: 'C02M3AIR4421', assignedTo: null, assignedDate: null, condition: 'EXCELLENT', status: 'AVAILABLE' },
    { id: 4, assetCode: 'AST-MOB-018', name: 'iPhone 15 (QA Test Device)', category: 'MOBILE', serialNumber: 'F2LZN99210', assignedTo: 'Sneha Kulkarni', assignedDate: '2026-09-05', condition: 'GOOD', status: 'ASSIGNED' },
    { id: 5, assetCode: 'AST-LTP-048', name: 'MacBook Pro 16" M3 Max (64GB)', category: 'LAPTOP', serialNumber: 'C02M3MAX1102', assignedTo: 'Karthik Reddy', assignedDate: '2024-01-20', condition: 'EXCELLENT', status: 'ASSIGNED' },
    { id: 6, assetCode: 'AST-DSK-012', name: 'Dell UltraSharp 27" 4K USB-C Monitor', category: 'DESKTOP', serialNumber: 'CN0DELL274K09', assignedTo: 'Arjun Menon', assignedDate: '2025-03-04', condition: 'EXCELLENT', status: 'ASSIGNED' },
    { id: 7, assetCode: 'AST-LTP-060', name: 'Dell Latitude 7450 (16GB)', category: 'LAPTOP', serialNumber: 'DL7450IND982', assignedTo: 'Priya Nair', assignedDate: '2024-01-16', condition: 'GOOD', status: 'ASSIGNED' },
    { id: 8, assetCode: 'AST-MOB-022', name: 'Google Pixel 9 (ESS Mobile QA)', category: 'MOBILE', serialNumber: 'GPX9QA44109', assignedTo: 'Pooja Deshpande', assignedDate: '2025-04-10', condition: 'EXCELLENT', status: 'ASSIGNED' },
    { id: 9, assetCode: 'AST-ACC-031', name: 'Logitech MX Master 3S + Keychron K2', category: 'ACCESSORY', serialNumber: 'LOGIK2MX9910', assignedTo: null, assignedDate: null, condition: 'GOOD', status: 'AVAILABLE' },
    { id: 10, assetCode: 'AST-LTP-019', name: 'ThinkPad T14 Gen 3 (Battery Service)', category: 'LAPTOP', serialNumber: 'PF3T14SRV007', assignedTo: null, assignedDate: null, condition: 'MAINTENANCE', status: 'MAINTENANCE' },
  ]);

  readonly trainings = signal<TrainingProgram[]>([
    { id: 1, title: 'POSH Compliance & Workplace Ethics', category: 'Compliance', instructor: 'Ananya Deshmukh', scheduleDate: '2026-12-10', durationHours: 2, enrolledCount: 48, completionRate: 88, status: 'ONGOING' },
    { id: 2, title: 'India Labour Codes & FY26-27 TDS Regime', category: 'Finance & HR', instructor: 'Vikramjit Singh', scheduleDate: '2026-12-18', durationHours: 3, enrolledCount: 16, completionRate: 0, status: 'UPCOMING' },
    { id: 3, title: 'Angular 22 Signals & Zoneless Workshop', category: 'Engineering', instructor: 'Karthik Reddy', scheduleDate: '2026-11-15', durationHours: 4, enrolledCount: 22, completionRate: 100, status: 'COMPLETED' },
    { id: 4, title: 'Spring Boot 3 Multi-Tenant Security Deep Dive', category: 'Engineering', instructor: 'Aarav Sharma', scheduleDate: '2026-12-12', durationHours: 3, enrolledCount: 19, completionRate: 45, status: 'ONGOING' },
    { id: 5, title: 'DPDP Act & Employee Data Privacy Controls', category: 'Security & Legal', instructor: 'Priya Nair', scheduleDate: '2026-12-22', durationHours: 2, enrolledCount: 34, completionRate: 0, status: 'UPCOMING' },
    { id: 6, title: 'Design Systems & WCAG Accessibility', category: 'Product & Design', instructor: 'Meera Krishnan', scheduleDate: '2026-11-08', durationHours: 3, enrolledCount: 14, completionRate: 100, status: 'COMPLETED' },
    { id: 7, title: 'Enterprise SaaS Discovery & Demo Mastery', category: 'Sales', instructor: 'Siddharth Khanna', scheduleDate: '2026-12-05', durationHours: 2, enrolledCount: 12, completionRate: 75, status: 'ONGOING' },
  ]);

  readonly separations = signal<SeparationRequest[]>([
    { id: 1, employeeCode: 'EMP-0112', employeeName: 'Vikash Verma', department: 'Engineering', resignationDate: '2026-10-15', lastWorkingDay: '2026-12-14', noticeDays: 60, ktCompleted: true, assetsReturned: false, fnfAmount: 142500, status: 'CLEARANCE' },
    { id: 2, employeeCode: 'EMP-0074', employeeName: 'Meenakshi Iyer', department: 'Product & Design', resignationDate: '2026-09-20', lastWorkingDay: '2026-11-19', noticeDays: 60, ktCompleted: true, assetsReturned: true, fnfAmount: 198400, status: 'FNF_PROCESSED' },
    { id: 3, employeeCode: 'EMP-0091', employeeName: 'Harshvardhan Rao', department: 'Enterprise Sales', resignationDate: '2026-11-25', lastWorkingDay: '2027-01-24', noticeDays: 60, ktCompleted: false, assetsReturned: false, fnfAmount: 165000, status: 'NOTICE_PERIOD' },
    { id: 4, employeeCode: 'EMP-0068', employeeName: 'Deepika Nair', department: 'Customer Success', resignationDate: '2026-08-10', lastWorkingDay: '2026-10-09', noticeDays: 60, ktCompleted: true, assetsReturned: true, fnfAmount: 124800, status: 'COMPLETED' },
    { id: 5, employeeCode: 'EMP-0095', employeeName: 'Saurabh Tiwari', department: 'Quality Assurance', resignationDate: '2026-12-01', lastWorkingDay: '2027-01-30', noticeDays: 60, ktCompleted: false, assetsReturned: false, fnfAmount: 112000, status: 'SUBMITTED' },
  ]);

  readonly roles = signal<RoleSummary[]>([
    { id: 1, code: 'ORGANIZATION_OWNER', name: 'Organization Owner', description: 'Full tenant governance, billing, and company configuration', systemRole: true, userCount: 1, permissions: ['ORG_VIEW', 'ORG_CREATE', 'ORG_EDIT', 'USER_VIEW', 'USER_CREATE', 'ROLE_MANAGE', 'EMPLOYEE_VIEW', 'PAYROLL_APPROVE', 'SETTINGS_EDIT'] },
    { id: 2, code: 'COMPANY_ADMIN', name: 'Company Admin', description: 'Company hierarchy, branches, holidays, and user management', systemRole: true, userCount: 2, permissions: ['ORG_VIEW', 'ORG_CREATE', 'ORG_EDIT', 'USER_VIEW', 'USER_CREATE', 'EMPLOYEE_VIEW', 'SETTINGS_VIEW'] },
    { id: 3, code: 'HR_MANAGER', name: 'HR Manager', description: 'Employee lifecycle, ATS, onboarding, attendance, and leave approvals', systemRole: true, userCount: 2, permissions: ['EMPLOYEE_VIEW', 'EMPLOYEE_CREATE', 'EMPLOYEE_EDIT', 'ATTENDANCE_APPROVE', 'LEAVE_APPROVE', 'REPORT_VIEW'] },
    { id: 4, code: 'PAYROLL_MANAGER', name: 'Payroll Manager', description: 'Salary structures, monthly payroll calculation, statutory compliance & bank files', systemRole: true, userCount: 2, permissions: ['EMPLOYEE_VIEW', 'PAYROLL_VIEW', 'PAYROLL_PROCESS', 'PAYROLL_APPROVE', 'PAYROLL_EXPORT'] },
    { id: 5, code: 'MANAGER', name: 'Reporting Manager', description: 'Team attendance, leave approvals, and performance evaluations', systemRole: true, userCount: 6, permissions: ['EMPLOYEE_VIEW', 'ATTENDANCE_VIEW', 'ATTENDANCE_APPROVE', 'LEAVE_APPROVE'] },
    { id: 6, code: 'EMPLOYEE', name: 'Employee', description: 'Employee Self-Service portal access', systemRole: true, userCount: 84, permissions: ['ESS_PROFILE_VIEW', 'ATTENDANCE_CREATE', 'LEAVE_CREATE'] },
  ]);

  readonly tenantUsers = signal<TenantUserAccount[]>([
    { id: 1, fullName: 'Ananya Deshmukh', email: 'ananya.d@acme.in', roleCode: 'HR_MANAGER', companyName: 'Acme Technologies India Pvt Ltd', mfaEnabled: true, status: 'ACTIVE', lastLogin: '2026-12-02 09:42 IST' },
    { id: 2, fullName: 'Vikramjit Singh', email: 'vikramjit@acme.in', roleCode: 'PAYROLL_MANAGER', companyName: 'Acme Technologies India Pvt Ltd', mfaEnabled: true, status: 'ACTIVE', lastLogin: '2026-12-02 10:15 IST' },
    { id: 3, fullName: 'Raghavendra Rao', email: 'raghav@acme.in', roleCode: 'ORGANIZATION_OWNER', companyName: 'Acme Technologies India Pvt Ltd', mfaEnabled: true, status: 'ACTIVE', lastLogin: '2026-12-02 09:05 IST' },
    { id: 4, fullName: 'Meera Krishnan', email: 'meera.k@acme.in', roleCode: 'COMPANY_ADMIN', companyName: 'Acme Digital Labs LLP', mfaEnabled: true, status: 'ACTIVE', lastLogin: '2026-12-01 18:22 IST' },
    { id: 5, fullName: 'Aarav Sharma', email: 'aarav.sharma@acme.in', roleCode: 'EMPLOYEE', companyName: 'Acme Technologies India Pvt Ltd', mfaEnabled: false, status: 'ACTIVE', lastLogin: '2026-12-02 09:28 IST' },
    { id: 6, fullName: 'Karthik Reddy', email: 'karthik.reddy@acme.in', roleCode: 'MANAGER', companyName: 'Acme Technologies India Pvt Ltd', mfaEnabled: true, status: 'ACTIVE', lastLogin: '2026-12-02 09:15 IST' },
    { id: 7, fullName: 'Priya Nair', email: 'priya.nair@acme.in', roleCode: 'HR_MANAGER', companyName: 'Acme Technologies India Pvt Ltd', mfaEnabled: true, status: 'ACTIVE', lastLogin: '2026-12-02 09:35 IST' },
    { id: 8, fullName: 'Rohan Malhotra', email: 'rohan.malhotra@acme.in', roleCode: 'PAYROLL_MANAGER', companyName: 'Acme Technologies India Pvt Ltd', mfaEnabled: false, status: 'ACTIVE', lastLogin: '2026-12-02 09:22 IST' },
    { id: 9, fullName: 'Tanvi Joshi', email: 'tanvi.joshi@acme.in', roleCode: 'EMPLOYEE', companyName: 'Acme Technologies India Pvt Ltd', mfaEnabled: false, status: 'INVITED', lastLogin: 'Never' },
    { id: 10, fullName: 'Vikash Verma', email: 'vikash.v@acme.in', roleCode: 'EMPLOYEE', companyName: 'Acme Technologies India Pvt Ltd', mfaEnabled: false, status: 'LOCKED', lastLogin: '2026-11-28 14:10 IST' },
  ]);

  readonly holidays = signal<HolidayItem[]>([
    { id: 1, date: '2026-12-25', name: 'Christmas Day', type: 'NATIONAL', branch: 'All Branches' },
    { id: 2, date: '2027-01-01', name: 'New Year Day', type: 'COMPANY', branch: 'All Branches' },
    { id: 3, date: '2027-01-14', name: 'Makar Sankranti / Pongal', type: 'REGIONAL', branch: 'Bengaluru, Hyderabad & Chennai' },
    { id: 4, date: '2027-01-26', name: 'Republic Day', type: 'NATIONAL', branch: 'All Branches' },
    { id: 5, date: '2027-03-24', name: 'Holi', type: 'NATIONAL', branch: 'All Branches' },
    { id: 6, date: '2027-03-30', name: 'Ugadi / Gudi Padwa', type: 'REGIONAL', branch: 'Bengaluru, Hyderabad & Pune' },
    { id: 7, date: '2027-05-01', name: 'Maharashtra Day / May Day', type: 'REGIONAL', branch: 'Mumbai & Pune' },
    { id: 8, date: '2027-08-15', name: 'Independence Day', type: 'NATIONAL', branch: 'All Branches' },
    { id: 9, date: '2027-10-02', name: 'Gandhi Jayanti', type: 'NATIONAL', branch: 'All Branches' },
    { id: 10, date: '2027-10-29', name: 'Diwali / Deepavali', type: 'NATIONAL', branch: 'All Branches' },
  ]);

  readonly totalActiveHeadcount = computed(() =>
    this.employees().filter((e) => e.status !== 'TERMINATED' && e.status !== 'EXIT_COMPLETED').length,
  );

  readonly pendingLeaveCount = computed(() =>
    this.leaveApplications().filter((l) => l.status === 'PENDING').length,
  );

  readonly pendingExpenseCount = computed(() =>
    this.expenseClaims().filter((e) => e.status === 'SUBMITTED' || e.status === 'MANAGER_APPROVED').length,
  );

  addEmployee(input: Omit<EmployeeRecord, 'id' | 'employeeCode'>): EmployeeRecord {
    const nextNum = 100 + this.employees().length + 1;
    const created: EmployeeRecord = {
      ...input,
      id: Date.now(),
      employeeCode: `EMP-0${nextNum}`,
    };
    this.employees.update((list) => [created, ...list]);
    return created;
  }

  updateEmployee(id: number, patch: Partial<EmployeeRecord>): void {
    this.updateItem(this.employees, id, patch);
  }

  deleteEmployee(id: number): void {
    this.removeItem(this.employees, id);
  }

  addCompany(input: Omit<CompanyRecord, 'id'>): void {
    this.prependItem(this.companies, input);
  }

  updateCompany(id: number, patch: Partial<CompanyRecord>): void {
    this.updateItem(this.companies, id, patch);
  }

  deleteCompany(id: number): void {
    this.removeItem(this.companies, id);
  }

  addBranch(input: Omit<BranchRecord, 'id'>): void {
    this.prependItem(this.branches, input);
  }

  updateBranch(id: number, patch: Partial<BranchRecord>): void {
    this.updateItem(this.branches, id, patch);
  }

  deleteBranch(id: number): void {
    this.removeItem(this.branches, id);
  }

  addDepartment(input: Omit<DepartmentRecord, 'id'>): void {
    this.prependItem(this.departments, input);
  }

  updateDepartment(id: number, patch: Partial<DepartmentRecord>): void {
    this.updateItem(this.departments, id, patch);
  }

  deleteDepartment(id: number): void {
    this.removeItem(this.departments, id);
  }

  addDesignation(input: Omit<DesignationRecord, 'id'>): void {
    this.prependItem(this.designations, input);
  }

  updateDesignation(id: number, patch: Partial<DesignationRecord>): void {
    this.updateItem(this.designations, id, patch);
  }

  deleteDesignation(id: number): void {
    this.removeItem(this.designations, id);
  }

  addHoliday(input: Omit<HolidayItem, 'id'>): void {
    this.prependItem(this.holidays, input);
  }

  updateHoliday(id: number, patch: Partial<HolidayItem>): void {
    this.updateItem(this.holidays, id, patch);
  }

  deleteHoliday(id: number): void {
    this.removeItem(this.holidays, id);
  }

  advanceCandidateStage(id: number, stage: CandidateStage): void {
    this.candidates.update((list) => list.map((c) => (c.id === id ? { ...c, stage } : c)));
  }

  addJobPosting(input: Omit<JobPosting, 'id' | 'applicantsCount' | 'status'>): void {
    this.jobs.update((list) => [
      { ...input, id: Date.now(), applicantsCount: 0, status: 'OPEN' },
      ...list,
    ]);
  }

  updateJobPosting(id: number, patch: Partial<JobPosting>): void {
    this.updateItem(this.jobs, id, patch);
  }

  deleteJobPosting(id: number): void {
    this.removeItem(this.jobs, id);
  }

  addCandidate(input: Omit<CandidateApplication, 'id'>): void {
    this.prependItem(this.candidates, input);
  }

  updateCandidate(id: number, patch: Partial<CandidateApplication>): void {
    this.updateItem(this.candidates, id, patch);
  }

  deleteCandidate(id: number): void {
    this.removeItem(this.candidates, id);
  }

  addOnboarding(input: Omit<OnboardingTask, 'id'>): void {
    this.prependItem(this.onboardingTasks, input);
  }

  updateOnboarding(id: number, patch: Partial<OnboardingTask>): void {
    this.updateItem(this.onboardingTasks, id, patch);
  }

  deleteOnboarding(id: number): void {
    this.removeItem(this.onboardingTasks, id);
  }

  addAttendance(input: Omit<AttendanceRecord, 'id'>): void {
    this.prependItem(this.attendanceRecords, input);
  }

  updateAttendance(id: number, patch: Partial<AttendanceRecord>): void {
    this.updateItem(this.attendanceRecords, id, patch);
  }

  deleteAttendance(id: number): void {
    this.removeItem(this.attendanceRecords, id);
  }

  decideLeave(id: number, decision: 'APPROVED' | 'REJECTED' | 'CANCELLED'): void {
    this.leaveApplications.update((list) =>
      list.map((l) => (l.id === id ? { ...l, status: decision } : l)),
    );
  }

  submitLeave(input: Omit<LeaveApplication, 'id' | 'status'>): void {
    this.leaveApplications.update((list) => [
      { ...input, id: Date.now(), status: 'PENDING' },
      ...list,
    ]);
  }

  updateLeave(id: number, patch: Partial<LeaveApplication>): void {
    this.updateItem(this.leaveApplications, id, patch);
  }

  deleteLeave(id: number): void {
    this.removeItem(this.leaveApplications, id);
  }

  addShift(input: Omit<ShiftDefinition, 'id'>): void {
    this.prependItem(this.shifts, input);
  }

  updateShift(id: number, patch: Partial<ShiftDefinition>): void {
    this.updateItem(this.shifts, id, patch);
  }

  deleteShift(id: number): void {
    this.removeItem(this.shifts, id);
  }

  addRoster(input: Omit<ShiftRosterAssignment, 'id'>): void {
    this.prependItem(this.shiftRoster, input);
  }

  updateRoster(id: number, patch: Partial<ShiftRosterAssignment>): void {
    this.updateItem(this.shiftRoster, id, patch);
  }

  deleteRoster(id: number): void {
    this.removeItem(this.shiftRoster, id);
  }

  addSalaryStructure(input: Omit<SalaryStructure, 'id'>): void {
    this.prependItem(this.salaryStructures, input);
  }

  updateSalaryStructure(id: number, patch: Partial<SalaryStructure>): void {
    this.updateItem(this.salaryStructures, id, patch);
  }

  deleteSalaryStructure(id: number): void {
    this.removeItem(this.salaryStructures, id);
  }

  deletePayrollRun(id: number): void {
    this.removeItem(this.payrollRuns, id);
  }

  addGoal(input: Omit<PerformanceGoal, 'id'>): void {
    this.prependItem(this.performanceGoals, input);
  }

  updateGoal(id: number, patch: Partial<PerformanceGoal>): void {
    this.updateItem(this.performanceGoals, id, patch);
  }

  deleteGoal(id: number): void {
    this.removeItem(this.performanceGoals, id);
  }

  updateExpense(id: number, patch: Partial<ExpenseClaim>): void {
    this.updateItem(this.expenseClaims, id, patch);
  }

  deleteExpense(id: number): void {
    this.removeItem(this.expenseClaims, id);
  }

  addAsset(input: Omit<AssetItem, 'id'>): void {
    this.prependItem(this.assets, input);
  }

  updateAsset(id: number, patch: Partial<AssetItem>): void {
    this.updateItem(this.assets, id, patch);
  }

  deleteAsset(id: number): void {
    this.removeItem(this.assets, id);
  }

  addTraining(input: Omit<TrainingProgram, 'id'>): void {
    this.prependItem(this.trainings, input);
  }

  updateTraining(id: number, patch: Partial<TrainingProgram>): void {
    this.updateItem(this.trainings, id, patch);
  }

  deleteTraining(id: number): void {
    this.removeItem(this.trainings, id);
  }

  addSeparation(input: Omit<SeparationRequest, 'id'>): void {
    this.prependItem(this.separations, input);
  }

  updateSeparation(id: number, patch: Partial<SeparationRequest>): void {
    this.updateItem(this.separations, id, patch);
  }

  deleteSeparation(id: number): void {
    this.removeItem(this.separations, id);
  }

  addUser(input: Omit<TenantUserAccount, 'id'>): void {
    this.prependItem(this.tenantUsers, input);
  }

  updateUser(id: number, patch: Partial<TenantUserAccount>): void {
    this.updateItem(this.tenantUsers, id, patch);
  }

  deleteUser(id: number): void {
    this.removeItem(this.tenantUsers, id);
  }

  private prependItem<T extends { id: number }>(sig: WritableSignal<T[]>, input: Omit<T, 'id'>): void {
    sig.update((list) => [{ ...input, id: Date.now() } as T, ...list]);
  }

  private updateItem<T extends { id: number }>(sig: WritableSignal<T[]>, id: number, patch: Partial<T>): void {
    sig.update((list) => list.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }

  private removeItem<T extends { id: number }>(sig: WritableSignal<T[]>, id: number): void {
    sig.update((list) => list.filter((item) => item.id !== id));
  }

  toggleCheckIn(employeeCode: string, employeeName: string, department: string): string {
    const today = '2026-12-02';
    const existing = this.attendanceRecords().find(
      (r) => r.employeeCode === employeeCode && r.date === today,
    );
    const nowTime = new Date().toTimeString().slice(0, 5);
    if (!existing) {
      this.attendanceRecords.update((list) => [
        {
          id: Date.now(),
          employeeCode,
          employeeName,
          department,
          date: today,
          shiftName: 'General (09:30 - 18:30)',
          checkIn: nowTime,
          checkOut: null,
          workHours: 0,
          overtimeHours: 0,
          source: 'WEB',
          status: 'PRESENT',
          regularizationStatus: 'NONE',
        },
        ...list,
      ]);
      return `Checked in at ${nowTime}`;
    }
    if (!existing.checkOut) {
      this.attendanceRecords.update((list) =>
        list.map((r) =>
          r.id === existing.id ? { ...r, checkOut: nowTime, workHours: 8.5 } : r,
        ),
      );
      return `Checked out at ${nowTime}`;
    }
    return 'Today attendance already completed';
  }

  decideRegularization(id: number, decision: 'APPROVED' | 'REJECTED'): void {
    this.attendanceRecords.update((list) =>
      list.map((r) =>
        r.id === id
          ? {
              ...r,
              regularizationStatus: decision,
              status: decision === 'APPROVED' ? 'PRESENT' : r.status,
            }
          : r,
      ),
    );
  }

  createPayrollRun(periodLabel: string, payDate: string): PayrollRun {
    const lines = this.computeLinesFromEmployees(this.employees());
    const run: PayrollRun = {
      id: Date.now(),
      periodLabel,
      payDate,
      status: 'CALCULATED',
      employeeCount: lines.length,
      totalGross: lines.reduce((sum, l) => sum + l.grossSalary, 0),
      totalDeductions: lines.reduce((sum, l) => sum + l.totalDeductions, 0),
      totalNet: lines.reduce((sum, l) => sum + l.netSalary, 0),
      lines,
    };
    this.payrollRuns.update((list) => [run, ...list]);
    return run;
  }

  transitionPayrollRun(id: number, status: PayrollRun['status']): void {
    this.payrollRuns.update((list) =>
      list.map((r) => (r.id === id ? { ...r, status } : r)),
    );
  }

  decideExpense(id: number, status: ExpenseClaim['status']): void {
    this.expenseClaims.update((list) =>
      list.map((e) => (e.id === id ? { ...e, status } : e)),
    );
  }

  submitExpense(input: Omit<ExpenseClaim, 'id' | 'status'>): void {
    this.expenseClaims.update((list) => [
      { ...input, id: Date.now(), status: 'SUBMITTED' },
      ...list,
    ]);
  }

  assignOrReturnAsset(id: number, employeeName: string | null): void {
    this.assets.update((list) =>
      list.map((a) =>
        a.id === id
          ? {
              ...a,
              assignedTo: employeeName,
              assignedDate: employeeName ? '2026-12-02' : null,
              status: employeeName ? 'ASSIGNED' : 'AVAILABLE',
            }
          : a,
      ),
    );
  }

  private computeLinesFromEmployees(emps: EmployeeRecord[]): PayrollEmployeeLine[] {
    return emps
      .filter((e) => e.status !== 'TERMINATED' && e.status !== 'EXIT_COMPLETED')
      .map((emp) => {
        const monthlyGross = Math.round(emp.ctcAnnual / 12);
        const basic = Math.round(monthlyGross * 0.5);
        const hra = Math.round(basic * 0.4);
        const allowances = Math.max(0, monthlyGross - basic - hra);
        const pfEmployee = emp.employmentType === 'CONTRACT' ? 0 : Math.round(Math.min(basic, 15000) * 0.12);
        const esiEmployee = emp.employmentType === 'CONTRACT' || monthlyGross > 21000 ? 0 : Math.round(monthlyGross * 0.0075);
        const professionalTax = monthlyGross >= 15000 ? 200 : 0;
        const tds = emp.employmentType === 'CONTRACT'
          ? Math.round(monthlyGross * 0.1)
          : monthlyGross > 75000
            ? Math.round((monthlyGross - 62500) * 0.15)
            : 0;
        const totalDeductions = pfEmployee + esiEmployee + professionalTax + tds;
        return {
          employeeId: emp.id,
          employeeCode: emp.employeeCode,
          employeeName: emp.fullName,
          department: emp.department,
          payableDays: 30,
          basic,
          hra,
          allowances,
          overtimePay: 0,
          grossSalary: monthlyGross,
          pfEmployee,
          esiEmployee,
          professionalTax,
          tds,
          totalDeductions,
          netSalary: monthlyGross - totalDeductions,
        };
      });
  }

  private buildInitialPayrollRuns(): PayrollRun[] {
    const novLines = this.computeLinesFromEmployees(this.employees());
    const octLines = this.computeLinesFromEmployees(this.employees().slice(0, 10));

    return [
      {
        id: 202611,
        periodLabel: 'November 2026',
        payDate: '2026-11-30',
        status: 'FINALIZED',
        employeeCount: novLines.length,
        totalGross: novLines.reduce((s, l) => s + l.grossSalary, 0),
        totalDeductions: novLines.reduce((s, l) => s + l.totalDeductions, 0),
        totalNet: novLines.reduce((s, l) => s + l.netSalary, 0),
        lines: novLines,
      },
      {
        id: 202610,
        periodLabel: 'October 2026',
        payDate: '2026-10-31',
        status: 'FINALIZED',
        employeeCount: octLines.length,
        totalGross: octLines.reduce((s, l) => s + l.grossSalary, 0),
        totalDeductions: octLines.reduce((s, l) => s + l.totalDeductions, 0),
        totalNet: octLines.reduce((s, l) => s + l.netSalary, 0),
        lines: octLines,
      },
    ];
  }
}
