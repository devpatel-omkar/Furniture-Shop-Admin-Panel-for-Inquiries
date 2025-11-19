
export enum InquiryStatus {
  PENDING = 'Pending',
  CONFIRMED = 'Confirmed',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled'
}

export enum WorkStatus {
  NOT_STARTED = 'Not Started',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Work Completed'
}

export enum PaymentMode {
  CASH = 'Cash',
  UPI = 'UPI',
  BANK_TRANSFER = 'Bank Transfer',
  CHEQUE = 'Cheque'
}

export interface Payment {
  id: string;
  amount: number;
  date: string;
  mode: PaymentMode;
  notes: string;
}

export interface Estimate {
  materialCost: number;
  labourCost: number;
  transportCost: number;
  finishType: string; // e.g., Matte, Glossy, PU
  extraCharges: number;
  taxPercent: number;
}

export interface Inquiry {
  id: string;
  firstName: string;
  surname: string;
  mobile: string;
  budget: number;
  details: string; // Description of requirement
  location: string; // Site location
  inquiryDate: string;
  status: InquiryStatus;
  
  // Fields for Confirmed Projects
  workStatus?: WorkStatus;
  estimate?: Estimate;
  payments?: Payment[];
  completionDate?: string;
  assignedStaff?: string;
  images?: string[]; // Reference images (Base64 or URL)
  
  updatedAt: string;
}

export interface Notification {
  id: string;
  title: string;
  description: string;
  read: boolean;
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'alert';
}

export type ViewState = 
  | 'LOGIN'
  | 'DASHBOARD'
  | 'ADD_INQUIRY'
  | 'PENDING_INQUIRIES'
  | 'CONFIRMED_INQUIRIES'
  | 'COMPLETED_PROJECTS'
  | 'NOTIFICATIONS'
  | 'REPORTS'
  | 'SETTINGS';
