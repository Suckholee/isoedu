import {cookies} from 'next/headers';
import {createClient} from '../../../../utils/supabase/server';
import {SOCIAL_CONTEXT_COOKIE,socialReturnPath,socialMemberType} from '../../../../lib/socialAuth.mjs';
export const dynamic='force-dynamic';
export async function POST(request){
 const headers={'Cache-Control':'private, no-store'},url=new URL(request.url),origin=request.headers.get('origin');
 if(!origin||(origin!==url.origin&&origin!==url.protocol+'//'+request.headers.get('host')))return Response.json({error:'로그인 화면에서 다시 시도해 주세요.'},{status:403,headers});
 try{const raw=await request.text();if(Buffer.byteLength(raw)>2048)return Response.json({error:'로그인 요청을 확인해 주세요.'},{status:400,headers});const body=JSON.parse(raw);if(!body||typeof body!=='object'||Array.isArray(body))throw Error();
  const context={next:socialReturnPath(body.next,origin),memberType:socialMemberType(body.memberType),link:body.link===true};
  const jar=cookies();if(context.link){const db=createClient(jar),auth=db?await db.auth.getUser():null;if(auth?.error||!auth?.data?.user)return Response.json({error:'먼저 이메일 계정으로 로그인해 주세요.'},{status:401,headers});context.ownerId=auth.data.user.id;context.memberType=null;}
  const value=JSON.stringify(context);if(value.length>1400||encodeURIComponent(value).length>3500)throw Error();
  jar.set(SOCIAL_CONTEXT_COOKIE,value,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',maxAge:600,path:'/auth/callback'});
  return Response.json({ready:true},{headers});
 }catch{return Response.json({error:'로그인 연결 정보를 준비하지 못했습니다. 다시 시도해 주세요.'},{status:400,headers});}
}
