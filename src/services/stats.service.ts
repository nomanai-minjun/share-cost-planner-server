import { supabaseAdmin } from './supabase';
import { ProjectSummary, CategoryStats } from '../types';
import { AppError } from '../middleware/error-handler';

export class StatsService {
  async getProjectSummary(projectId: string): Promise<ProjectSummary> {
    // 비용 항목과 실제 지출 데이터 가져오기
    const { data: items, error } = await supabaseAdmin
      .from('expense_items')
      .select('estimated_cost, status, actual_expenses(amount)')
      .eq('project_id', projectId);

    if (error) {
      throw new AppError(500, 'SUMMARY_FETCH_FAILED', 'Failed to fetch project summary');
    }

    let totalEstimated = 0;
    let totalActual = 0;
    let itemsCount = items?.length || 0;
    let completedItems = 0;

    items?.forEach((item: any) => {
      totalEstimated += parseFloat(item.estimated_cost || 0);

      const itemActual = item.actual_expenses?.reduce(
        (sum: number, expense: any) => sum + parseFloat(expense.amount || 0),
        0
      ) || 0;
      totalActual += itemActual;

      if (item.status === 'completed' || item.status === 'over_budget') {
        completedItems++;
      }
    });

    const difference = totalEstimated - totalActual;
    const progressPercentage = totalEstimated > 0
      ? Math.round((totalActual / totalEstimated) * 100)
      : 0;

    return {
      total_estimated: totalEstimated,
      total_actual: totalActual,
      difference,
      progress_percentage: progressPercentage,
      items_count: itemsCount,
      completed_items: completedItems,
    };
  }

  async getCategoryStats(projectId: string): Promise<CategoryStats[]> {
    // 카테고리별 비용 항목 가져오기
    const { data: items, error } = await supabaseAdmin
      .from('expense_items')
      .select('category_id, estimated_cost, actual_expenses(amount), categories(name)')
      .eq('project_id', projectId);

    if (error) {
      throw new AppError(500, 'CATEGORY_STATS_FETCH_FAILED', 'Failed to fetch category stats');
    }

    // 카테고리별 집계
    const categoryMap = new Map<string, CategoryStats>();

    items?.forEach((item: any) => {
      const categoryId = item.category_id || 'uncategorized';
      const categoryName = item.categories?.name || '미분류';

      if (!categoryMap.has(categoryId)) {
        categoryMap.set(categoryId, {
          category_id: categoryId,
          category_name: categoryName,
          estimated_total: 0,
          actual_total: 0,
          items_count: 0,
        });
      }

      const stats = categoryMap.get(categoryId)!;
      stats.estimated_total += parseFloat(item.estimated_cost || 0);
      stats.items_count++;

      const itemActual = item.actual_expenses?.reduce(
        (sum: number, expense: any) => sum + parseFloat(expense.amount || 0),
        0
      ) || 0;
      stats.actual_total += itemActual;
    });

    return Array.from(categoryMap.values());
  }

  async getTimeline(projectId: string): Promise<any[]> {
    // 날짜별 실제 지출 집계
    const { data: expenses, error } = await supabaseAdmin
      .from('actual_expenses')
      .select('expense_date, amount, expense_items!inner(project_id)')
      .eq('expense_items.project_id', projectId)
      .order('expense_date', { ascending: true });

    if (error) {
      throw new AppError(500, 'TIMELINE_FETCH_FAILED', 'Failed to fetch timeline');
    }

    // 날짜별 집계
    const timelineMap = new Map<string, number>();

    expenses?.forEach((expense: any) => {
      const date = expense.expense_date;
      const amount = parseFloat(expense.amount || 0);

      if (timelineMap.has(date)) {
        timelineMap.set(date, timelineMap.get(date)! + amount);
      } else {
        timelineMap.set(date, amount);
      }
    });

    // 누적 금액 계산
    const timeline: any[] = [];
    let cumulativeAmount = 0;

    Array.from(timelineMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .forEach(([date, amount]) => {
        cumulativeAmount += amount;
        timeline.push({
          date,
          amount,
          cumulative_amount: cumulativeAmount,
        });
      });

    return timeline;
  }
}

export const statsService = new StatsService();
