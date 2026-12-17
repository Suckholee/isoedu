'use client';
import {useEffect,useId,useState} from 'react';
import Link from 'next/link';
import {ArrowRight,Eye,EyeOff,ShieldCheck} from 'lucide-react';
import {useAuth} from '../context/AuthContext';
import {readLoginFields} from '../lib/authForm.mjs';
import {MEMBER_TYPES} from '../lib/emailAuth.mjs';
import styles from './EmailAuthForm.module.css';
import SocialLoginButtons from './SocialLoginButtons';

export default function EmailAuthForm({initialMode='login',initialCompanyName='',adminOnly=false,socialNext,onComplete,onModeChange}){
 const {login,signup,isDemoMode,switchDemoRole}=useAuth(),id=useId();
 const [interactive,setInteractive]=useState(false);useEffect(()=>setInteractive(true),[]);
 const [mode,setMode]=useState(adminOnly?'login':initialMode),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[name,setName]=useState(''),[company,setCompany]=useState(initialCompanyName),[memberType,setMemberType]=useState('enterprise'),[visible,setVisible]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[success,setSuccess]=useState('');
 useEffect(()=>{setMode(adminOnly?'login':initialMode);setError('');setSuccess('');},[initialMode,adminOnly]);
 useEffect(()=>{if(initialCompanyName)setCompany(value=>value||initialCompanyName);},[initialCompanyName]);
 const disabled=busy||!interactive;
 function changeMode(next){if(disabled)return;setMode(next);setError('');setSuccess('');setPassword('');onModeChange?.(next);}
 async function submit(event){
  event.preventDefault();if(disabled)return;setError('');setSuccess('');const data=new FormData(event.currentTarget),fields=readLoginFields(data,{email,password});
  if(!fields.email||!fields.password){setError('이메일과 비밀번호를 입력해 주세요.');return;}setBusy(true);
  try{const result=mode==='signup'?await signup({email:String(data.get('email')||''),password:fields.password,fullName:String(data.get('fullName')||''),companyName:String(data.get('companyName')||''),memberType}):await login(fields.email,fields.password,{adminOnly});
   if(!result.success){setError(result.error);return;}setPassword('');setSuccess(result.needsConfirmation?'가입한 이메일의 인증 링크를 확인한 뒤 로그인해 주세요.':mode==='signup'?'회원가입이 완료되었습니다. 내 업무 공간을 열고 있습니다.':'로그인되었습니다.');onComplete?.({...result,mode,memberType});
  }catch(e){setError(e.message||'요청을 완료하지 못했습니다. 다시 시도해 주세요.');}finally{setBusy(false);}
 }
 return <div className={styles.panel}>
  <div className={styles.title}><span className={styles.mark}><ShieldCheck size={23}/></span><div><h2>{adminOnly?'관리자 로그인':mode==='signup'?'회원가입':'회원 로그인'}</h2><p>{adminOnly?'등록된 관리자 계정으로 운영 화면에 접속합니다.':'이메일 또는 SNS 계정으로 써티멘토를 이용하세요.'}</p></div></div>
  {!adminOnly&&<div className={styles.tabs} role="tablist" aria-label="계정 이용"><button type="button" role="tab" aria-selected={mode==='login'} disabled={disabled} onClick={()=>changeMode('login')}>로그인</button><button type="button" role="tab" aria-selected={mode==='signup'} disabled={disabled} onClick={()=>changeMode('signup')}>회원가입</button></div>}
  <form method="post" onSubmit={submit} className={styles.form}>
   {!adminOnly&&mode==='login'&&!isDemoMode&&<><SocialLoginButtons next={socialNext} disabled={disabled}/><div className={styles.separator}>또는 이메일로 로그인</div></>}
   {mode==='signup'&&<>
    <fieldset className={styles.types} disabled={disabled}><legend>이용 유형</legend>{Object.entries(MEMBER_TYPES).map(([value,label])=><label key={value}><input type="radio" name="memberType" value={value} checked={memberType===value} onChange={()=>setMemberType(value)}/><span><strong>{label}</strong><small>{value==='enterprise'?'우리 회사의 인증·서류 준비':'거래처별 업무와 서류 관리'}</small></span></label>)}</fieldset>
    {!isDemoMode&&<><SocialLoginButtons memberType={memberType} next={socialNext} disabled={disabled}/><div className={styles.separator}>또는 이메일로 회원가입</div></>}
    <label htmlFor={id+'-name'}>이름<input id={id+'-name'} name="fullName" value={name} onChange={e=>setName(e.target.value)} autoComplete="name" maxLength={100} required disabled={disabled}/></label>
    <label htmlFor={id+'-company'}>{memberType==='consultant'?'회사·활동명':'회사명'} <small>선택</small><input id={id+'-company'} name="companyName" value={company} onChange={e=>setCompany(e.target.value)} autoComplete="organization" maxLength={100} disabled={disabled}/></label>
    <p className={styles.hint}>{memberType==='consultant'?'가입 후 거래처를 등록해 업무를 시작할 수 있습니다.':'가입하면 새 회사 공간에서 바로 시작할 수 있습니다.'} 같은 이름의 기존 회사 자료에 자동 연결되지 않습니다.</p>
   </>}
   <label htmlFor={id+'-email'}>{mode==='signup'?'이메일':'이메일 또는 기존 아이디'}<input id={id+'-email'} name="email" type={mode==='signup'?'email':'text'} inputMode="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete={mode==='signup'?'email':'username'} autoCapitalize="none" spellCheck={false} required disabled={disabled}/></label>
   <label htmlFor={id+'-password'}>비밀번호<div className={styles.password}><input id={id+'-password'} name="password" type={visible?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} autoComplete={mode==='signup'?'new-password':'current-password'} minLength={mode==='signup'?8:undefined} required disabled={disabled}/><button type="button" disabled={disabled} onClick={()=>setVisible(v=>!v)} aria-label={visible?'비밀번호 숨기기':'비밀번호 보기'} aria-pressed={visible}>{visible?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></label>
   {mode==='signup'&&<p className={styles.hint}>비밀번호는 8자 이상 입력해 주세요.</p>}
   {error&&<p role="alert" className={styles.error}>{error}</p>}{success&&<p role="status" className={styles.success}>{success}</p>}
   <button className={styles.submit} type="submit" disabled={disabled}>{busy?'확인 중…':adminOnly?'관리자 로그인':mode==='signup'?'가입하고 시작하기':'로그인'}<ArrowRight size={17}/></button>
  </form>
  <div className={styles.footer}>{adminOnly?<><p>관리자 계정은 일반 회원가입으로 만들 수 없습니다.</p><Link href="/login">기업회원·컨설턴트 로그인</Link></>:<Link href="/admin/login">관리자 전용 로그인</Link>}</div>
  {isDemoMode&&<div className={styles.demo}><small>시연 화면</small>{(adminOnly?['ADMIN']:['MEMBER','AUDITOR']).map(role=><button key={role} type="button" onClick={()=>{switchDemoRole(role);onComplete?.({success:true,mode:'login'});}}>{role==='ADMIN'?'관리자':role==='MEMBER'?'기업회원':'심사원'} 체험</button>)}</div>}
 </div>;
}
