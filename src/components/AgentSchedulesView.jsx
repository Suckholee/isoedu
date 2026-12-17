'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {useSearchParams} from 'next/navigation';
export default function AgentSchedulesView(){
 const params=useSearchParams(),company=params.get('company');const href='/government-programs'+(company?'?company='+encodeURIComponent(company):'');
 const [data,setData]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(false);
 async function load(){setLoading(true);setError('');try{const r=await fetch('/api/government-programs',{cache:'no-store'}),d=await r.json();if(!r.ok)throw Error(d.error||'수집 자료를 불러오지 못했습니다.');setData(d);}catch(e){setError(e.message);}finally{setLoading(false);}}
 useEffect(()=>{load();},[]);
 const programs=data?.programs||[];
 return <div className="space-y-5"><header className="platform-page-heading"><div><h1>에이전트 수집 결과</h1><p>현재 서비스에 저장된 실제 공고와 분석 범위를 확인합니다.</p></div><button type="button" className="text-sm text-blue-700 underline" disabled={loading} onClick={load}>{loading?'확인 중…':'저장 결과 새로고침'}</button></header>{error&&<p role="alert" className="text-red-700">{error}</p>}<section className="platform-card space-y-3"><h2 className="font-bold">정부지원사업 수집·분석</h2><p className="text-sm">{data?`수집 ${programs.length}건 · 첨부 분석 완료 ${programs.filter(p=>p.analysis?.reviewStatus==='complete').length}건 · 나머지 상세 검토 필요`:'저장된 수집 결과를 확인하고 있습니다.'}</p><p className="text-sm text-slate-600">자료 확인 시각: {data?.lastChecked?new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'medium',timeStyle:'short'}).format(new Date(data.lastChecked)):'미확인'}</p>{data?.coverage&&<p className="text-sm text-slate-600">{data.coverage}</p>}<Link href={href} className="text-blue-700 underline">공고·분석 결과 확인 →</Link></section><section className="platform-card space-y-2"><h2 className="font-bold">예약 실행 안내</h2><p className="text-sm text-slate-600">정부지원사업 수집은 외부 작업 환경에서 실행합니다. 이 화면의 새로고침은 저장된 결과를 다시 읽습니다. 외부 예약의 활성 여부·다음 실행 시각·현재 실행 상태는 이 서비스에 연결되어 있지 않습니다.</p></section></div>;
}
