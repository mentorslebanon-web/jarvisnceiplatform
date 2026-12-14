import {q} from '../../../lib/db';import {currentUser,noauth,bad} from '../../../lib/server';import {score,PAIR} from '../../../lib/match';
export const runtime='nodejs';
export async function GET(req){const u=await currentUser();if(!u)return noauth();
  const id=parseInt(new URL(req.url).searchParams.get('listing'),10);
  const me=(await q('SELECT * FROM listings WHERE id=$1 AND user_id=$2 AND active',[id,u.id])).rows[0];if(!me)return bad('Listing not found',404);
  const rows=(await q('SELECT id,type,name,sectors,stage,region,lo,hi,body FROM listings WHERE type=$1 AND active AND user_id<>$2 ORDER BY id DESC LIMIT 500',[PAIR[me.type],u.id])).rows;
  const out=rows.map(r=>({...r,...score(me,r)})).filter(r=>r.score>0).sort((a,b)=>b.score-a.score).slice(0,10);
  return Response.json({matches:out});}
