import {safePublicUrl} from '../lib/publicPrograms.mjs';
const list=value=>Array.isArray(value)?value:[];
const text=value=>typeof value==='string'?value:typeof value?.summary==='string'?value.summary:'';
export default function GovernmentNoticeAnalysis({analysis}){
 if(!analysis)return null;
 const docs=list(analysis.requiredDocuments),sections=list(analysis.businessPlan?.sections),pdf=safePublicUrl(analysis.pdfUrl);
 return <section className="my-5 border-t pt-4 text-sm space-y-4" aria-label="모집공고 첨부 분석"><h3 className="font-bold">모집공고 첨부 분석 · {analysis.reviewStatus==='complete'?'첨부 분석 완료':'일부 미확인'}</h3><p className="text-xs text-slate-500">분석일 {text(analysis.analyzedAt).slice(0,10)||'미확인'} · {text(analysis.reviewScope)||'분석 범위는 원문과 대조해 주세요.'}</p>
 {[["신청 대상",analysis.eligibility],["지원금·자부담",analysis.support],["평가 기준",analysis.evaluation]].map(([label,value])=><p key={label}><strong>{label}</strong><br/>{text(value)||'원문 확인 필요'}{text(value?.reference)&&<small className="block text-slate-500">{text(value.reference)}</small>}</p>)}
 <p><strong>마감</strong><br/>{text(analysis.period?.end)||'날짜 미확인'} {text(analysis.period?.deadlineTime)} {text(analysis.period?.timezone)}</p>
 <details><summary className="cursor-pointer font-semibold">필수·조건부 제출서류 {docs.length}개 항목</summary>{docs.length?<ul className="list-disc pl-5 mt-3 space-y-3">{docs.map((d,i)=><li key={i}>{text(d)||text(d?.name)||'서류명 원문 확인 필요'}<p className="text-xs text-slate-500">{[text(d?.condition),text(d?.reference)].filter(Boolean).join(' · ')}</p></li>)}</ul>:<p className="mt-3 text-slate-500">분석된 서류 목록이 없습니다. 모집공고와 신청 양식을 먼저 확인해 주세요.</p>}</details>
 <details><summary className="cursor-pointer font-semibold">사업계획서 작성 항목</summary><p className="mt-3">{text(analysis.businessPlan?.format)||'양식 원문 확인 필요'} {text(analysis.businessPlan?.reference)}</p><ul className="list-disc pl-5 mt-2">{sections.map((s,i)=><li key={i}>{text(s)||text(s?.name)} {list(s?.items).map(text).filter(Boolean).join(' · ')} {text(s?.limit)}</li>)}</ul></details>
 <details><summary className="cursor-pointer font-semibold">제외 조건</summary><ul className="list-disc pl-5 mt-2">{list(analysis.exclusions?.items).map((s,i)=><li key={i}>{text(s)}</li>)}</ul>{!list(analysis.exclusions?.items).length&&<p className="mt-2 text-slate-500">원문 확인 필요</p>}</details>
 {pdf&&<a href={pdf} target="_blank" rel="noopener noreferrer" className="block text-blue-600">분석한 모집공고 PDF 열기 ↗</a>}
 {list(analysis.unresolved).length>0&&<p className="text-xs text-amber-800">미확인: {list(analysis.unresolved).map(text).filter(Boolean).join(' · ')}</p>}</section>;
}
