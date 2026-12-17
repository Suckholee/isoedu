'use client';
import MainMentor from './MainMentor';
export default function AIConsultantPanel({currentCompany,onSelectCompany}){return <div role="complementary" aria-label="도움말 AI 멘토" className="bg-white rounded-2xl border border-slate-200 p-3 overflow-auto"><MainMentor id="assistant-mentor" compact onSelectCompany={onSelectCompany} company={currentCompany||null} companies={currentCompany?[currentCompany]:[]}/><p className="px-3 py-2 text-xs text-slate-500">선택한 회사의 인증·지원사업·서류 준비를 상담합니다. 준비 목록은 답변의 저장 버튼으로 내 업무에 남길 수 있습니다.</p></div>;}
