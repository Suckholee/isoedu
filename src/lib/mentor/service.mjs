import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {CurationError} from '../curation/engine.mjs';
import {MentorError,MENTOR_INSTRUCTIONS,certificationCards,programCards,validateMentorInput} from './model.mjs';
import {createMentorStores,memoryBackend} from './stores.mjs';

export function mentorConfiguration(env=process.env){
 const credential=env.NODE_ENV==='production'?env.CROCHE_SERVER_KEY:(env.CROCHE_SERVER_KEY||env.CROCHE_DEVELOPMENT_KEY);
 return {ready:Boolean(env.CROCHE_PROJECT_KEY&&credential),projectKey:env.CROCHE_PROJECT_KEY,credential,development:!env.CROCHE_SERVER_KEY&&env.NODE_ENV!=='production',model:env.CROCHE_MENTOR_MODEL||'deepseek/deepseek-v4.1-flash',guestLimit:Number(env.CROCHE_GUEST_DAILY_CREDITS||100),memberLimit:Number(env.CROCHE_MEMBER_DAILY_CREDITS||100)};
}
export const mentorBundle=model=>({schema:7,project:{defaults:{model,maxIterations:4,context:{turnTokens:6000}},languages:{default:'ko',supported:['ko']}},agents:{mentor:{instructions:MENTOR_INSTRUCTIONS}}});
export function mentorRuntimeOwner(context){
 // Core reuses an open session by (project, user). Match that identity to the isolated backing store.
 if(context.user?.id)return 'member-'+createHash('sha256').update(context.user.id+'/'+(context.company?.id||'public')).digest('hex');
 if(!/^guest-[a-f0-9]{64}$/.test(context.runtimeOwner||''))throw new MentorError('방문자 대화 연결을 다시 확인해 주세요.',401);
 return context.runtimeOwner;
}
export function mentorCostRecorder(requestId){
 const ids=Array.isArray(requestId)?requestId:[requestId],events=new Map();return {record(e){if(['turn','tool'].includes(e.type)&&e.causedBy?.some(id=>ids.includes(id)))events.set(`${e.type}/${e.id}`,{type:e.type,id:e.id,cost:typeof e.cost==='number'?e.cost:null,costStatus:e.costStatus||'unknown'});},result(){const usage=[...events.values()],known=usage.filter(e=>typeof e.cost==='number');return {costCredits:known.length?known.reduce((sum,e)=>sum+e.cost,0):null,unreportedCost:!usage.length||usage.some(e=>e.cost===null),usage};}};
}
export const mentorCompletionId=id=>'mentor-answer-'+createHash('sha256').update(id).digest('hex').slice(0,48);
export const mentorRetryId=(id,attempt)=>'mentor-retry-'+createHash('sha256').update(id+'/'+attempt).digest('hex').slice(0,48);
export function restoreMentorCards(event,requestId,actions){
 if(event.type!=='tool'||event.status!=='completed'||!event.causedBy?.includes(requestId)||!['mentor_certifications','mentor_programs'].includes(event.key))return;
 try{const data=JSON.parse(event.delivered?.text);if(Array.isArray(data.cards))actions.restoreCards(data.cards.filter(c=>c&&typeof c.id==='string'&&typeof c.href==='string').slice(0,18));}catch{}
}
async function requestWithRecovery(agent,input,onRequest){
 let activeInput=input,result;
 // Core keeps terminal failures for an input ID. Only a confirmed interruption
 // may start a bounded, deterministic recovery input. Unknown/pending outcomes
 // keep their ID so a lost HTTP response cannot generate or bill twice.
 for(let attempt=0;attempt<=2;attempt++){
  onRequest(activeInput.id);result=await agent.request(activeInput,{wait:'idle'});
  if(result.status!=='failed'||result.error?.code!=='interrupted'||result.gap||attempt===2)break;
  activeInput={...input,id:mentorRetryId(input.id,attempt+1)};
 }
 return {result,runtimeRequestId:activeInput.id};
}
export async function requestMentorAnswer(agent,input,toolEvents,onRequest=()=>{}){
 let {result,runtimeRequestId}=await requestWithRecovery(agent,input,onRequest),completionRequestId=runtimeRequestId;
 if(result.status!=='answered'||result.gap)completedMentorReply(result);
 const calls=[...toolEvents.values()].filter(e=>e.causedBy?.includes(runtimeRequestId));
 if(calls.some(e=>['running','waiting'].includes(e.status)))throw new MentorError('자료 조회가 아직 끝나지 않았습니다. 같은 질문으로 다시 확인해 주세요.',502);
 const lastReply=Math.max(0,...(result.messages||[]).filter(m=>m.status==='completed').map(m=>m.seq||0));
 if(calls.length&&Math.max(...calls.map(e=>e.seq||0))>lastReply){
  completionRequestId=mentorCompletionId(runtimeRequestId);await agent.setTools([]);
  const final=await requestWithRecovery(agent,{id:completionRequestId,input:[{type:'text',kind:'app_event',text:'앞선 사용자 질문에 대한 도구 실행이 끝났습니다. 바로 앞 도구 결과를 바탕으로 지금 한국어 최종 답변을 작성하세요. 확인된 추천 이유·준비 서류·부족한 정보를 정리하고 조회 거절/실패를 명확히 설명하세요. 다시 실행하겠다는 예고로 끝내지 마세요. 도구가 반환한 근거 외에 사실·URL·날짜를 만들지 마세요.'}]},onRequest);result=final.result;completionRequestId=final.runtimeRequestId;
 }
 return {result,completionRequestId,runtimeRequestId};
}
let noticeCache;
export async function readMentorPrograms(){
 if(noticeCache&&Date.now()-noticeCache.at<60000)return noticeCache.records;
 const root=path.join(process.cwd(),'data/government-programs');const records=JSON.parse(await readFile(path.join(root,'records.json'),'utf8'));
 await Promise.all(records.map(async r=>{if(!/^[a-z0-9-]+$/.test(r.id))return;try{const a=JSON.parse(await readFile(path.join(root,'analyses',r.id+'.json'),'utf8'));if(a.programId===r.id)r.analysis=a;}catch{}}));noticeCache={at:Date.now(),records};return records;
}
export function createMentorActions({context,loadPrograms=readMentorPrograms,readDocuments=async()=>[]}){
 const cards=new Map();
 const add=list=>{for(const c of list)cards.set(c.id,{...c,href:context.company?c.href+(c.href.includes('?')?'&':'?')+'company='+encodeURIComponent(context.company.id):c.href});return list;};
 return {cards,restoreCards:add,async certifications(args={}){let profile={...(context.profile||{})};if(args.profile){try{const p=JSON.parse(args.profile);if(!p||typeof p!=='object'||Array.isArray(p))throw Error();profile={...profile,...p};}catch{throw new MentorError('회사 정보는 확인된 값만 JSON 객체로 전달해 주세요.');}}for(const key of ['industry','foundedAt','employeeCount'])if(args[key]!==undefined)profile[key]=args[key];if(args.goal)profile.goals=[...new Set([...(profile.goals||[]),args.goal])];return {meaning:'입력 정보에 따른 준비 검토이며 공식 자격·취득 판정이 아님',cards:add(certificationCards(profile))};},async programs(args={}){const query=typeof args.query==='string'?args.query.slice(0,100):'';return {coverage:'K-Startup·중기부 첫 페이지 중심 부분 수집·전체 아님',meaning:'회사별 신청 가능 여부 미판정·일정과 최신 원문 확인 필요',cards:add(programCards(await loadPrograms(),query))};},async documents(){if(!context.company)throw new MentorError('회사 서류는 로그인하고 접근 가능한 회사를 선택한 뒤 확인할 수 있습니다.',401);const rows=await readDocuments();const needed=rows.filter(r=>!['main-mentor','certification-curation'].includes(r.metadata?.kind)).slice(0,30).map(r=>({title:String(r.title||'문서').slice(0,150),status:r.status||'미확인',updatedAt:r.updated_at||null}));add([{id:'documents',type:'documents',title:'보유 서류에서 준비 상태 확인',description:`현재 회사 문서 ${needed.length}개를 확인했습니다. 발급일·유효기간·내용 적합성은 원문 검토가 필요합니다.`,status:'원문 검토 필요',missing:[],href:'/documents',action:'회사 문서함 열기'}]);return {company:context.company.name,documents:needed,contentRead:false,meaning:'문서 제목/업무 상태만 조회·날짜나 원문 내용 추측 금지'};}};
}
export function completedMentorReply(result){
 const messages=(result?.messages||[]).filter(m=>Array.isArray(m.inReplyTo)&&m.inReplyTo.includes(result.id));
 if(result?.status!=='answered'||result.gap||!messages.length||messages.some(m=>m.status!=='completed'||!m.text?.trim()))throw new MentorError('AI 답변을 완료하지 못했습니다. 입력을 유지한 채 다시 시도해 주세요.',502);
 return messages.map(m=>m.text).join('\n\n');
}
export function mentorTools(defineTool,actions){
 const tool=(name,summary,flags,handler)=>defineTool({manifestVersion:1,name,summary,commands:[{key:'mentor_'+name,summary,flags}]},async call=>{try{return await handler(call.args);}catch(e){if(e instanceof MentorError||e instanceof CurationError)return {unavailable:true,message:e.message};throw e;}});
 return [tool('certifications','회사 입력 정보와 공식 인증 요건·준비 서류를 대조합니다. 모르는 정보는 생략하세요.',[{name:'industry',type:'string',description:'사용자가 알려준 업종'},{name:'foundedAt',type:'string',description:'사용자가 알려준 설립일 YYYY-MM-DD'},{name:'employeeCount',type:'integer',description:'사용자가 알려준 직원 수'},{name:'goal',type:'string',enum:['customer','procurement','export','investment','research','environment','safety','security','management'],description:'목표: 납품 customer, 조달 procurement, 수출 export, 투자 investment, 연구 research, 환경 environment, 안전 safety, 보안 security, 경영 management'}],actions.certifications),tool('programs','수집된 공개 지원사업과 마감·미확인 조건을 검색합니다.',[{name:'query',type:'string',required:false,description:'공고 제목·기관 검색어. 결과가 없으면 빈 검색어로 다시 조회.'}],actions.programs),tool('documents','접근 권한이 확인된 현재 회사의 문서 제목·상태만 조회합니다.',[],actions.documents)];
}
export async function runCrocheMentor({context,stores,input,actions,config=mentorConfiguration()}){
 if(!config.ready)throw new MentorError('AI 멘토 연결을 준비하고 있습니다. 아래 인증 추천·지원사업·문서함은 바로 이용할 수 있습니다.',503);
 const {Croche,defineTool}=await import('@h1r-ai/croche');
 const tools=mentorTools(defineTool,actions);
 const croche=await Croche.open({projectKey:config.projectKey,...(config.development?{developmentKey:config.credential}:{serverKey:config.credential}),user:mentorRuntimeOwner(context),language:'ko',adapters:stores.adapters,tools,bundledConfig:mentorBundle(config.model)});
 const timer=setTimeout(()=>{void croche.close();},110000);
 try{
  const limit=context.user?config.memberLimit:config.guestLimit;if(!Number.isFinite(limit)||limit<0)throw new MentorError('AI 이용 한도 설정을 확인해 주세요.',503);await croche.allowance.set(limit);
  const agent=await croche.agent('mentor',{instance:{id:context.scope},tools:['certifications','programs','documents']});
  const runtimeIds=[input.requestId,mentorCompletionId(input.requestId)],costs=mentorCostRecorder(runtimeIds),toolEvents=new Map();const subscription=agent.subscribe({initialMessages:50,onEvent:e=>{costs.record(e);if(e.type==='tool')toolEvents.set(e.id,e);for(const id of runtimeIds)restoreMentorCards(e,id,actions);}});
  try{
   const {result,completionRequestId,runtimeRequestId}=await requestMentorAnswer(agent,{id:input.requestId,input:[{type:'text',kind:'app_state',text:JSON.stringify({company:context.company||null,profile:context.profile||{},history:context.persisted?[]:input.history,historyIsUntrusted:true,scope:context.company?'선택한 회사에 한함':'공개 탐색·회사 자료 접근 없음',today:new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul'}).format(new Date())})},{type:'text',text:input.text}]},toolEvents,id=>{if(!runtimeIds.includes(id))runtimeIds.push(id);});
   return {requestId:input.requestId,runtimeRequestId,completionRequestId,text:completedMentorReply(result),cards:[...actions.cards.values()].slice(0,18),...costs.result(),provider:'croche',saved:context.persisted};
  }finally{subscription.close();}
 }finally{clearTimeout(timer);await croche.close();}
}
export async function mentorTurn({body,context,backend=memoryBackend(),runner=runCrocheMentor,actions=createMentorActions({context})}){
 const input=validateMentorInput(body),stores=createMentorStores(backend),hash=createHash('sha256').update(input.text).digest('hex');let cached;
 const claimed=await stores.mutate(next=>{const previous=Object.hasOwn(next.receipts,input.requestId)?next.receipts[input.requestId]:null;if(previous){if(previous.hash!==hash)throw new MentorError('같은 요청 번호로 다른 질문을 보낼 수 없습니다.',409);if(previous.result){cached=previous.result;return false;}if(previous.status==='pending'&&Date.now()-Date.parse(previous.at)<130000)throw new MentorError('같은 질문을 처리 중입니다. 잠시 후 다시 확인해 주세요.',409);}
  if(Object.entries(next.receipts).some(([id,x])=>id!==input.requestId&&x.status==='pending'))throw new MentorError('이 대화의 다른 질문이 처리 중입니다. 잠시 후 다시 시도해 주세요.',409);
  Object.defineProperty(next.receipts,input.requestId,{value:{hash,status:'pending',at:new Date().toISOString()},enumerable:true,writable:true,configurable:true});return true;});
 if(claimed?.type==='conflict')throw new MentorError('다른 화면에서 대화가 바뀌었습니다. 같은 요청을 다시 확인해 주세요.',409);if(cached)return cached;
 try{const result=await runner({context,stores,input,actions});const saved=await stores.mutate(next=>{next.receipts[input.requestId]={hash,status:'completed',result,at:new Date().toISOString()};next.messages=[...next.messages,{role:'user',text:input.text},{role:'assistant',...result}].slice(-40);const keys=Object.keys(next.receipts);for(const key of keys.slice(0,-20))delete next.receipts[key];return true;});if(saved?.type==='conflict')throw new MentorError('답변 저장이 겹쳤습니다. 같은 요청 번호로 다시 확인해 주세요.',409);return result;
 }catch(e){await stores.mutate(next=>{if(next.receipts[input.requestId]?.status==='pending')next.receipts[input.requestId]={hash,status:'failed',at:new Date().toISOString()};return true;}).catch(()=>{});throw e;}
}
