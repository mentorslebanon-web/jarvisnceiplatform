import {NextResponse} from 'next/server';
import {COOKIE,read} from './lib/session';
export async function middleware(req){
  const P=req.nextUrl.pathname;if(P.startsWith('/api/auth/')||P==='/api/unsubscribe'||P.startsWith('/api/cron/')||P.startsWith('/api/admin/')||P.startsWith('/api/voice')||P==='/api/jarvis/ask'||P==='/api/inquiry') return NextResponse.next();
  if(await read(req.cookies.get(COOKIE)?.value)) return NextResponse.next();
  if(req.nextUrl.pathname.startsWith('/api/')) return NextResponse.json({error:'Not signed in'},{status:401});
  const to=new URL('/login',req.url);to.searchParams.set('next',P+req.nextUrl.search);return NextResponse.redirect(to);
}
export const config={matcher:['/dashboard/:path*','/api/:path*']};
