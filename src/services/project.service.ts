import { supabaseAdmin } from './supabase';
import { Project, CreateProjectRequest, UpdateProjectRequest, Category } from '../types';
import { AppError } from '../middleware/error-handler';

// 템플릿별 기본 카테고리
const DEFAULT_CATEGORIES: Record<string, { name: string; icon?: string; color?: string }[]> = {
  wedding: [
    { name: '예식장', icon: '🏛️', color: '#FF6B9D' },
    { name: '스드메', icon: '💄', color: '#FFA07A' },
    { name: '한복', icon: '👘', color: '#FFD700' },
    { name: '예물/예단', icon: '💍', color: '#87CEEB' },
    { name: '신혼여행', icon: '✈️', color: '#98D8C8' },
    { name: '청첩장', icon: '💌', color: '#DDA0DD' },
    { name: '답례품', icon: '🎁', color: '#F4A460' },
  ],
  travel: [
    { name: '항공권', icon: '✈️', color: '#4A90E2' },
    { name: '숙박', icon: '🏨', color: '#F5A623' },
    { name: '식비', icon: '🍽️', color: '#7ED321' },
    { name: '교통비', icon: '🚗', color: '#9013FE' },
    { name: '관광지', icon: '🎭', color: '#50E3C2' },
    { name: '쇼핑', icon: '🛍️', color: '#D0021B' },
    { name: '보험', icon: '🛡️', color: '#8B572A' },
  ],
  other: [],
};

export class ProjectService {
  async createProject(userId: string, data: CreateProjectRequest): Promise<Project> {
    const { name, template, currency = 'KRW', budget } = data;

    // 프로젝트 생성
    const { data: project, error: projectError } = await supabaseAdmin
      .from('projects')
      .insert({
        name,
        template,
        currency,
        budget,
        created_by: userId,
      })
      .select()
      .single();

    if (projectError || !project) {
      throw new AppError(500, 'PROJECT_CREATE_FAILED', 'Failed to create project');
    }

    // 생성자를 관리자로 추가
    const { error: memberError } = await supabaseAdmin
      .from('project_members')
      .insert({
        project_id: project.id,
        user_id: userId,
        role: 'admin',
      });

    if (memberError) {
      // 롤백을 위해 프로젝트 삭제
      await supabaseAdmin.from('projects').delete().eq('id', project.id);
      throw new AppError(500, 'MEMBER_ADD_FAILED', 'Failed to add project member');
    }

    // 템플릿별 기본 카테고리 생성
    const defaultCategories = DEFAULT_CATEGORIES[template] || [];
    if (defaultCategories.length > 0) {
      const categories = defaultCategories.map((cat) => ({
        project_id: project.id,
        name: cat.name,
        icon: cat.icon,
        color: cat.color,
        is_default: true,
      }));

      await supabaseAdmin.from('categories').insert(categories);
    }

    return project as Project;
  }

  async getProjects(userId: string): Promise<Project[]> {
    // 사용자가 멤버로 참여한 프로젝트 조회
    const { data: memberProjects, error } = await supabaseAdmin
      .from('project_members')
      .select('project_id, projects(*)')
      .eq('user_id', userId);

    if (error) {
      throw new AppError(500, 'PROJECTS_FETCH_FAILED', 'Failed to fetch projects');
    }

    return (memberProjects || []).map((mp: any) => mp.projects) as Project[];
  }

  async getProject(projectId: string): Promise<Project> {
    const { data: project, error } = await supabaseAdmin
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .single();

    if (error || !project) {
      throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found');
    }

    return project as Project;
  }

  async updateProject(projectId: string, data: UpdateProjectRequest): Promise<Project> {
    const { data: project, error } = await supabaseAdmin
      .from('projects')
      .update({
        ...data,
        updated_at: new Date().toISOString(),
      })
      .eq('id', projectId)
      .select()
      .single();

    if (error || !project) {
      throw new AppError(500, 'PROJECT_UPDATE_FAILED', 'Failed to update project');
    }

    return project as Project;
  }

  async deleteProject(projectId: string): Promise<void> {
    const { error } = await supabaseAdmin
      .from('projects')
      .delete()
      .eq('id', projectId);

    if (error) {
      throw new AppError(500, 'PROJECT_DELETE_FAILED', 'Failed to delete project');
    }
  }
}

export const projectService = new ProjectService();
