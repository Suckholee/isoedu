import {monthKey,programSnapshot} from './publicPrograms.mjs';
import {taskToday} from './workTaskDates.mjs';
import {validDate} from './programCalendar.mjs';
export function governmentViewState(search,now=new Date()){
 const p=new URLSearchParams(search),today=taskToday(now);return {query:p.get('q')||'',category:['CENTRAL','LOCAL','PRIVATE'].includes(p.get('category'))?p.get('category'):'ALL',month:monthKey(p.get('month'),today.slice(0,7)),day:validDate(p.get('day')),program:p.get('program')||'',source:p.get('source')==='reference'?'reference':'collected'};
}
export function governmentViewSearch(search,patch){
 const p=new URLSearchParams(search);for(const [key,value] of Object.entries(patch)){if(!['q','category','month','day','program','source'].includes(key))continue;if(value==null||value===''||value==='ALL'||value==='collected')p.delete(key);else p.set(key,String(value));}return p.toString();
}
export function programPreparationFields(program){
 if(!program)return {documents:[],notes:''};const snapshot=programSnapshot(program,'prepare');
 return {documents:snapshot.requiredDocuments.filter(name=>!['별도 제출서류 없음','없음','해당 없음'].includes(name.trim())),notes:[`연결 공고: ${snapshot.title}`,`공고 ID: ${snapshot.id}`,snapshot.sourceUrl?`원문: ${snapshot.sourceUrl}`:'원문 주소 미확인',`분석 범위: ${program.analysis?.reviewStatus==='complete'?'첨부 분석 완료 · 회사별 자격 별도 확인':program.analysis?'일부 미확인':'상세 검토 필요'}`,'기업의 실제 사실과 최신 모집공고·양식을 확인한 뒤 작성합니다.'].join('\n')};
}
