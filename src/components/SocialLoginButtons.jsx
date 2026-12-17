'use client';
import { useEffect, useState } from 'react';
import { dataConfig } from '../lib/dataConfig';
import { loadSocialProviders } from '../lib/socialAuth.mjs';
import { useAuth } from '../context/AuthContext';
import styles from './SocialLoginButtons.module.css';

export default function SocialLoginButtons({ link = false,memberType,next,disabled=false }) {
  const { loginSocial, linkSocial, user } = useAuth();
  const [providers, setProviders] = useState(null);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    const refresh=()=>loadSocialProviders(dataConfig).then(result => { if (active){setProviders(result);setError('');} }).catch(() => {
      if (active) { setProviders({}); setError('소셜 로그인 설정을 확인하지 못했습니다. 이메일 로그인을 이용해 주세요.'); }
    });
    refresh();window.addEventListener('focus',refresh);
    return () => { active = false;window.removeEventListener('focus',refresh); };
  }, []);
  async function start(provider) {
    setBusy(provider); setError('');
    try {
      const result = await (link ? linkSocial(provider) : loginSocial(provider,{memberType,next}));
      if (!result.success) setError(result.error);
    } catch { setError('로그인 연결 중 오류가 발생했습니다. 다시 시도해 주세요.'); }
    finally { setBusy(null); }
  }
  async function refresh(){setError('');try{setProviders(await loadSocialProviders(dataConfig));}catch{setProviders({});setError('SNS 연결 상태를 확인하지 못했습니다. 잠시 후 다시 시도해 주세요.');}}
  return <div className={styles.social} aria-label={link?'SNS 계정 연결':'SNS 간편 로그인'}>
    {link && <p className={styles.note}>이메일로 가입한 계정에 SNS를 연결하면 기존 회사·문서를 그대로 이용합니다. 연결할 계정은 다음 화면에서 확인해 주세요.</p>}
    {['kakao', 'google'].map(provider => {
      const name = provider === 'kakao' ? '카카오' : 'Google';
      const linked = link && user?.identities?.some(identity => identity.provider === provider);
      return <button key={provider} type="button" disabled={disabled||!providers?.[provider] || Boolean(busy) || linked}
        onClick={() => start(provider)}
        className={`${styles.button} ${provider==='kakao'?styles.kakao:styles.google}`}>
        <span className={styles.icon} aria-hidden="true">{provider==='kakao'?<svg viewBox="0 0 20 20" width="20" height="20"><path fill="currentColor" d="M10 2c-5 0-9 3-9 6.8 0 2.5 1.7 4.7 4.3 5.9l-1 3.3c-.1.3.2.5.5.3l3.8-2.8 1.4.1c5 0 9-3 9-6.8S15 2 10 2Z"/></svg>:<svg viewBox="0 0 24 24" width="20" height="20"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.2 3-7.3Z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.5L15.4 17c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.4 13.9a6 6 0 0 1 0-3.8V7.5H3.1a10 10 0 0 0 0 9l3.3-2.6Z"/><path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.8-2.8A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.9 5.5l3.3 2.6C7.2 7.8 9.4 6 12 6Z"/></svg>}</span>
        <span>{busy === provider ? '연결 중…' : linked ? `${name} 연결됨` : `${name}${link ? ' 계정 연결' : '로 계속하기'}`}</span>
        {!linked && !providers?.[provider] && <small>{providers ? '연결 준비 중' : '확인 중'}</small>}
      </button>;
    })}
    {providers&&!['kakao','google'].every(p=>providers[p])&&<div className={styles.availability}><span>준비 중인 SNS는 이메일로 먼저 이용해 주세요.</span><button type="button" disabled={Boolean(busy)} onClick={refresh}>연결 상태 다시 확인</button></div>}
    {error && <p role="alert" className={styles.error}>{error}</p>}
  </div>;
}
