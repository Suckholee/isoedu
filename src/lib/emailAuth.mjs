import {safeAuthNext} from './socialAuth.mjs';
import {loginErrorMessage,normalizeLoginIdentifier} from './authForm.mjs';

export const MEMBER_TYPES={enterprise:'기업회원',consultant:'컨설턴트'};
export function signupFields(input){
 const email=String(input.email||'').trim().toLowerCase(),fullName=String(input.fullName||'').trim(),companyName=String(input.companyName||'').trim(),memberType=input.memberType||'enterprise',password=input.password;
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254)throw Error('이메일 주소를 확인해 주세요.');
 if(!fullName||fullName.length>100)throw Error('이름을 100자 이내로 입력해 주세요.');
 if(companyName.length>100)throw Error('회사명을 100자 이내로 입력해 주세요.');
 if(!Object.hasOwn(MEMBER_TYPES,memberType))throw Error('기업회원 또는 컨설턴트를 선택해 주세요.');
 if(typeof password!=='string'||password.length<8||password.length>256)throw Error('비밀번호를 8자 이상으로 입력해 주세요.');
 // The intention chooses a workspace presentation. It never supplies a database role or company membership.
 return {email,password,options:{data:{full_name:fullName,company_name:companyName,signup_intent:memberType}}};
}
export function signupErrorMessage(error){
 if(error?.code==='user_already_exists'||/already registered/i.test(error?.message||''))return '이미 가입된 이메일입니다. 로그인으로 이어서 이용해 주세요.';
 if(error?.code==='weak_password')return '더 안전한 비밀번호를 입력해 주세요. 영문·숫자·특수문자를 함께 사용해 주세요.';
 if(error?.status===429)return '가입 요청이 많습니다. 잠시 후 다시 시도해 주세요.';
 if(/email.*invalid|invalid.*email/i.test(error?.message||''))return '사용할 수 있는 이메일 주소를 입력해 주세요.';
 return '회원가입을 완료하지 못했습니다. 입력과 연결 상태를 확인한 뒤 다시 시도해 주세요.';
}
export async function signupWithEmail(client,input){
 const fields=signupFields(input);if(!client)return {success:false,error:'로그인 서버 연결을 확인해 주세요.'};
 try{const {data,error}=await client.auth.signUp(fields);if(error)return {success:false,error:signupErrorMessage(error)};return {success:true,needsConfirmation:!data?.session};}catch{return {success:false,error:'가입 서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.'};}
}
export async function loginWithEmail(client,email,password){
 if(!client)return {success:false,error:'로그인 서버 연결을 확인해 주세요.'};
 try{const {data,error}=await client.auth.signInWithPassword({email:normalizeLoginIdentifier(email),password});if(error)return {success:false,error:loginErrorMessage(error)};return data?.session&&data?.user?{success:true,user:data.user}:{success:false,error:'로그인 세션을 받지 못했습니다. 다시 시도해 주세요.'};}catch(error){return {success:false,error:loginErrorMessage(error)};}
}
export function isEnterprisePresentation(context,user){return context?.mode==='enterprise'&&user?.user_metadata?.signup_intent!=='consultant';}
export function emailAuthDestination(value,{adminOnly=false}={}){
 const fallback=adminOnly?'/admin':'/dashboard',next=safeAuthNext(value,'https://auth.invalid');
 let pathname;try{pathname=decodeURIComponent(new URL(next,'https://auth.invalid').pathname);}catch{return fallback;}
 if(pathname.startsWith('//')||/[\\\u0000-\u001f]/.test(pathname)||/^\/(?:login|signup|auth)(?:\/|$)/.test(pathname)||/^\/admin\/login(?:\/|$)/.test(pathname))return fallback;
 const adminPath=pathname==='/admin'||pathname.startsWith('/admin/');
 if(adminOnly)return adminPath?next:fallback;
 return adminPath?fallback:next;
}
export class AuthAccessError extends Error{constructor(message,status){super(message);this.status=status;}}
export async function readAuthAccess(client){
 if(!client)throw new AuthAccessError('로그인 서버 연결을 확인해 주세요.',503);
 const auth=await client.auth.getUser();if(auth.error||!auth.data?.user)throw new AuthAccessError('로그인이 필요합니다.',401);
 const r=await client.from('profiles').select('role,is_active').eq('id',auth.data.user.id).single();
 if(r.error)throw new AuthAccessError('계정 권한을 확인하지 못했습니다. 다시 시도해 주세요.',503);
 if(!r.data?.is_active)throw new AuthAccessError('이용할 수 없는 계정입니다. 관리자에게 문의해 주세요.',403);
 return {authenticated:true,active:true,role:r.data.role,admin:r.data.role==='ADMIN'};
}
