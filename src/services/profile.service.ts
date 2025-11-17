import { supabaseAdmin } from './supabase';
import { UserProfile, CreateProfileRequest, UpdateProfileRequest } from '../types';
import { AppError } from '../middleware/error-handler';

export class ProfileService {
  async getProfile(userId: string): Promise<UserProfile | null> {
    const { data: profile, error } = await supabaseAdmin
      .from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) {
      // 프로필이 존재하지 않는 경우 null 반환
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new AppError(500, 'PROFILE_FETCH_FAILED', 'Failed to fetch profile');
    }

    return profile as UserProfile;
  }

  async createProfile(userId: string, data: CreateProfileRequest): Promise<UserProfile> {
    const { nickname, birth_date, gender, interests } = data;

    // 기존 프로필이 있는지 확인
    const existingProfile = await this.getProfile(userId);
    if (existingProfile) {
      throw new AppError(409, 'PROFILE_ALREADY_EXISTS', 'Profile already exists');
    }

    // 프로필 완성 여부 체크
    const is_complete = !!(
      nickname &&
      birth_date &&
      gender &&
      interests &&
      interests.length > 0
    );

    const { data: profile, error } = await supabaseAdmin
      .from('user_profiles')
      .insert({
        user_id: userId,
        nickname,
        birth_date,
        gender,
        interests: interests || [],
        is_complete,
      })
      .select()
      .single();

    if (error || !profile) {
      throw new AppError(500, 'PROFILE_CREATE_FAILED', 'Failed to create profile');
    }

    return profile as UserProfile;
  }

  async updateProfile(userId: string, data: UpdateProfileRequest): Promise<UserProfile> {
    // 기존 프로필 가져오기
    const existingProfile = await this.getProfile(userId);
    if (!existingProfile) {
      throw new AppError(404, 'PROFILE_NOT_FOUND', 'Profile not found');
    }

    // 업데이트할 데이터 준비
    const updateData: any = {
      ...data,
      updated_at: new Date().toISOString(),
    };

    // 프로필 완성 여부 재계산
    const updatedFields = {
      nickname: data.nickname || existingProfile.nickname,
      birth_date: data.birth_date !== undefined ? data.birth_date : existingProfile.birth_date,
      gender: data.gender !== undefined ? data.gender : existingProfile.gender,
      interests: data.interests !== undefined ? data.interests : existingProfile.interests,
    };

    updateData.is_complete = !!(
      updatedFields.nickname &&
      updatedFields.birth_date &&
      updatedFields.gender &&
      updatedFields.interests &&
      updatedFields.interests.length > 0
    );

    const { data: profile, error } = await supabaseAdmin
      .from('user_profiles')
      .update(updateData)
      .eq('user_id', userId)
      .select()
      .single();

    if (error || !profile) {
      throw new AppError(500, 'PROFILE_UPDATE_FAILED', 'Failed to update profile');
    }

    return profile as UserProfile;
  }

  async checkProfileComplete(userId: string): Promise<{ is_complete: boolean }> {
    const profile = await this.getProfile(userId);

    if (!profile) {
      return { is_complete: false };
    }

    return { is_complete: profile.is_complete };
  }
}

export const profileService = new ProfileService();
