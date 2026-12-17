import {Suspense} from 'react';
import EmailAuthEntry from '../../components/EmailAuthEntry';
export const metadata={title:'회원 로그인 | 써티멘토',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
export default function LoginPage(){return <Suspense><EmailAuthEntry/></Suspense>;}
