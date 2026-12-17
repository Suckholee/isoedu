'use client';
import {useEffect,useState} from 'react';
import {X} from 'lucide-react';
import ModalLayer from './ui/ModalLayer';
import EmailAuthForm from './EmailAuthForm';
import {useAuth} from '../context/AuthContext';
export default function AuthModal({isOpen,onClose,initialMode='login',initialCompanyName='',adminOnly=false,socialNext}){
 const {user,profile,isLoading}=useAuth(),[completed,setCompleted]=useState(false);
 useEffect(()=>{if(!isOpen)setCompleted(false);},[isOpen]);
 useEffect(()=>{if(completed&&user&&profile?.id===user.id&&!isLoading)onClose();},[completed,user?.id,profile?.id,isLoading,onClose]);
 if(!isOpen)return null;
 return <ModalLayer onClose={onClose} className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4"><div role="dialog" aria-modal="true" aria-label={adminOnly?'관리자 로그인':'회원 로그인·가입'} className="relative w-full max-w-md max-h-[calc(100dvh-32px)] overflow-y-auto rounded-[20px] shadow-2xl"><button type="button" aria-label="닫기" onClick={onClose} className="absolute right-3 top-3 p-2 rounded-full text-slate-500 z-10"><X size={18}/></button><EmailAuthForm socialNext={socialNext} initialMode={initialMode} initialCompanyName={initialCompanyName} adminOnly={adminOnly} onComplete={r=>{if(!r.needsConfirmation)setCompleted(true);}}/></div></ModalLayer>;
}
