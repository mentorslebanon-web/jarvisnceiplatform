import {cookies} from 'next/headers';
import {scryptSync,randomBytes,timingSafeEqual} from 'node:crypto';
import {COOKIE,read} from './session';
import {q} from './db';
export async function currentUser(){
  const id=await read(cookies().get(COOKIE)?.value);if(!id)return null;
  const r=await q('SELECT id,email,name,role,topics FROM users WHERE id=$1',[id]);return r.rows[0]||null;}
export const noauth=()=>Response.json({error:'Not signed in'},{status:401});
export const bad=(m,s=400)=>Response.json({error:m},{status:s});
export function hash(pw){const s=randomBytes(16).toString('hex');return s+':'+scryptSync(pw,s,64).toString('hex');}
export function check(pw,stored){const [s,h]=stored.split(':');const a=scryptSync(pw,s,64),b=Buffer.from(h,'hex');return a.length===b.length&&timingSafeEqual(a,b);}
