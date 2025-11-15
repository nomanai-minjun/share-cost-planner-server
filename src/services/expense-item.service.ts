import { supabaseAdmin } from './supabase';
import { ExpenseItem, CreateExpenseItemRequest, UpdateExpenseItemRequest } from '../types';
import { AppError } from '../middleware/error-handler';

export class ExpenseItemService {
  async getExpenseItems(projectId: string): Promise<ExpenseItem[]> {
    const { data: items, error } = await supabaseAdmin
      .from('expense_items')
      .select('*, categories(name, icon, color)')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new AppError(500, 'EXPENSE_ITEMS_FETCH_FAILED', 'Failed to fetch expense items');
    }

    return items as ExpenseItem[];
  }

  async getExpenseItem(itemId: string): Promise<ExpenseItem> {
    const { data: item, error } = await supabaseAdmin
      .from('expense_items')
      .select('*, categories(name, icon, color), actual_expenses(*)')
      .eq('id', itemId)
      .single();

    if (error || !item) {
      throw new AppError(404, 'EXPENSE_ITEM_NOT_FOUND', 'Expense item not found');
    }

    return item as ExpenseItem;
  }

  async createExpenseItem(projectId: string, data: CreateExpenseItemRequest): Promise<ExpenseItem> {
    const { data: item, error } = await supabaseAdmin
      .from('expense_items')
      .insert({
        project_id: projectId,
        category_id: data.category_id,
        name: data.name,
        estimated_cost: data.estimated_cost,
        assigned_to: data.assigned_to,
        due_date: data.due_date,
        memo: data.memo,
        status: 'pending',
      })
      .select()
      .single();

    if (error || !item) {
      throw new AppError(500, 'EXPENSE_ITEM_CREATE_FAILED', 'Failed to create expense item');
    }

    return item as ExpenseItem;
  }

  async updateExpenseItem(itemId: string, data: UpdateExpenseItemRequest): Promise<ExpenseItem> {
    const updateData: any = {
      updated_at: new Date().toISOString(),
    };

    if (data.category_id !== undefined) updateData.category_id = data.category_id;
    if (data.name !== undefined) updateData.name = data.name;
    if (data.estimated_cost !== undefined) updateData.estimated_cost = data.estimated_cost;
    if (data.status !== undefined) updateData.status = data.status;
    if (data.assigned_to !== undefined) updateData.assigned_to = data.assigned_to;
    if (data.due_date !== undefined) updateData.due_date = data.due_date;
    if (data.memo !== undefined) updateData.memo = data.memo;

    const { data: item, error } = await supabaseAdmin
      .from('expense_items')
      .update(updateData)
      .eq('id', itemId)
      .select()
      .single();

    if (error || !item) {
      throw new AppError(500, 'EXPENSE_ITEM_UPDATE_FAILED', 'Failed to update expense item');
    }

    return item as ExpenseItem;
  }

  async deleteExpenseItem(itemId: string): Promise<void> {
    // 관련된 실제 지출이 있는지 확인
    const { data: actualExpenses } = await supabaseAdmin
      .from('actual_expenses')
      .select('id')
      .eq('expense_item_id', itemId)
      .limit(1);

    if (actualExpenses && actualExpenses.length > 0) {
      throw new AppError(
        400,
        'ITEM_HAS_EXPENSES',
        'Cannot delete expense item with actual expenses. Please delete expenses first.'
      );
    }

    const { error } = await supabaseAdmin
      .from('expense_items')
      .delete()
      .eq('id', itemId);

    if (error) {
      throw new AppError(500, 'EXPENSE_ITEM_DELETE_FAILED', 'Failed to delete expense item');
    }
  }

  async updateItemStatus(itemId: string): Promise<void> {
    // 실제 지출 합계 계산
    const { data: item } = await supabaseAdmin
      .from('expense_items')
      .select('estimated_cost, actual_expenses(amount)')
      .eq('id', itemId)
      .single();

    if (!item) return;

    const actualTotal = item.actual_expenses?.reduce(
      (sum: number, expense: any) => sum + parseFloat(expense.amount || 0),
      0
    ) || 0;
    const estimated = parseFloat(item.estimated_cost || 0);

    let status: string;
    if (actualTotal === 0) {
      status = 'pending';
    } else if (actualTotal < estimated) {
      status = 'in_progress';
    } else if (actualTotal <= estimated * 1.1) {
      // 10% 오차 허용
      status = 'completed';
    } else {
      status = 'over_budget';
    }

    await supabaseAdmin
      .from('expense_items')
      .update({ status })
      .eq('id', itemId);
  }
}

export const expenseItemService = new ExpenseItemService();
