'use client';
import ModalLayer from './ui/ModalLayer';
import {usePathname} from 'next/navigation';

import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  HelpCircle,
  Settings,
  Sparkles,
  Grid,
  SlidersHorizontal,
  ChevronDown,
  Check,
  Building2,
  FolderOpen,
  Plus,
  X,
  ShieldCheck,
  Bell,
  RefreshCw,
  ExternalLink,
  User,
  LogOut,
  Mail,
  Phone,
  BookOpen,
  Award,
  Layers,
  Menu,
  Database,
  LogIn
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthModal from './AuthModal';
import CompanySwitcher from './CompanySwitcher';
import { isCloudMode } from '../lib/dataConfig';

export default function Header({
  enterprise=false,
  companies = [],
  isSidebarOpen = true,
  onToggleSidebar,
  currentCompany,
  onSelectCompany,
  onCreateClient,
  onOpenSearch,
  onOpenAddModal,
  onToggleAiPanel,
  isAiPanelOpen,
  onResetData,
  onSelectNav
}) {
  const [isCompanyDropdownOpen, setIsCompanyDropdownOpen] = useState(false);
  const [isAppsDropdownOpen, setIsAppsDropdownOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const pathname=usePathname();
  const { profile, logout, switchDemoRole, isDemoMode } = useAuth();

  // Settings State

  const dropdownRef = useRef(null);
  const appsRef = useRef(null);
  const userRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsCompanyDropdownOpen(false);
      }
      if (appsRef.current && !appsRef.current.contains(event.target)) {
        setIsAppsDropdownOpen(false);
      }
      if (userRef.current && !userRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="iso-header h-16 px-4 sm:px-6 flex items-center justify-between text-slate-800 select-none relative z-40 gap-2">

      {/* 1. Left: Google Drive Signature Brand Identity */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Google Drive Standard Hamburger Menu Button to Toggle Sidebar */}
        <button
          onClick={onToggleSidebar}
          className={`p-2.5 rounded-full hover:bg-slate-200/70 text-slate-600 transition-colors cursor-pointer shrink-0 ${
            !isSidebarOpen ? 'bg-blue-50 text-blue-600 ring-1 ring-blue-200' : ''
          }`}
          title={isSidebarOpen ? "사이드바 접기 (단축키: [ )" : "사이드바 펼치기 (단축키: [ )"}
          aria-label={isSidebarOpen ? "사이드바 접기" : "사이드바 펼치기"}
        >
          <Menu className="w-5 h-5" />
        </button>

        <button type="button" className="iso-brand" onClick={() => onSelectNav?.('dashboard')} aria-label="써티멘토 전체 현황">
          <span className="iso-brand-mark"><ShieldCheck className="w-6 h-6" aria-hidden="true" /></span>
          <span className="text-left"><span className="block text-lg font-bold tracking-tight">써티멘토</span><span className="block text-[11px] text-slate-500">인증 준비와 사후 관리</span></span>
        </button>
      </div>

      {/* 2. Center: Google Drive Signature Huge Pill-shaped Search Bar */}
      <div className="flex-1 min-w-0 max-w-2xl mx-2 hidden sm:block">
        <div
          onClick={onOpenSearch}
          className="w-full h-10 px-4 rounded-lg bg-slate-50 hover:bg-slate-100 hover:shadow-xs transition-all flex items-center justify-between cursor-pointer border border-transparent focus-within:border-slate-300 focus-within:bg-white focus-within:shadow-md"
        >
          <div className="flex items-center gap-3 flex-1">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-slate-600">
              <Search className="w-5 h-5" />
            </div>
            <span className="text-slate-600 text-[15px] font-normal select-none">
              문서 및 ISO 규격 조항 검색
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenSearch();
              }}
              title="고급 검색 필터 열기"
              className="p-2 rounded-full hover:bg-slate-200/60 text-slate-600 transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
            <kbd className="hidden lg:inline-flex items-center px-2 py-0.5 text-[11px] font-mono font-bold bg-white text-slate-500 rounded-md border border-slate-200 shadow-2xs">
              ⌘K
            </kbd>
          </div>
        </div>
      </div>

      {/* 3. Right: Enterprise Tenant Chip + Google Workspace Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">

        {/* Tenant Switcher (Pill Chip) */}
        <CompanySwitcher enterprise={enterprise} companies={companies} currentCompany={currentCompany} onSelectCompany={onSelectCompany} onCreateClient={onCreateClient}/>

        {/* Gemini / AI Assistant Sparkle Button */}
        <button
          onClick={onToggleAiPanel}
          title="써티멘토 AI 멘토"
          className={`p-2.5 rounded-full transition-all ${
            isAiPanelOpen
              ? 'bg-purple-100 text-purple-700 ring-2 ring-purple-400'
              : 'hover:bg-slate-200/70 text-slate-600'
          }`}
        >
          <Sparkles className="w-5 h-5 text-purple-600" />
        </button>

        {/* Help Icon -> Opens Help Modal */}
        <button
          onClick={() => setIsHelpModalOpen(true)}
          title="지원 및 고객센터"
          className="platform-header-action p-2.5 rounded-full hover:bg-slate-200/70 text-slate-600 transition-colors"
        >
          <HelpCircle className="w-5 h-5" />
        </button>

        {/* Settings Icon -> Opens Settings Modal */}
        <button
          onClick={() => onSelectNav?.('settings')}
          title="회사·계정 설정"
          className="platform-header-action p-2.5 rounded-full hover:bg-slate-200/70 text-slate-600 transition-colors"
        >
          <Settings className="w-5 h-5" />
        </button>

        {/* Google 9-Dots Apps Icon -> Opens Apps Dropdown */}
        <div className="relative platform-header-action" ref={appsRef}>
          <button
            onClick={() => setIsAppsDropdownOpen(!isAppsDropdownOpen)}
            title="써티멘토 도구"
            className="p-2.5 rounded-full hover:bg-slate-200/70 text-slate-600 transition-colors"
          >
            <Grid className="w-5 h-5" />
          </button>

          {isAppsDropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 z-50 animate-scale-up">
              <div className="text-xs font-bold text-slate-500 mb-3 uppercase tracking-wider">
                써티멘토 서비스
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">{[
                ['drive','회사 문서함','📁'],['radar','유효기간·리스크','🧭'],['dashboard',enterprise?'우리 회사 준비':'내 업무','📋'],['mentor','AI 멘토','✨'],['certification_library','인증 자료실','📚'],['certification_application','인증 신청 안내','🏷️']
              ].map(([nav,label,icon])=><button key={nav} type="button" onClick={()=>{setIsAppsDropdownOpen(false);if(nav==='mentor')onToggleAiPanel();else onSelectNav(nav);}} className="p-2.5 rounded-xl hover:bg-slate-50 flex flex-col items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"><span aria-hidden="true" className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-lg mb-1">{icon}</span><span className="text-xs font-semibold text-slate-800">{label}</span></button>)}</div>
            </div>
          )}
        </div>

        {/* Storage Sync Badge */}
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
          <Database className="w-3.5 h-3.5 text-emerald-600" />
          <span>{isCloudMode ? 'Supabase 저장 모드' : '이 브라우저에 저장'}</span>
        </div>

        {/* User Avatar -> Opens User Profile Menu */}
        <div className="ml-1 relative" ref={userRef}>
          <button type="button" aria-label="계정 메뉴" aria-expanded={isUserMenuOpen}
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-xs hover:ring-2 hover:ring-blue-300 transition-all cursor-pointer"
            title={`사용자 프로필: ${profile?.fullName || '회원'} (${profile?.title || '사용자'})`}
          >
            {profile?.fullName?.substring(0, 2) || '회원'}
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 z-50 animate-scale-up space-y-3">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                  {profile?.fullName?.substring(0, 2) || '회원'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm text-slate-900 truncate">{profile?.fullName}</div>
                  <div className="text-xs text-slate-500 truncate">{profile?.title}</div>
                  <div className="text-[11px] text-blue-600 font-medium truncate">{currentCompany?.name || profile?.company?.name}</div>
                </div>
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 text-slate-700">
                  <span>보안 권한</span>
                  <span className="font-bold text-emerald-600 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> {profile?.securityLevel || '로그인 필요'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 text-slate-700">
                  <span>MFA 2단계 인증</span>
                  <span className="font-bold text-emerald-600">{profile?.mfaEnabled ? '활성화됨' : '미설정'}</span>
                </div>
              </div>

              {/* Role Switcher */}
              {isDemoMode && <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  시연 역할 즉시 전환
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <button
                    type="button"
                    onClick={() => switchDemoRole('ADMIN')}
                    className={`py-1 px-1.5 rounded-md text-[10px] font-bold transition-all ${
                      profile?.role === 'ADMIN'
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'bg-white text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    👑 최고관리
                  </button>
                  <button
                    type="button"
                    onClick={() => switchDemoRole('AUDITOR')}
                    className={`py-1 px-1.5 rounded-md text-[10px] font-bold transition-all ${
                      profile?.role === 'AUDITOR'
                        ? 'bg-purple-600 text-white shadow-2xs'
                        : 'bg-white text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    🔍 KAB심사
                  </button>
                  <button
                    type="button"
                    onClick={() => switchDemoRole('MEMBER')}
                    className={`py-1 px-1.5 rounded-md text-[10px] font-bold transition-all ${
                      profile?.role === 'MEMBER'
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'bg-white text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    🏢 기업실무
                  </button>
                </div>
              </div>}

              <div className="pt-2 border-t border-slate-100 space-y-1">
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    setIsAuthModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-blue-600 hover:bg-blue-50 transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>회원 로그인 / 계정 전환</span>
                </button>

                {!isCloudMode && (
                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    onResetData && onResetData();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold text-rose-700 hover:bg-rose-50 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>데모 표준 데이터 초기화</span>
                </button>
                )}

                <button
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>로그아웃</span>
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* 4. Help & Support Modal */}
      {isHelpModalOpen && (
        <ModalLayer onClose={() => setIsHelpModalOpen(false)} className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 p-6 space-y-5 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-blue-600" />
                <span>써티멘토 이용 안내</span>
              </h3>
              <button onClick={() => setIsHelpModalOpen(false)} className="p-1 rounded-lg text-slate-400 hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-600 leading-relaxed"><p>기업회원은 회사 자료를 모으고 인증 추천·서류 준비를 이어갑니다. 컨설턴트는 거래처별 프로젝트와 업무를 관리합니다.</p><ol className="list-decimal pl-4 space-y-2"><li>상단에서 작업할 회사를 선택합니다.</li><li>인증 자료실에서 준비 방법을 확인하고 원본 서류를 올립니다.</li><li>프로젝트에서 제출 항목과 작성 내용을 연결하고 저장합니다.</li><li>내 업무·인증 관리에서 저장한 준비 목록과 일정을 확인합니다.</li></ol><p>AI 추천과 내부 준비 현황은 공식 신청·심사·인증 결과를 의미하지 않습니다.</p><div className="flex gap-2"><button className="px-3 py-2 border rounded-lg" onClick={()=>{setIsHelpModalOpen(false);onSelectNav('dashboard');}}>내 업무 열기</button><button className="px-3 py-2 border rounded-lg" onClick={()=>{setIsHelpModalOpen(false);onSelectNav('certification_library');}}>인증 자료실 열기</button></div></div>
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setIsHelpModalOpen(false)}
                className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-lg hover:bg-blue-700 transition-colors"
              >
                확인
              </button>
            </div>
          </div>
        </ModalLayer>
      )}

      <AuthModal
        adminOnly={pathname==='/admin'||pathname.startsWith('/admin/')}
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

    </header>
  );
}
