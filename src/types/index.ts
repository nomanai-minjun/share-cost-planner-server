import 'multer';

// Database Types
export interface Project {
  id: string;
  name: string;
  template: 'wedding' | 'travel' | 'other';
  currency: string;
  budget?: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectMember {
  id: string;
  project_id: string;
  user_id: string;
  role: 'admin' | 'editor' | 'viewer';
  joined_at: string;
}

export interface Category {
  id: string;
  project_id: string;
  name: string;
  icon?: string;
  color?: string;
  is_default: boolean;
  created_at: string;
}

export interface ExpenseItem {
  id: string;
  project_id: string;
  category_id?: string;
  name: string;
  estimated_cost: number;
  status: 'pending' | 'in_progress' | 'completed' | 'over_budget';
  assigned_to?: string;
  due_date?: string;
  memo?: string;
  created_at: string;
  updated_at: string;
}

export interface ActualExpense {
  id: string;
  expense_item_id: string;
  amount: number;
  expense_date: string;
  paid_by: string;
  payment_method?: 'card' | 'cash' | 'transfer';
  receipt_url?: string;
  memo?: string;
  created_at: string;
}

export interface ExpenseSplit {
  id: string;
  actual_expense_id: string;
  user_id: string;
  amount: number;
  created_at: string;
}

export interface AdView {
  id: string;
  project_id: string;
  user_id: string;
  ad_type: string;
  viewed_at: string;
}

export interface UserProfile {
  id: string;
  user_id: string;
  nickname: string;
  avatar_url?: string;
  birth_date?: string;
  gender?: 'male' | 'female' | 'other';
  interests?: string[];
  is_complete: boolean;
  created_at: string;
  updated_at: string;
}

// Request Types
export interface CreateProjectRequest {
  name: string;
  template: 'wedding' | 'travel' | 'other';
  currency?: string;
  budget?: number;
}

export interface UpdateProjectRequest {
  name?: string;
  budget?: number;
  currency?: string;
}

export interface CreateCategoryRequest {
  name: string;
  icon?: string;
  color?: string;
}

export interface CreateExpenseItemRequest {
  category_id?: string;
  name: string;
  estimated_cost: number;
  assigned_to?: string;
  due_date?: string;
  memo?: string;
}

export interface UpdateExpenseItemRequest {
  category_id?: string;
  name?: string;
  estimated_cost?: number;
  status?: 'pending' | 'in_progress' | 'completed' | 'over_budget';
  assigned_to?: string;
  due_date?: string;
  memo?: string;
}

export interface CreateActualExpenseRequest {
  amount: number;
  expense_date: string;
  payment_method?: 'card' | 'cash' | 'transfer';
  receipt_url?: string;
  memo?: string;
  splits: {
    user_id: string;
    amount: number;
  }[];
}

export interface InviteMemberRequest {
  email: string;
  role: 'admin' | 'editor' | 'viewer';
}

export interface CreateProfileRequest {
  nickname: string;
  birth_date?: string;
  gender?: 'male' | 'female' | 'other';
  interests?: string[];
}

export interface UpdateProfileRequest {
  nickname?: string;
  birth_date?: string;
  gender?: 'male' | 'female' | 'other';
  interests?: string[];
}

// Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

export interface ProjectSummary {
  total_estimated: number;
  total_actual: number;
  difference: number;
  progress_percentage: number;
  items_count: number;
  completed_items: number;
}

export interface CategoryStats {
  category_id: string;
  category_name: string;
  estimated_total: number;
  actual_total: number;
  items_count: number;
}

// Auth Types
export interface AuthUser {
  id: string;
  email?: string;
  role?: string;
}

// Express Request with Auth and Multer
declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      projectMember?: ProjectMember;
      file?: Multer.File;
    }
  }
}
