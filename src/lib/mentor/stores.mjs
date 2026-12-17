import {randomUUID} from 'node:crypto';
import {MentorError,mentorRecordId} from './model.mjs';

const fresh=()=>({revision:0,state:{},blobs:{},messages:[],receipts:{}});
const own=(o,k)=>Object.hasOwn(o,k)?o[k]:null;
const clone=x=>JSON.parse(JSON.stringify(x));
export function memoryBackend(){let value=fresh();return {read:async()=>clone(value),cas:async(revision,next)=>{if(revision!==value.revision)return false;value=clone({...next,revision:revision+1});return true;}};}
function checked(r){if(r.error)throw new MentorError('대화 저장소 연결을 확인해 주세요. 입력은 유지됩니다.',503);return r.data;}
export function documentBackend(ctx){
 const id=mentorRecordId(ctx.user.id,ctx.company.id);let cached,loading;
 const accept=r=>{if(r.error){cached=undefined;return checked(r);}if(!r.data){cached=undefined;return false;}return true;};
 return {
  // One backend lives for one HTTP request. Reuse its snapshot; every write still performs database CAS/RLS.
  async read(){if(cached!==undefined)return clone(cached);if(!loading)loading=(async()=>{const row=checked(await ctx.db.from('documents').select('id,company_id,metadata').eq('id',id).eq('company_id',ctx.company.id).maybeSingle());if(!row)return cached=fresh();const data=row.metadata?.mentor;if(row.metadata?.kind!=='main-mentor'||data?.actorId!==ctx.user.id||data?.companyId!==ctx.company.id)throw new MentorError('대화의 회사·계정 연결을 확인해 주세요.',409);return cached=clone(data);})().finally(()=>{loading=null;});return clone(await loading);},
  async cas(revision,next){
   if(!ctx.canEdit)throw new MentorError('이 회사의 기록 저장 권한이 없습니다.',403);
   const metadata={kind:'main-mentor',mentor:{...next,revision:revision+1,actorId:ctx.user.id,companyId:ctx.company.id}};
   if(Buffer.byteLength(JSON.stringify(metadata))>4000000)throw new MentorError('대화 저장 한도에 도달했습니다. 다른 준비 업무에서 이어가 주세요.',413);
   const payload={metadata,updated_at:new Date().toISOString()};
   if(revision===0){const r=await ctx.db.from('documents').insert({...payload,id,company_id:ctx.company.id,title:'AI 멘토 · 준비 상담',code:'MAIN-MENTOR',certification_code:'ISO_9001',hierarchy_level:'LEVEL_1',status:'DRAFT',summary:'회사별 준비 상담 기록. 공식 인증·신청 결과 아님.',content_draft:''}).select('id').maybeSingle();if(r.error?.code==='23505'){cached=undefined;return false;}if(!accept(r))return false;cached=clone(metadata.mentor);return true;}
   const r=await ctx.db.from('documents').update(payload).eq('id',id).eq('company_id',ctx.company.id).eq('metadata->mentor->>revision',String(revision)).select('id').maybeSingle();if(!accept(r))return false;cached=clone(metadata.mentor);return true;
  },
 };
}
export function createMentorStores(backend){
 const mutate=async fn=>{const current=await backend.read(),next=clone(current),result=fn(next,current);if(result?.conflict)return {type:'conflict'};if(!await backend.cas(current.revision,next))return {type:'conflict'};return result;};
 const state={kind:'state',async get(key){const s=await backend.read();return own(s.state,key);},async list(prefix,options={}){const s=await backend.read();let keys=Object.keys(s.state).filter(k=>k.startsWith(prefix)&&(!options.start||Buffer.compare(Buffer.from(k),Buffer.from(options.start))>=0)).sort((a,b)=>Buffer.compare(Buffer.from(a),Buffer.from(b)));if(options.reverse)keys.reverse();if(options.cursor){const i=keys.indexOf(options.cursor);if(i<0)throw new MentorError('대화 목록 위치를 확인해 주세요.');keys=keys.slice(i+1);}const selected=keys.slice(0,Math.min(options.limit||128,128));return {entries:selected.map(key=>({key,value:s.state[key].value})),...(keys.length>selected.length?{nextCursor:selected.at(-1)}:{})};},async commit(ops,condition){if(!ops.length||new Set(ops.map(x=>x.key)).size!==ops.length)throw new MentorError('저장 묶음을 확인해 주세요.');return mutate(next=>{const observed=own(next.state,condition.key);if((observed?.version??null)!==condition.version)return {conflict:true};for(const op of ops){if(op.type==='delete')delete next.state[op.key];else Object.defineProperty(next.state,op.key,{value:{value:op.value,version:randomUUID()},enumerable:true,writable:true,configurable:true});}return {type:'committed',version:own(next.state,condition.key)?.version??null};});}};
 const blob={kind:'blob',async get(key){const s=await backend.read(),value=own(s.blobs,key);return value===null?null:new Uint8Array(Buffer.from(value,'base64'));},async put(key,bytes){const r=await mutate(next=>{Object.defineProperty(next.blobs,key,{value:Buffer.from(bytes).toString('base64'),enumerable:true,writable:true,configurable:true});return true;});if(r?.type==='conflict')throw new MentorError('다른 대화가 저장 중입니다. 잠시 후 같은 요청을 다시 시도해 주세요.',409);},async delete(key){const r=await mutate(next=>{delete next.blobs[key];return true;});if(r?.type==='conflict')throw new MentorError('대화 저장이 겹쳤습니다.',409);},async list(prefix,cursor){const s=await backend.read();let keys=Object.keys(s.blobs).filter(k=>k.startsWith(prefix)).sort((a,b)=>Buffer.compare(Buffer.from(a),Buffer.from(b)));if(cursor){const i=keys.indexOf(cursor);if(i<0)throw new MentorError('대화 목록 위치를 확인해 주세요.');keys=keys.slice(i+1);}const selected=keys.slice(0,128);return {entries:selected.map(key=>({key,size:Buffer.from(s.blobs[key],'base64').length})),...(keys.length>selected.length?{nextCursor:selected.at(-1)}:{})};}};
 return {adapters:[state,blob],mutate,backend};
}

export async function savedMentorPlans(ctx,store){
 if(!ctx.company||!ctx.user||!store)return {};
 const pairs=Object.entries(store.receipts||{}).filter(([,r])=>r?.status==='completed').map(([requestId])=>[requestId,mentorRecordId(ctx.user.id,ctx.company.id+'/'+requestId)]);
 if(!pairs.length)return {};
 const data=checked(await ctx.db.from('work_tasks').select('id').eq('company_id',ctx.company.id).eq('created_by',ctx.user.id).in('id',pairs.map(([,id])=>id)));
 const ids=new Set((data||[]).map(r=>r.id));return Object.fromEntries(pairs.filter(([,id])=>ids.has(id)));
}
