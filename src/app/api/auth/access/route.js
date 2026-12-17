import {cookies} from 'next/headers';
import {createClient} from '../../../../utils/supabase/server';
import {readAuthAccess,AuthAccessError} from '../../../../lib/emailAuth.mjs';
export const dynamic='force-dynamic';
export async function GET(request){
 const headers={'Cache-Control':'private, no-store'};
 try{const access=await readAuthAccess(createClient(cookies()));if(new URL(request.url).searchParams.get('audience')==='admin'&&!access.admin)return Response.json({error:'관리자 권한이 있는 계정으로 로그인해 주세요.',admin:false},{status:403,headers});return Response.json(access,{headers});}
 catch(error){return Response.json({error:error instanceof AuthAccessError?error.message:'계정 권한을 확인하지 못했습니다.'},{status:error instanceof AuthAccessError?error.status:503,headers});}
}
