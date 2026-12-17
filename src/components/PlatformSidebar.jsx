'use client';
import CompanySwitcher from './CompanySwitcher';
import { Network, BookOpen, ShieldCheck, LayoutDashboard, ClipboardCheck, Files, FilePenLine, CalendarDays, Settings, ChevronLeft, PanelLeftOpen, Landmark, UserCog, Sparkles, FileCheck } from 'lucide-react';
import { CERTIFICATION_NAV } from '../lib/platformRoutes.mjs';

const items = [
  ['dashboard', '내 업무', LayoutDashboard, ['dashboard']],
  ['second_brain', '세컨브레인', Network, ['second_brain']],
  ['business_plan_analysis', '내 사업계획서 분석', Files, ['business_plan_analysis']],
  ['business_plan', '사업계획서 만들기', FilePenLine, ['business_plan']],
  ['certification_library', '인증 자료실', BookOpen, ['certification_library']],
  ['curation', '인증 큐레이션', Sparkles, ['curation']],
  ['compliance', '인증 관리', ClipboardCheck, ['compliance', 'project']],
  ['drive', '거래처 드라이브', Files, ['drive']],
  ['schedule', '사후·일정 관리', CalendarDays, ['schedule', 'radar', 'notifications', 'reports']],
  ['gov_programs', '정부지원사업', Landmark, ['gov_programs']],
  ['admin', '관리자 센터', UserCog, ['admin']],
  ['settings', '설정', Settings, ['settings', 'agent_schedules', 'workspace']],
];

const certificationItems = CERTIFICATION_NAV.map(([id, label]) => {
  const Icon = { curation: Sparkles, compliance: ClipboardCheck, certification_application: FileCheck }[id];
  return [id, label, Icon, id === 'compliance' ? [id, 'project'] : [id]];
});

const enterpriseTools = [
  ['certification_library', '인증 자료실'],
  ['second_brain', '세컨브레인'],
  ['business_plan_analysis', '내 사업계획서 분석'],
  ['business_plan', '사업계획서 만들기'],
  ['drive', '회사 문서함'],
  ['schedule', '일정·알림'],
  ['gov_programs', '정부지원사업'],
  ['settings', '회사·계정'],
].map(([id, label]) => {
  const [, , Icon, group] = items.find(([itemId]) => itemId === id);
  return [id, label, Icon, group];
});
const enterpriseItems = [['dashboard', '우리 회사 준비', LayoutDashboard, ['dashboard']], ...certificationItems, ...enterpriseTools];

export default function PlatformSidebar({ enterprise=false, administrator=false, publicCertification=false, isOpen, onToggle, activeNav, onSelectNav, onHome, currentCompany, companies = [], onSelectCompany, onCreateClient, projects = [], onSelectProject, onOpenNewProjectModal }) {
  const navigationItems = (publicCertification ? certificationItems : enterprise ? enterpriseItems : items).filter(([id])=>id!=='admin'||administrator);
  const openHome = onHome ?? (() => onSelectNav('dashboard'));
  const isItemActive = (id, group = [id]) => activeNav === id || group.includes(activeNav);

  if (!isOpen) return <aside id="platform-navigation" className="platform-sidebar-collapsed" aria-label="접힌 탐색 메뉴">
    <button type="button" className="platform-sidebar-toggle" onClick={onToggle} aria-label="사이드바 펼치기" aria-expanded={false} aria-controls="platform-navigation" title="사이드바 펼치기 ([ 또는 Ctrl/Cmd+B)"><PanelLeftOpen className="w-5 h-5" aria-hidden="true" /></button>
    <button type="button" className="platform-icon-button" onClick={openHome} aria-label="써티멘토 홈으로 이동" title="써티멘토 홈"><ShieldCheck className="w-5 h-5 text-blue-400" aria-hidden="true" /></button>
    <nav className="platform-icon-nav" aria-label="주 메뉴">
      {navigationItems.map(([id, label, Icon, group]) => <button type="button" key={id}
        aria-label={label} aria-current={isItemActive(id, group) ? 'page' : undefined}
        className={`platform-icon-button ${isItemActive(id, group) ? 'is-active' : ''}`}
        onClick={() => onSelectNav(id)}>
        <Icon className="w-5 h-5" aria-hidden="true" />
        <span className="platform-icon-tooltip" role="tooltip">{label}</span>
      </button>)}
    </nav>
  </aside>;
  return <aside id="platform-navigation" className="platform-sidebar">
    <div className="flex items-center justify-between px-2 mb-7"><button type="button" onClick={openHome} aria-label="써티멘토 홈으로 이동" className="flex items-center gap-2 rounded text-lg font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"><ShieldCheck className="text-blue-400" aria-hidden="true" /> 써티멘토</button><button type="button" className="platform-sidebar-toggle" onClick={onToggle} aria-label="사이드바 접기" aria-expanded={true} aria-controls="platform-navigation" title="사이드바 접기 ([ 또는 Ctrl/Cmd+B)"><ChevronLeft className="w-4 h-4" /></button></div>
    {!publicCertification && <CompanySwitcher enterprise={enterprise} sidebar companies={companies} currentCompany={currentCompany} onSelectCompany={onSelectCompany} onCreateClient={onCreateClient}/>}
    <nav aria-label="주 메뉴" className="space-y-1.5 mt-7">
      {navigationItems.map(([id, label, Icon, group]) => {
        const active = isItemActive(id, group);
        return (
          <button
            key={id}
            aria-current={active ? 'page' : undefined}
            onClick={() => onSelectNav(id)}
            className={`platform-nav ${active ? 'is-active' : ''}`}
          >
            <Icon className="w-5 h-5" />
            <span className="flex-1 text-left">{label}</span>
            {id === 'schedule' && (
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                일정·리스크·알림
              </span>
            )}
            {id === 'admin' && (
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-950/90 text-blue-300">
                회원·권한·발송
              </span>
            )}
          </button>
        );
      })}
    </nav>
  </aside>;
}
