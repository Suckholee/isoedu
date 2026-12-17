import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { createClient } from '../../../utils/supabase/server';
import { SOCIAL_CONTEXT_COOKIE,parseSocialContext,completeSocialSession,socialReturnPath } from '../../../lib/socialAuth.mjs';

export async function GET(request) {
  const url = new URL(request.url);
  const jar=cookies(),context=parseSocialContext(jar.get(SOCIAL_CONTEXT_COOKIE)?.value,url.origin)||{next:socialReturnPath(url.searchParams.get('next'),url.origin)};
  jar.set(SOCIAL_CONTEXT_COOKIE,'',{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',maxAge:0,path:'/auth/callback'});
  const code = url.searchParams.get('code');
  if (code && !url.searchParams.has('error')) {
    try {
      const client = createClient(jar);
      if (client) {
        const result=await completeSocialSession(client,code,context,url.origin);
        if (result.success) {
          // Authentication succeeded even if the optional audit write fails.
          try { await client.rpc('record_auth_event', { event_type: 'LOGIN' }); } catch { /* Optional audit only. */ }
          const response = NextResponse.redirect(new URL(result.next, url.origin));
          response.headers.set('Cache-Control', 'no-store');
          return response;
        }
      }
    } catch { /* Never include provider codes, tokens or raw errors in the URL. */ }
  }
  const response = NextResponse.redirect(new URL('/auth/error', url.origin));
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
