import { supabaseAdmin } from './supabase';
import { ActualExpense, CreateActualExpenseRequest } from '../types';
import { AppError } from '../middleware/error-handler';
import { expenseItemService } from './expense-item.service';

export class ActualExpenseService {
  async getActualExpenses(expenseItemId: string): Promise<ActualExpense[]> {
    const { data: expenses, error } = await supabaseAdmin
      .from('actual_expenses')
      .select('*, expense_splits(*)')
      .eq('expense_item_id', expenseItemId)
      .order('expense_date', { ascending: false });

    if (error) {
      throw new AppError(500, 'ACTUAL_EXPENSES_FETCH_FAILED', 'Failed to fetch actual expenses');
    }

    return expenses as ActualExpense[];
  }

  async getActualExpense(expenseId: string): Promise<ActualExpense> {
    const { data: expense, error } = await supabaseAdmin
      .from('actual_expenses')
      .select('*, expense_splits(*)')
      .eq('id', expenseId)
      .single();

    if (error || !expense) {
      throw new AppError(404, 'ACTUAL_EXPENSE_NOT_FOUND', 'Actual expense not found');
    }

    return expense as ActualExpense;
  }

  async createActualExpense(
    expenseItemId: string,
    paidBy: string,
    data: CreateActualExpenseRequest
  ): Promise<ActualExpense> {
    // 비용 항목 존재 확인 및 프로젝트 ID 가져오기
    const { data: expenseItem } = await supabaseAdmin
      .from('expense_items')
      .select('id, project_id')
      .eq('id', expenseItemId)
      .single();

    if (!expenseItem) {
      throw new AppError(404, 'EXPENSE_ITEM_NOT_FOUND', 'Expense item not found');
    }

    // 프로젝트 멤버 확인 및 없으면 추가
    const { data: members } = await supabaseAdmin
      .from('project_members')
      .select('*')
      .eq('project_id', expenseItem.project_id);

    if (!members || members.length === 0) {
      console.log(`No members found for project ${expenseItem.project_id}, adding user ${paidBy} as admin`);
      await supabaseAdmin
        .from('project_members')
        .insert({
          project_id: expenseItem.project_id,
          user_id: paidBy,
          role: 'admin',
        });
    }

    // 분담 금액 합계가 실제 지출 금액과 일치하는지 확인
    const splitsTotal = data.splits.reduce((sum, split) => sum + split.amount, 0);
    if (Math.abs(splitsTotal - data.amount) > 0.01) {
      // 부동소수점 오차 허용
      throw new AppError(
        400,
        'SPLITS_AMOUNT_MISMATCH',
        'Sum of split amounts must equal the total amount'
      );
    }

    // 실제 지출 생성
    const { data: actualExpense, error: expenseError } = await supabaseAdmin
      .from('actual_expenses')
      .insert({
        expense_item_id: expenseItemId,
        amount: data.amount,
        expense_date: data.expense_date,
        paid_by: paidBy,
        payment_method: data.payment_method,
        receipt_url: data.receipt_url,
        memo: data.memo,
      })
      .select()
      .single();

    if (expenseError || !actualExpense) {
      console.error('Supabase error creating actual expense:', expenseError);
      throw new AppError(
        500,
        'ACTUAL_EXPENSE_CREATE_FAILED',
        `Failed to create actual expense: ${expenseError?.message || 'Unknown error'}`
      );
    }

    // 분담 정보 저장
    const splits = data.splits.map(split => ({
      actual_expense_id: actualExpense.id,
      user_id: split.user_id,
      amount: split.amount,
    }));

    const { error: splitsError } = await supabaseAdmin
      .from('expense_splits')
      .insert(splits);

    if (splitsError) {
      // 롤백: 실제 지출 삭제
      await supabaseAdmin.from('actual_expenses').delete().eq('id', actualExpense.id);
      throw new AppError(500, 'SPLITS_CREATE_FAILED', 'Failed to create expense splits');
    }

    // 비용 항목 상태 업데이트
    await expenseItemService.updateItemStatus(expenseItemId);

    return actualExpense as ActualExpense;
  }

  async updateActualExpense(
    expenseId: string,
    data: Partial<CreateActualExpenseRequest>
  ): Promise<ActualExpense> {
    const updateData: any = {};

    if (data.amount !== undefined) updateData.amount = data.amount;
    if (data.expense_date !== undefined) updateData.expense_date = data.expense_date;
    if (data.payment_method !== undefined) updateData.payment_method = data.payment_method;
    if (data.receipt_url !== undefined) updateData.receipt_url = data.receipt_url;
    if (data.memo !== undefined) updateData.memo = data.memo;

    const { data: expense, error } = await supabaseAdmin
      .from('actual_expenses')
      .update(updateData)
      .eq('id', expenseId)
      .select()
      .single();

    if (error || !expense) {
      throw new AppError(500, 'ACTUAL_EXPENSE_UPDATE_FAILED', 'Failed to update actual expense');
    }

    // 분담 정보 업데이트 (제공된 경우)
    if (data.splits && data.splits.length > 0) {
      // 기존 분담 정보 삭제
      await supabaseAdmin
        .from('expense_splits')
        .delete()
        .eq('actual_expense_id', expenseId);

      // 새 분담 정보 추가
      const splits = data.splits.map(split => ({
        actual_expense_id: expenseId,
        user_id: split.user_id,
        amount: split.amount,
      }));

      await supabaseAdmin.from('expense_splits').insert(splits);
    }

    // 비용 항목 상태 업데이트
    await expenseItemService.updateItemStatus(expense.expense_item_id);

    return expense as ActualExpense;
  }

  async deleteActualExpense(expenseId: string): Promise<void> {
    // 비용 항목 ID 가져오기
    const { data: expense } = await supabaseAdmin
      .from('actual_expenses')
      .select('expense_item_id')
      .eq('id', expenseId)
      .single();

    const { error } = await supabaseAdmin
      .from('actual_expenses')
      .delete()
      .eq('id', expenseId);

    if (error) {
      throw new AppError(500, 'ACTUAL_EXPENSE_DELETE_FAILED', 'Failed to delete actual expense');
    }

    // 비용 항목 상태 업데이트
    if (expense) {
      await expenseItemService.updateItemStatus(expense.expense_item_id);
    }
  }
}

export const actualExpenseService = new ActualExpenseService();
