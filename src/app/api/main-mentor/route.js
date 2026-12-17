import {cookies} from 'next/headers';
import {createHmac,randomUUID} from 'node:crypto';
import {createClient} from '../../../utils/supabase/server';
import {curationContext,readCuration,publicReport} from '../../../lib/curation/repository.mjs';
import {MentorError,mentorPlanPayload} from '../../../lib/mentor/model.mjs';
import {CurationError} from '../../../lib/curation/engine.mjs';
import {createMentorActions,mentorConfiguration,mentorTurn} from '../../../lib/mentor/service.mjs';
import {documentBackend,memoryBackend,savedMentorPlans} from '../../../lib/mentor/stores.mjs';
import {saveGrowthTask} from '../../../lib/growthIntake.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=120;
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
const ephemeral=globalThis.__certimentoMentorSessions||=new Map();
const fail=e=>json({error:e instanceof MentorError||e instanceof CurationError?e.message:'AI 연결에 실패했습니다. 질문을 유지했으니 잠시 후 다시 시도해 주세요.'},e instanceof MentorError||e instanceof CurationError?e.status:502);
async function contextFor(companyId){
 const db=createClient(cookies());
 if(companyId){const ctx=await curationContext(db,companyId);const report=publicReport(await readCuration(ctx));return {...ctx,profile:report?.profile||{industry:ctx.company.industry||''},scope:'company-'+ctx.company.id,persisted:ctx.canEdit};}
 const auth=db?await db.auth.getUser():null;return {db,user:auth?.data?.user||null,company:null,profile:{},scope:'public',persisted:false,canEdit:false};
}
function ephemeralFor(ctx){
 const jar=cookies(),config=mentorConfiguration();let visitor=jar.get('certimento_mentor_guest')?.value||'';const parts=visitor.split('.');const secret=config.credential;
 if(!secret)throw new MentorError('AI 멘토 연결을 준비하고 있습니다. 기존 인증 추천과 지원사업 탐색은 바로 이용할 수 있습니다.',503);
 const sign=value=>createHmac('sha256',secret).update(value).digest('hex');
 if(parts.length!==2||!/^[a-f0-9-]{36}$/.test(parts[0])||parts[1]!==sign(parts[0])){const id=randomUUID();visitor=id+'.'+sign(id);jar.set('certimento_mentor_guest',visitor,{httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production',maxAge:86400,path:'/'});}
 const key=sign((ctx.user?.id||visitor)+'/'+(ctx.company?.id||'public'));
 ctx.runtimeOwner='guest-'+key;
 for(const [k,v] of ephemeral)if(Date.now()-v.at>3600000)ephemeral.delete(k);
 if(!ephemeral.has(key)){if(ephemeral.size>=100)throw new MentorError('현재 상담이 많습니다. 잠시 후 다시 이용해 주세요.',429);ephemeral.set(key,{backend:memoryBackend(),at:Date.now(),lastTurn:0});}
 return ephemeral.get(key);
}
export async function GET(request){try{const id=new URL(request.url).searchParams.get('companyId');const ctx=await contextFor(id),config=mentorConfiguration();const backend=ctx.persisted?documentBackend(ctx):null;const data=backend?await backend.read():null;return json({ready:config.ready,persisted:ctx.persisted,canSave:ctx.canEdit,company:ctx.company,savedPlans:await savedMentorPlans(ctx,data),messages:(data?.messages||[]).slice(-40)});}catch(e){return fail(e);}}
export async function POST(request){try{
 const origin=request.headers.get('origin'),url=new URL(request.url),host=request.headers.get('host');if(!origin||origin!==url.origin&&(!host||origin!==`${url.protocol}//${host}`))throw new MentorError('같은 사이트에서 다시 이용해 주세요.',403);
 if(Number(request.headers.get('content-length'))>32000)throw new MentorError('질문이 너무 깁니다.',413);const raw=await request.text();if(Buffer.byteLength(raw)>32000)throw new MentorError('질문이 너무 깁니다.',413);let body;try{body=JSON.parse(raw);}catch{throw new MentorError('질문 형식을 확인해 주세요.');}
 if(!body||typeof body!=='object'||Array.isArray(body))throw new MentorError('질문 형식을 확인해 주세요.');
 const ctx=await contextFor(body.companyId);
 if(body.action==='save-plan'){
  if(!ctx.company||!ctx.canEdit)throw new MentorError('로그인 후 편집 가능한 회사를 선택해 주세요.',403);
  const store=await documentBackend(ctx).read();
  const task=await saveGrowthTask(ctx.db,mentorPlanPayload(store,body.requestId,ctx,request.url));return json({saved:true,taskId:task.id,href:'/dashboard?company='+encodeURIComponent(ctx.company.id)+'&task='+encodeURIComponent(task.id)});
 }
 if(body.action&&body.action!=='ask')throw new MentorError('지원하지 않는 작업입니다.');
 if(!mentorConfiguration().ready)throw new MentorError('AI 멘토 연결을 준비하고 있습니다. 아래 인증 추천·지원사업·문서함은 바로 이용할 수 있습니다.',503);
 let backend;if(ctx.persisted)backend=documentBackend(ctx);else{const session=ephemeralFor(ctx);if(Date.now()-session.lastTurn<4000)throw new MentorError('잠시 후 질문을 보내 주세요.',429);session.lastTurn=Date.now();session.at=Date.now();backend=session.backend;}
 const actions=createMentorActions({context:ctx,readDocuments:async()=>{
  // Recheck company access for every tool call, including access removed during a turn.
  const current=await curationContext(ctx.db,ctx.company.id);const r=await current.db.from('documents').select('title,status,updated_at,metadata').eq('company_id',current.company.id).limit(40);if(r.error)throw new MentorError('회사 문서 목록을 확인하지 못했습니다.',503);return r.data||[];
 }});
 return json(await mentorTurn({body,context:ctx,backend,actions}));
 }catch(e){return fail(e);}}
