'use client';
import Link from 'next/link';
import {useSearchParams} from 'next/navigation';
import {isCloudMode} from '../lib/dataConfig';
import ReferenceLibrary from './ReferenceLibrary';
export default function ReferenceEntry(props){
 const params=useSearchParams(),company=params.get('company'),href=path=>path+(company?'?company='+encodeURIComponent(company):'');
 if(!isCloudMode)return <ReferenceLibrary {...props}/>;
 return <div className="space-y-5"><header className="platform-page-heading"><div><h1>참고 자료와 회사 원본</h1><p>인증 준비 안내는 공통 자료실에서, 사업계획서와 원본은 권한이 있는 회사 공간에서 확인합니다.</p></div></header><section className="platform-card space-y-4"><h2>준비할 자료 선택</h2><p className="text-sm text-slate-600">공식 안내·매뉴얼을 읽거나 우리 회사 자료를 분석해 작성에 활용하세요.</p><div className="flex flex-wrap gap-3"><Link className="px-4 py-2 border rounded-lg text-blue-700" href="/certification-library">인증 자료실 열기 →</Link><Link className="px-4 py-2 border rounded-lg text-blue-700" href={href('/business-plan-analysis')}>우리 회사 사업계획서 분석 →</Link><Link className="px-4 py-2 border rounded-lg text-blue-700" href={href('/documents')}>회사 문서함 열기 →</Link></div></section></div>;
}
