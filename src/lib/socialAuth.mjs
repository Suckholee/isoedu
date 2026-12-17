export const SOCIAL_PROVIDERS = ['kakao', 'google'];

// OAuth return destinations must remain inside this application.
export function safeAuthNext(value, origin) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u001f]/.test(value)) return '/dashboard';
  try {
    const target = new URL(value, origin);
    if (target.origin !== origin || target.pathname.startsWith('/auth/')) return '/dashboard';
    return target.pathname + target.search + target.hash;
  } catch { return '/dashboard'; }
}

export const SOCIAL_CONTEXT_COOKIE='certimento_social_context';
export const socialMemberType=value=>['enterprise','consultant'].includes(value)?value:null;
export function socialReturnPath(value,origin){
 const path=safeAuthNext(value,origin);let decoded;try{decoded=new URL(path,origin).pathname;for(let i=0;i<3;i++){const previous=decoded;decoded=decodeURIComponent(decoded);if(decoded.startsWith('//')||/[\\\u0000-\u001f]/.test(decoded))return '/dashboard';const canonical=new URL(decoded,origin);if(canonical.origin!==origin)return '/dashboard';decoded=canonical.pathname;if(previous===decoded)break;}}catch{return '/dashboard';}
 if(/^\/(?:auth|login|signup|admin)(?:\/|$)/.test(decoded))return '/dashboard';
 return path;
}
export function socialAuthOptions(provider, location, {next}={}) {
  if (!SOCIAL_PROVIDERS.includes(provider)) throw new Error('지원하지 않는 로그인 방식입니다.');
  const callback = new URL('/auth/callback', location.origin);
  const entry=['/login','/signup'].includes(location.pathname),requested=next??(entry?new URLSearchParams(location.search).get('next'):location.pathname+location.search+(location.hash||''));
  callback.searchParams.set('next', socialReturnPath(requested, location.origin));
  return { provider, options: { redirectTo: callback.href, ...(provider === 'google' ? { queryParams: { prompt: 'select_account' } } : {}) } };
}

export function parseSocialContext(value,origin){
 try{if(typeof value!=='string'||value.length>1400)return null;const data=JSON.parse(value);if(!data||typeof data!=='object'||Array.isArray(data))return null;
  return {next:socialReturnPath(data.next,origin),memberType:socialMemberType(data.memberType),link:data.link===true,...(typeof data.ownerId==='string'?{ownerId:data.ownerId}:{})};
 }catch{return null;}
}
export async function completeSocialSession(client,code,context,origin){
 if(!client||!code)return {success:false};
 try{const {data,error}=await client.auth.exchangeCodeForSession(code);const user=data?.user||data?.session?.user;if(error||!data?.session||!user)return {success:false};
  if(context?.link&&context.ownerId!==user.id){await client.auth.signOut({scope:'local'});return {success:false};}
  const memberType=socialMemberType(context?.memberType);
  if(memberType&&!context?.link&&!socialMemberType(user.user_metadata?.signup_intent)){
   const changed=await client.auth.updateUser({data:{signup_intent:memberType}});if(changed.error)return {success:false};
  }
  return {success:true,next:socialReturnPath(context?.next,origin)};
 }catch{return {success:false};}
}

export function socialAuthError(error) {
  if (/provider.*not enabled|unsupported provider/i.test(error?.message || '')) return '이 로그인 방식은 아직 연결 설정 중입니다. 이메일로 로그인해 주세요.';
  if (/manual.*link|linking.*disabled/i.test(error?.message || '')) return '계정 연결 설정이 아직 활성화되지 않았습니다. 기존 이메일 로그인을 이용해 주세요.';
  if (/identity_already_exists|already.*linked/i.test(error?.code || error?.message || '')) return '이미 다른 계정에 연결된 로그인입니다. 기존 계정으로 로그인해 주세요.';
  return '소셜 로그인을 시작하지 못했습니다. 연결 상태를 확인한 뒤 다시 시도해 주세요.';
}

export async function loadSocialProviders(config, fetcher = fetch) {
  if (!config.configured || config.mode !== 'cloud') return {};
  const response = await fetcher(`${config.url}/auth/v1/settings`, { cache:'no-store',headers: { apikey: config.key }, signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error('로그인 설정을 불러오지 못했습니다.');
  const settings = await response.json();
  return Object.fromEntries(SOCIAL_PROVIDERS.map(provider => [provider, settings.external?.[provider] === true]));
}
