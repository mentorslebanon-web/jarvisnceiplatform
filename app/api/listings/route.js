import {q} from '../../../lib/db';import {currentUser,noauth,bad} from '../../../lib/server';import {clean} from '../../../lib/match';
export const runtime='nodejs';
export async function GET(){const u=await currentUser();if(!u)return noauth();
  return Response.json({listings:(await q('SELECT id,type,name,sectors,stage,region,lo,hi,body FROM listings WHERE user_id=$1 AND active ORDER BY id DESC',[u.id])).rows});}
export async function POST(req){const u=await currentUser();if(!u)return noauth();
  const c=clean(await req.json().catch(()=>null));if(c.error)return bad(c.error);
  if(+(await q('SELECT count(*) FROM listings WHERE user_id=$1 AND active',[u.id])).rows[0].count>=20)return bad('Listing limit reached (20)');
  const r=await q('INSERT INTO listings(user_id,type,name,sectors,stage,region,lo,hi,body) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id',[u.id,c.type,c.name,JSON.stringify(c.sectors),c.stage,c.region,c.lo,c.hi,c.body]);
  return Response.json({id:r.rows[0].id});}
export async function DELETE(req){const u=await currentUser();if(!u)return noauth();
  const id=parseInt(new URL(req.url).searchParams.get('id'),10);if(!id)return bad('Missing id');
  await q('UPDATE listings SET active=FALSE WHERE id=$1 AND user_id=$2',[id,u.id]);return Response.json({ok:true});}
