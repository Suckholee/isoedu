import { CERTIFICATIONS } from './catalog.mjs';

const iso = {
  action: '인정 인증기관 찾기',
  url: 'https://www.kab.or.kr/kor/kcn/kcn/list.do?menuNo=400010&pSiteId=kor',
  instructions: '신청할 규격과 사업장 범위를 정하고, 해당 규격을 다루는 인증기관에 심사를 신청하세요. 심사와 인증서 발급은 선택한 인증기관이 담당합니다.',
};

const research = {
  action: '공식 설립신고 시스템 열기',
  url: 'https://www.rnd.or.kr/user/main.do',
  instructions: '전담 인력과 연구공간 요건 및 구비서류를 확인한 뒤 신고관리시스템의 설립신고 메뉴에서 기업이 직접 제출하세요.',
};

const byType = {
  VENTURE_GROWTH: {
    action: '공식 벤처확인 신청 창구 열기',
    url: 'https://www.smes.go.kr/venturein/aply/v2',
    instructions: '혁신성장유형의 증빙을 준비한 뒤 벤처확인종합관리시스템에 기업 계정으로 로그인해 확인을 신청하세요.',
  },
  INNOBIZ: {
    action: '공식 이노비즈 신규 신청 안내 열기',
    url: 'https://www.innobiz.net/authen/authen2_1.asp',
    instructions: '이노비즈 신청 메뉴에서 신규 신청 절차를 확인하고 기업 등록, 자가진단, 기술사업계획서 작성을 진행하세요.',
  },
  MAINBIZ: {
    action: '공식 메인비즈 신청 시스템 열기',
    url: 'https://www.smes.go.kr/mainbiz/main.do',
    instructions: '경영혁신형 중소기업 인증시스템의 메인비즈 신청 메뉴에서 신규 또는 연장을 선택하세요.',
  },
  RESEARCH_LAB: research,
  RESEARCH_DEPARTMENT: research,
};

export function certificationApplication(id) {
  const certification = CERTIFICATIONS.find(item => item.id === id);
  if (!certification) return null;
  return certification.kind === 'ISO' ? iso : byType[certification.id] ?? null;
}
