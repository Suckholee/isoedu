'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useRouter,useSearchParams} from 'next/navigation';
import {useAuth} from '../context/AuthContext';
import {emailAuthDestination} from '../lib/emailAuth.mjs';
import EmailAuthForm from './EmailAuthForm';
import styles from './EmailAuthEntry.module.css';
export default function EmailAuthEntry({initialMode='login',adminOnly=false}){
 const {user,profile,isLoading,authError,reloadProfile}=useAuth(),router=useRouter(),params=useSearchParams(),[completed,setCompleted]=useState(false),[allowed,setAllowed]=useState(false);
 const destination=emailAuthDestination(params.get('next'),{adminOnly});
 useEffect(()=>{if(!user||!profile||profile.id!==user.id||isLoading)return;if(!adminOnly){router.replace(destination);return;}let active=true;fetch('/api/auth/access?audience=admin',{cache:'no-store'}).then(async r=>{const d=await r.json();if(active&&r.ok&&d.admin){setAllowed(true);router.replace(destination);}}).catch(()=>{});return()=>{active=false;};},[user?.id,profile?.id,isLoading,adminOnly,destination,router]);
 function modeChange(mode){const search=new URLSearchParams();if(params.has('next'))search.set('next',params.get('next'));router.replace((mode==='signup'?'/signup':'/login')+(search.size?'?'+search:''));}
 return <main className={styles.page}><header><Link href="/" className={styles.brand}>써티멘토</Link><Link href="/">홈으로 돌아가기 ↗</Link></header><div className={styles.layout}><section className={styles.intro}><p>{adminOnly?'PLATFORM OPERATIONS':'YOUR NEXT STEP'}</p><h1>{adminOnly?'써티멘토 운영을 위한\n관리자 공간.':'인증과 서류 준비,\n내 회사에서 시작하세요.'}</h1><span>{adminOnly?'회원·콘텐츠·회사 운영을 관리합니다. 등록된 운영 관리자만 이용할 수 있습니다.':'기업회원은 우리 회사의 준비를, 컨설턴트는 거래처별 업무를 이어갑니다.'}</span><ul>{(adminOnly?['관리자 전용 로그인','회원·회사 운영 관리','콘텐츠와 운영 기록 확인']:['이메일로 간단하게 가입','회사별 AI 멘토와 준비 목록','인증 자료·지원사업·서류 연결']).map(t=><li key={t}><i/> {t}</li>)}</ul></section><section className={styles.formArea} aria-label={adminOnly?'관리자 계정 접속':'회원 계정 접속'}><EmailAuthForm socialNext={destination} initialMode={initialMode} adminOnly={adminOnly} onModeChange={adminOnly?undefined:modeChange} onComplete={result=>{if(!result.needsConfirmation)setCompleted(true);}}/>{completed&&isLoading&&<p role="status">회사 정보를 확인하고 있습니다…</p>}{completed&&authError&&<div role="alert"><p>{authError}</p><button type="button" onClick={reloadProfile}>회사 정보 다시 불러오기</button></div>}{adminOnly&&user&&profile&&!allowed&&<p className={styles.switchHint}>관리자 계정으로 로그인하거나 <Link href="/dashboard">일반 회원 업무로 이동</Link>할 수 있습니다.</p>}</section></div><footer>회사 자료는 기존 회사 권한에 따라 연결됩니다.</footer></main>;
}
