import {NextResponse} from 'next/server';
import {q} from '../../../../lib/db';import {make,COOKIE,configured} from '../../../../lib/session';import {check,bad} from '../../../../lib/server';
export const runtime='nodejs';
const tries=globalThis._jctries||(globalThis._jctries=new Map());
export async function POST(req){
  if(!configured())return bad('Server is not configured: set SESSION_SECRET (16+ characters).',503);
  const b=await req.json().catch(()=>({})),email=String(b.email||'').trim().toLowerCase(),k=email+'|'+(req.headers.get('x-forwarded-for')||''),now=Date.now();
  const t=(tries.get(k)||[]).filter(x=>now-x<6e5);if(t.length>=8)return bad('Too many attempts. Try again in a few minutes.',429);
  let u;try{u=(await q('SELECT id,pw FROM users WHERE email=$1',[email])).rows[0];}catch(e){return bad('Database is not available. Check DATABASE_URL.',503);}
  if(!u||!check(String(b.password||''),u.pw)){tries.set(k,[...t,now]);return bad('Wrong email or password',401);}
  const res=NextResponse.json({ok:true});
  res.cookies.set(COOKIE,await make(u.id),{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:604800});return res;}
