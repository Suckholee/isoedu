'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { CERTIFICATIONS, preparationDocuments } from '../lib/curation/catalog.mjs';
import { certificationApplication } from '../lib/curation/application.mjs';
import { platformHref } from '../lib/platformRoutes.mjs';
import styles from './EnterpriseWorkspace.module.css';

export default function CertificationApplication({ company }) {
  const router = useRouter();
  const search = useSearchParams();
  const selected = CERTIFICATIONS.find(item => item.id === search.get('applicationCertification'));
  const application = certificationApplication(selected?.id);
  const documents = selected ? preparationDocuments(selected.id) : [];

  return <section className={styles.page}>
    <header className={styles.header}>
      <div>
        <h1>인증 신청</h1>
        <p className={styles.subtitle}>{company?.name && `${company.name} · `}인증을 선택해 준비 서류와 공식 신청 방법을 확인하세요.</p>
      </div>
    </header>

    <div className={styles.card}>
      <div className={styles.row}>
        <div className={styles.field}>
          <label htmlFor="application-certification" className="mb-1 block">신청할 인증</label>
          <select id="application-certification" className={`${styles.button} max-w-full`} value={selected?.id ?? ''}
            onChange={event => router.replace(platformHref('certification_application', search, {
              applicationCertification: event.target.value,
            }), { scroll: false })}>
            <option value="">인증 유형을 선택하세요</option>
            {CERTIFICATIONS.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
        <Link className={styles.link} href={platformHref('curation', search)}>우리 회사 인증 추천 보기 <ArrowRight size={14} className="inline" aria-hidden="true" /></Link>
      </div>
    </div>

    {selected && <>
      <section className={styles.card} aria-labelledby="application-documents-title">
        <h2 id="application-documents-title">{selected.name} 준비 서류</h2>
        {documents.length > 0 && <ul className="mb-3 ml-4 list-disc space-y-1 text-sm">
          {documents.map(document => <li key={document.key}>{document.title}{document.conditional && ' (해당 시)'}</li>)}
        </ul>}
        <p className={styles.note}>최종 제출 서류와 양식은 신청할 기관의 최신 안내에서 확인하세요.</p>
        <Link className={styles.button} href={platformHref('certification_library', '', { guide: selected.id })}>인증 가이드 보기 <ArrowRight size={14} aria-hidden="true" /></Link>
      </section>

      {application && <section className={styles.card} aria-labelledby="application-channel-title">
        <h2 id="application-channel-title">공식 신청 방법</h2>
        <p className={`${styles.note} mb-3`}>{application.instructions}</p>
        <a className={`${styles.button} ${styles.primary}`} href={application.url} target="_blank" rel="noreferrer">
          {application.action} <ExternalLink size={14} aria-hidden="true" />
        </a>
      </section>}
    </>}

    <section className={styles.card} aria-labelledby="application-help-title">
      <h2 id="application-help-title">준비를 도와줄 전문가</h2>
      <p className={`${styles.note} mb-3`}>파트너스에서 전문가의 공개 프로필과 전문 분야를 확인하세요.</p>
      <Link className={styles.button} href="/people" target="_blank" rel="noreferrer">전문가 찾기 <ExternalLink size={14} aria-hidden="true" /></Link>
    </section>
  </section>;
}
