import {ArrowUpRight} from 'lucide-react';
import {programBrief, safePublicUrl} from '../lib/publicPrograms.mjs';
import {programPeriod} from '../lib/programCalendar.mjs';
import styles from './PublicPrograms.module.css';

export default function ProgramBrief({program}) {
 const {agency,target,benefit,method}=programBrief(program);
 const {start,end}=programPeriod(program);
 const confirm='공식 공고에서 확인해 주세요.';
 return <>
  <dl className={styles.summaryMeta}>
   <div><dt>신청 기간</dt><dd>{start||'시작일 미확인'} ~ {end||'마감일 미확인'} {end&&program.deadlineTime}</dd></div>
   <div><dt>{agency?'담당 기관':'공고 출처'}</dt><dd>{agency||program.sourceName||'미확인'}</dd></div>
  </dl>
  <section className={styles.brief} aria-label="공고 핵심 요약">
   <h3>공고 한눈에 보기</h3>
   <dl>
    <div><dt>누가 신청할 수 있나요?</dt><dd>{target||confirm}</dd></div>
    <div><dt>어떤 지원을 받나요?</dt><dd>{benefit||confirm}</dd></div>
    <div><dt>어떻게 신청하나요?</dt><dd>{method||confirm}</dd></div>
   </dl>
   {safePublicUrl(program.sourceUrl)&&<a className={styles.sourceLink} href={safePublicUrl(program.sourceUrl)} target="_blank" rel="noopener noreferrer">공식 공고 원문 열기 <ArrowUpRight size={15}/></a>}
  </section>
 </>;
}
