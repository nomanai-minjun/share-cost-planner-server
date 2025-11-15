import { supabaseAdmin } from './supabase';
import { Category, CreateCategoryRequest } from '../types';
import { AppError } from '../middleware/error-handler';

export class CategoryService {
  async getCategories(projectId: string): Promise<Category[]> {
    const { data: categories, error } = await supabaseAdmin
      .from('categories')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: true });

    if (error) {
      throw new AppError(500, 'CATEGORIES_FETCH_FAILED', 'Failed to fetch categories');
    }

    return categories as Category[];
  }

  async getCategory(categoryId: string): Promise<Category> {
    const { data: category, error } = await supabaseAdmin
      .from('categories')
      .select('*')
      .eq('id', categoryId)
      .single();

    if (error || !category) {
      throw new AppError(404, 'CATEGORY_NOT_FOUND', 'Category not found');
    }

    return category as Category;
  }

  async createCategory(
    projectId: string,
    userId: string,
    data: CreateCategoryRequest
  ): Promise<Category> {
    // 무료 카테고리 할당량 확인 (기본 3개)
    const { data: categories } = await supabaseAdmin
      .from('categories')
      .select('*')
      .eq('project_id', projectId);

    const customCategoriesCount = categories?.filter(c => !c.is_default).length || 0;
    const FREE_LIMIT = 3;

    if (customCategoriesCount >= FREE_LIMIT) {
      // 광고 시청 기록 확인 (더미)
      const { data: adViews } = await supabaseAdmin
        .from('ad_views')
        .select('*')
        .eq('project_id', projectId)
        .eq('user_id', userId)
        .eq('ad_type', 'category_add');

      const availableSlots = adViews?.length || 0;

      if (availableSlots <= 0) {
        throw new AppError(
          403,
          'CATEGORY_LIMIT_REACHED',
          'Free category limit reached. Watch an ad to add more categories.'
        );
      }

      // 광고 시청 기록 사용
      if (adViews && adViews.length > 0) {
        await supabaseAdmin
          .from('ad_views')
          .delete()
          .eq('id', adViews[0].id);
      }
    }

    // 카테고리 생성
    const { data: category, error } = await supabaseAdmin
      .from('categories')
      .insert({
        project_id: projectId,
        name: data.name,
        icon: data.icon,
        color: data.color,
        is_default: false,
      })
      .select()
      .single();

    if (error || !category) {
      throw new AppError(500, 'CATEGORY_CREATE_FAILED', 'Failed to create category');
    }

    return category as Category;
  }

  async updateCategory(categoryId: string, data: CreateCategoryRequest): Promise<Category> {
    const { data: category, error } = await supabaseAdmin
      .from('categories')
      .update({
        name: data.name,
        icon: data.icon,
        color: data.color,
      })
      .eq('id', categoryId)
      .select()
      .single();

    if (error || !category) {
      throw new AppError(500, 'CATEGORY_UPDATE_FAILED', 'Failed to update category');
    }

    return category as Category;
  }

  async deleteCategory(categoryId: string): Promise<void> {
    // 카테고리에 연결된 비용 항목 확인
    const { data: expenseItems } = await supabaseAdmin
      .from('expense_items')
      .select('id')
      .eq('category_id', categoryId)
      .limit(1);

    if (expenseItems && expenseItems.length > 0) {
      throw new AppError(
        400,
        'CATEGORY_HAS_ITEMS',
        'Cannot delete category with expense items. Please delete or reassign items first.'
      );
    }

    const { error } = await supabaseAdmin
      .from('categories')
      .delete()
      .eq('id', categoryId);

    if (error) {
      throw new AppError(500, 'CATEGORY_DELETE_FAILED', 'Failed to delete category');
    }
  }

  async recordAdView(projectId: string, userId: string, adType: string): Promise<void> {
    const { error } = await supabaseAdmin
      .from('ad_views')
      .insert({
        project_id: projectId,
        user_id: userId,
        ad_type: adType,
      });

    if (error) {
      throw new AppError(500, 'AD_VIEW_RECORD_FAILED', 'Failed to record ad view');
    }
  }
}

export const categoryService = new CategoryService();
