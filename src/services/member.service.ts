import { supabaseAdmin } from './supabase';
import { ProjectMember } from '../types';
import { AppError } from '../middleware/error-handler';

export class MemberService {
  async getMembers(projectId: string): Promise<ProjectMember[]> {
    const { data: members, error } = await supabaseAdmin
      .from('project_members')
      .select('*')
      .eq('project_id', projectId);

    if (error) {
      console.error('Supabase error fetching members:', error);
      throw new AppError(500, 'MEMBERS_FETCH_FAILED', `Failed to fetch members: ${error.message}`);
    }

    // Fetch user details separately from auth.users
    const membersWithUsers = await Promise.all(
      (members || []).map(async (member) => {
        const { data: userData } = await supabaseAdmin.auth.admin.getUserById(member.user_id);
        return {
          ...member,
          user: userData?.user ? {
            id: userData.user.id,
            email: userData.user.email,
            name: userData.user.user_metadata?.name || userData.user.email,
          } : null,
        };
      })
    );

    return membersWithUsers as ProjectMember[];
  }

  async addMember(projectId: string, userId: string, role: 'admin' | 'editor' | 'viewer'): Promise<ProjectMember> {
    // 이미 멤버인지 확인
    const { data: existing } = await supabaseAdmin
      .from('project_members')
      .select('*')
      .eq('project_id', projectId)
      .eq('user_id', userId)
      .single();

    if (existing) {
      throw new AppError(400, 'MEMBER_ALREADY_EXISTS', 'User is already a member of this project');
    }

    const { data: member, error } = await supabaseAdmin
      .from('project_members')
      .insert({
        project_id: projectId,
        user_id: userId,
        role,
      })
      .select()
      .single();

    if (error || !member) {
      throw new AppError(500, 'MEMBER_ADD_FAILED', 'Failed to add member');
    }

    return member as ProjectMember;
  }

  async updateMemberRole(projectId: string, userId: string, role: 'admin' | 'editor' | 'viewer'): Promise<ProjectMember> {
    // 최소 1명의 관리자가 남아있는지 확인
    if (role !== 'admin') {
      const { data: admins } = await supabaseAdmin
        .from('project_members')
        .select('*')
        .eq('project_id', projectId)
        .eq('role', 'admin');

      if (admins && admins.length <= 1) {
        const lastAdmin = admins[0];
        if (lastAdmin?.user_id === userId) {
          throw new AppError(400, 'LAST_ADMIN', 'Cannot remove the last admin from the project');
        }
      }
    }

    const { data: member, error } = await supabaseAdmin
      .from('project_members')
      .update({ role })
      .eq('project_id', projectId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error || !member) {
      throw new AppError(500, 'MEMBER_UPDATE_FAILED', 'Failed to update member role');
    }

    return member as ProjectMember;
  }

  async removeMember(projectId: string, userId: string): Promise<void> {
    // 최소 1명의 관리자가 남아있는지 확인
    const { data: member } = await supabaseAdmin
      .from('project_members')
      .select('role')
      .eq('project_id', projectId)
      .eq('user_id', userId)
      .single();

    if (member?.role === 'admin') {
      const { data: admins } = await supabaseAdmin
        .from('project_members')
        .select('*')
        .eq('project_id', projectId)
        .eq('role', 'admin');

      if (admins && admins.length <= 1) {
        throw new AppError(400, 'LAST_ADMIN', 'Cannot remove the last admin from the project');
      }
    }

    const { error } = await supabaseAdmin
      .from('project_members')
      .delete()
      .eq('project_id', projectId)
      .eq('user_id', userId);

    if (error) {
      throw new AppError(500, 'MEMBER_REMOVE_FAILED', 'Failed to remove member');
    }
  }

  async generateInviteToken(projectId: string, role: 'admin' | 'editor' | 'viewer'): Promise<string> {
    // 간단한 초대 토큰 생성 (실제로는 더 안전한 방법 사용)
    const token = Buffer.from(
      JSON.stringify({
        projectId,
        role,
        timestamp: Date.now(),
      })
    ).toString('base64url');

    return token;
  }

  async joinWithToken(token: string, userId: string): Promise<ProjectMember> {
    try {
      // 토큰 디코딩
      const decoded = JSON.parse(Buffer.from(token, 'base64url').toString());
      const { projectId, role, timestamp } = decoded;

      // 토큰 유효기간 확인 (7일)
      const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
      if (Date.now() - timestamp > SEVEN_DAYS) {
        throw new AppError(400, 'TOKEN_EXPIRED', 'Invite token has expired');
      }

      // 프로젝트 존재 확인
      const { data: project } = await supabaseAdmin
        .from('projects')
        .select('id')
        .eq('id', projectId)
        .single();

      if (!project) {
        throw new AppError(404, 'PROJECT_NOT_FOUND', 'Project not found');
      }

      // 멤버 추가
      return await this.addMember(projectId, userId, role);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      throw new AppError(400, 'INVALID_TOKEN', 'Invalid invite token');
    }
  }
}

export const memberService = new MemberService();
