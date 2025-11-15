import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function signUp(email: string, password: string) {
  console.log('🔐 회원가입 시도...');
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    console.error('❌ 회원가입 실패:', error.message);
    return;
  }

  console.log('✅ 회원가입 성공!');
  console.log('📧 이메일:', data.user?.email);
  console.log('🆔 User ID:', data.user?.id);

  if (data.session) {
    console.log('\n🎫 Access Token:');
    console.log(data.session.access_token);
  } else {
    console.log('\n⚠️  이메일 인증이 필요할 수 있습니다.');
  }
}

async function signIn(email: string, password: string) {
  console.log('🔐 로그인 시도...');
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    console.error('❌ 로그인 실패:', error.message);
    return;
  }

  console.log('✅ 로그인 성공!');
  console.log('📧 이메일:', data.user?.email);
  console.log('🆔 User ID:', data.user?.id);
  console.log('\n🎫 Access Token:');
  console.log(data.session?.access_token);
  console.log('\n사용 방법:');
  console.log('Authorization: Bearer ' + data.session?.access_token);
}

// 명령행 인자 처리
const args = process.argv.slice(2);
const command = args[0];
const email = args[1] || 'test@example.com';
const password = args[2] || 'test123456';

if (!command) {
  console.log('사용법:');
  console.log('  npm run get-token signup [email] [password]  # 회원가입');
  console.log('  npm run get-token signin [email] [password]  # 로그인');
  console.log('\n예시:');
  console.log('  npm run get-token signup test@example.com mypassword123');
  console.log('  npm run get-token signin test@example.com mypassword123');
  process.exit(0);
}

if (command === 'signup') {
  signUp(email, password).then(() => process.exit(0));
} else if (command === 'signin') {
  signIn(email, password).then(() => process.exit(0));
} else {
  console.error('알 수 없는 명령:', command);
  process.exit(1);
}
