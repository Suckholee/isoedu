import {Suspense} from 'react';
import EmailAuthEntry from '../../components/EmailAuthEntry';
export const metadata={title:'회원가입 | 써티멘토',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
export default function SignupPage(){return <Suspense><EmailAuthEntry initialMode="signup"/></Suspense>;}
