import { supabaseAdmin } from './supabase';
import { UserProfile, CreateProfileRequest, UpdateProfileRequest } from '../types';
import { AppError } from '../middleware/error-handler';
import { randomBytes } from 'crypto';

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

  async uploadAvatar(
    userId: string,
    file: any
  ): Promise<{ avatar_url: string }> {
    try {
      // 기존 프로필 확인
      const profile = await this.getProfile(userId);
      if (!profile) {
        throw new AppError(404, 'PROFILE_NOT_FOUND', 'Profile not found. Please create a profile first.');
      }

      // 파일 확장자 추출
      const fileExt = file.originalname.split('.').pop();
      // 고유한 파일명 생성 (timestamp + random)
      const timestamp = Date.now();
      const randomString = randomBytes(8).toString('hex');
      const fileName = `${timestamp}-${randomString}.${fileExt}`;
      const filePath = `${userId}/${fileName}`;

      // 기존 아바타가 있으면 삭제
      if (profile.avatar_url) {
        try {
          const oldFilePath = profile.avatar_url.split('/avatars/')[1];
          if (oldFilePath) {
            await supabaseAdmin.storage.from('avatars').remove([oldFilePath]);
          }
        } catch (error) {
          console.error('Failed to delete old avatar:', error);
          // 기존 파일 삭제 실패해도 계속 진행
        }
      }

      // Supabase Storage에 파일 업로드
      const { error: uploadError } = await supabaseAdmin.storage
        .from('avatars')
        .upload(filePath, file.buffer, {
          contentType: file.mimetype,
          upsert: false,
        });

      if (uploadError) {
        console.error('Supabase upload error:', uploadError);
        throw new AppError(500, 'UPLOAD_FAILED', 'Failed to upload avatar image');
      }

      // Public URL 생성
      const { data: urlData } = supabaseAdmin.storage
        .from('avatars')
        .getPublicUrl(filePath);

      if (!urlData || !urlData.publicUrl) {
        throw new AppError(500, 'URL_GENERATION_FAILED', 'Failed to generate public URL');
      }

      const avatarUrl = urlData.publicUrl;

      // 프로필 업데이트
      const { error: updateError } = await supabaseAdmin
        .from('user_profiles')
        .update({ avatar_url: avatarUrl, updated_at: new Date().toISOString() })
        .eq('user_id', userId);

      if (updateError) {
        // 업로드한 파일 삭제
        await supabaseAdmin.storage.from('avatars').remove([filePath]);
        throw new AppError(500, 'PROFILE_UPDATE_FAILED', 'Failed to update profile with avatar URL');
      }

      return { avatar_url: avatarUrl };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      console.error('Unexpected error in uploadAvatar:', error);
      throw new AppError(500, 'AVATAR_UPLOAD_ERROR', 'An unexpected error occurred during avatar upload');
    }
  }
}

export const profileService = new ProfileService();
