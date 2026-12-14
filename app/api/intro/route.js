import {q} from '../../../lib/db';import {currentUser,noauth,bad} from '../../../lib/server';
export const runtime='nodejs';
export async function GET(){const u=await currentUser();if(!u)return noauth();
  return Response.json({intros:(await q('SELECT i.id,i.message,i.created_at,l.name AS listing,u.name,u.email FROM intros i JOIN listings l ON l.id=i.listing_id JOIN users u ON u.id=i.from_user WHERE l.user_id=$1 ORDER BY i.id DESC LIMIT 50',[u.id])).rows});}
export async function POST(req){const u=await currentUser();if(!u)return noauth();
  const b=await req.json().catch(()=>({})),id=parseInt(b.listingId,10),msg=String(b.message||'').trim().slice(0,500);
  if(!id||msg.length<5)return bad('Write a short message (5+ characters)');
  const l=(await q('SELECT user_id FROM listings WHERE id=$1 AND active',[id])).rows[0];if(!l)return bad('Listing not found',404);if(l.user_id===u.id)return bad('That is your own listing');
  try{await q('INSERT INTO intros(from_user,listing_id,message) VALUES($1,$2,$3)',[u.id,id,msg]);}catch(e){if(e.code==='23505')return bad('You already requested this intro',409);throw e;}
  return Response.json({ok:true});}
