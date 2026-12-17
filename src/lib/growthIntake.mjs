import {programSnapshot} from './publicPrograms.mjs';
export const GROWTH_KEY='honestone_growth_intake_v1';
export const INTERESTS={
 certification:{label:'국내 기업인증',description:'벤처기업확인·기업부설연구소 등 국내 기업 제도를 준비하고 싶어요',steps:['필요한 인증·확인·인정 제도와 목적 정리','회사 현황과 보유 증빙 확인','유형별 신청 서류 준비']},
 internationalCertification:{label:'해외 기업인증',description:'해외 거래처가 요구하는 경영시스템 인증을 준비하고 싶어요',steps:['대상 시장과 해외 거래처 요구사항 확인','적용 규격과 사업장 범위 정리','경영시스템 문서와 심사 준비 자료 확인']},
 domesticProduct:{label:'국내 제품인증',description:'국내 판매를 위한 제품 시험·인증을 준비하고 싶어요',steps:['제품 종류·모델·용도 확인','국내 적용 요건과 시험 범위 확인','시험성적서·표시·신청 자료 정리']},
 internationalProduct:{label:'해외 제품인증',description:'수출 대상국의 제품 시험·인증 요건을 알아보고 싶어요',steps:['수출 대상국·제품 종류·용도 확인','대상국의 제품 적합성·시험·표시 요건 확인','기술문서와 시험·신청 자료 정리']},
 iso:{label:'ISO 인증',description:'ISO 인증과 갱신에 필요한 준비를 하고 싶어요',steps:['인증 규격과 적용 범위 확인','기존 문서와 부족한 자료 확인','준비 서류와 심사 일정 정리']},
 government:{label:'정부지원사업',description:'우리 회사에 맞는 공고부터 찾아보고 싶어요',steps:['소재지·업력·업종 등 신청 조건 확인','공고 원문과 제출 양식 확인','보유 서류와 모집 일정 정리']},
 unsure:{label:'아직 잘 모르겠어요',description:'회사 상황에 맞춰 준비할 일을 정리하고 싶어요',steps:['사업 현황과 현재 목표 정리','기업인증·제품인증·지원사업 중 우선순위 확인','먼저 준비할 자료 정리']},
};
const SIZE=['1~4명','5~9명','10~29명','30~99명','100명 이상'];
export const EMPLOYEE_RANGES=SIZE;
function validateId(id){if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id||''))throw Error('입력 정보를 다시 시작해 주세요.');return id;}
export function validateGrowthDraft(input){
 if(!input||!Object.hasOwn(INTERESTS,input.interest))throw Error('관심 분야를 선택해 주세요.');
 const text=(key,max,required=false)=>{const v=String(input[key]||'').trim();if(v.length>max||required&&!v)throw Error(key==='companyName'?'회사명을 100자 이내로 입력해 주세요.':'입력 내용을 확인해 주세요.');return v;};
 if(input.kind==='program'){return {id:validateId(input.id),kind:'program',interest:'government',program:programSnapshot(input.program,input.program?.action),createdAt:typeof input.createdAt==='string'&&input.createdAt.length<=40&&!Number.isNaN(Date.parse(input.createdAt))?new Date(input.createdAt).toISOString():new Date().toISOString()};}
 if(!SIZE.includes(input.employees))throw Error('직원 수를 선택해 주세요.');
 validateId(input.id);
 const certificationTarget=text('certificationTarget',120),targetMarket=text('targetMarket',80);
 return {id:input.id,interest:input.interest,companyName:text('companyName',100,true),industry:text('industry',80,true),employees:input.employees,region:text('region',60),...(certificationTarget?{certificationTarget}:{}),...(targetMarket?{targetMarket}:{}),createdAt:typeof input.createdAt==='string'&&input.createdAt.length<=40&&!Number.isNaN(Date.parse(input.createdAt))?new Date(input.createdAt).toISOString():new Date().toISOString()};
}
export const INTAKE_PREFIX='HONESTONE_GROWTH_INTAKE_V1\n';
export function parseGrowthIntake(notes){try{if(!notes?.startsWith(INTAKE_PREFIX))return null;return validateGrowthDraft(JSON.parse(notes.slice(INTAKE_PREFIX.length)));}catch{return null;}}
export function growthTaskPayload(draft,{userId,companyId,assignee='나',origin}){
 const data=validateGrowthDraft(draft);if(!userId||!companyId)throw Error('로그인한 회사 정보를 확인해 주세요.');
 const program=data.kind==='program'?data.program:null;
 const steps=program?[program.action==='prepare'?'회사 정보와 신청 조건 대조':'관심 공고의 지원 조건 확인','공식 원문에서 최신 모집 기간 확인',...program.requiredDocuments.map(name=>`제출 요건 확인 · ${name}`),'필요 서류와 준비 일정 정리']:INTERESTS[data.interest].steps;
 return {id:data.id,created_by:userId,company_id:companyId,title:(program?`${program.action==='prepare'?'지원사업 준비':'관심사업'} · ${program.title}`:`${INTERESTS[data.interest].label} · ${data.companyName} 준비 방향 확인`).slice(0,180),status:'todo',assignee:assignee.slice(0,80),due_date:null,official_due_date:null,notes:INTAKE_PREFIX+JSON.stringify(data),source_url:program?.sourceUrl||new URL('/',origin).href,checklist:steps.map((text,i)=>({id:String(i),text,done:false}))};
}
function sameMentorPreparation(left,right){try{const a=JSON.parse(left),b=JSON.parse(right);return a?.kind==='main-mentor-plan'&&b?.kind===a.kind&&typeof a.requestId==='string'&&a.requestId===b.requestId&&a.text===b.text&&JSON.stringify(a.cards)===JSON.stringify(b.cards);}catch{return false;}}
export async function saveGrowthTask(client,payload){
 const result=await client.from('work_tasks').insert(payload).select().single();
 if(!result.error)return result.data;
 if(result.error.code==='23505'){const existing=await client.from('work_tasks').select('*').eq('id',payload.id).eq('created_by',payload.created_by).single();if(!existing.error&&existing.data.company_id===payload.company_id&&(existing.data.notes===payload.notes||sameMentorPreparation(existing.data.notes,payload.notes)))return existing.data;}
 throw Error('준비 정보를 저장하지 못했습니다. 입력 내용은 유지됩니다. 로그인과 회사 권한을 확인한 뒤 다시 시도해 주세요.');
}
