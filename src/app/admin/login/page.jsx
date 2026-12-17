import {Suspense} from 'react';
import EmailAuthEntry from '../../../components/EmailAuthEntry';
export const metadata={title:'관리자 로그인 | 써티멘토',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
export default function AdminLoginPage(){return <Suspense><EmailAuthEntry adminOnly/></Suspense>;}
