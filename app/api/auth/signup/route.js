import {NextResponse} from 'next/server';
import {q} from '../../../../lib/db';import {make,COOKIE,configured} from '../../../../lib/session';import {hash,bad} from '../../../../lib/server';
export const runtime='nodejs';
export async function POST(req){
  if(!configured())return bad('Server is not configured: set SESSION_SECRET (16+ characters).',503);
  const b=await req.json().catch(()=>({})),email=String(b.email||'').trim().toLowerCase(),name=String(b.name||'').trim().slice(0,60),pw=String(b.password||'');
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return bad('Enter a valid email');if(name.length<2)return bad('Enter your name');if(pw.length<8)return bad('Password needs 8+ characters');
  const role=['founder','funder','both'].includes(b.role)?b.role:'founder';let id;
  try{id=(await q('INSERT INTO users(email,name,pw,role) VALUES($1,$2,$3,$4) RETURNING id',[email,name,hash(pw),role])).rows[0].id;}
  catch(e){if(e.code==='23505')return bad('That email already has an account',409);return bad('Database is not available. Check DATABASE_URL.',503);}
  const res=NextResponse.json({ok:true});
  res.cookies.set(COOKIE,await make(id),{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:604800});return res;}
