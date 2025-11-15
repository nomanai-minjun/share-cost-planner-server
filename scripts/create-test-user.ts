import { supabaseAdmin } from '../src/services/supabase';
import * as dotenv from 'dotenv';

dotenv.config();

async function createTestUser() {
  const email = `testuser${Date.now()}@test.com`;
  const password = 'testpassword123';

  console.log('🔐 테스트 사용자 생성 중...');
  console.log('📧 이메일:', email);

  // Admin API로 사용자 생성 (이메일 인증 불필요)
  const { data: user, error: createError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true, // 이메일 인증 자동 처리
  });

  if (createError) {
    console.error('❌ 사용자 생성 실패:', createError.message);
    return;
  }

  console.log('✅ 사용자 생성 성공!');
  console.log('🆔 User ID:', user.user.id);

  // 로그인해서 토큰 받기
  console.log('\n🔐 로그인 시도...');
  const { data: session, error: signInError } = await supabaseAdmin.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError) {
    console.error('❌ 로그인 실패:', signInError.message);
    return;
  }

  console.log('✅ 로그인 성공!');
  console.log('\n🎫 Access Token:');
  console.log(session.session?.access_token);
  console.log('\n📝 사용 방법:');
  console.log('Authorization: Bearer ' + session.session?.access_token);
  console.log('\n📋 테스트용 계정 정보:');
  console.log('Email:', email);
  console.log('Password:', password);
  console.log('User ID:', user.user.id);
}

createTestUser()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('에러:', err);
    process.exit(1);
  });
