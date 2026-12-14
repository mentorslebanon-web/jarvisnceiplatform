import {q} from '../../../lib/db';import {currentUser,noauth,bad} from '../../../lib/server';
export const runtime='nodejs';
export async function PATCH(req){const u=await currentUser();if(!u)return noauth();
  const b=await req.json().catch(()=>({}));const topics=[...new Set((Array.isArray(b.topics)?b.topics:[]).map(t=>String(t).trim().slice(0,40)).filter(Boolean))].slice(0,8);
  await q('UPDATE users SET topics=$1 WHERE id=$2',[JSON.stringify(topics),u.id]);return Response.json({topics});}
