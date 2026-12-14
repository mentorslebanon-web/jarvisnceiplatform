import {q} from '../../../lib/db';import {currentUser,noauth} from '../../../lib/server';
export const runtime='nodejs';export const maxDuration=60;
async function hn(topic){
  try{const r=await fetch('https://hn.algolia.com/api/v1/search_by_date?tags=story&hitsPerPage=5&query='+encodeURIComponent(topic),{signal:AbortSignal.timeout(8000)});
    if(!r.ok)return [];return (await r.json()).hits.filter(h=>h.title&&(h.url||h.objectID)).map(h=>({title:h.title,url:h.url||'https://news.ycombinator.com/item?id='+h.objectID,points:h.points||0,date:h.created_at}));}catch(e){return [];}}
async function brief(topics){
  const base=process.env.LLM_BASE_URL;if(!base||!topics.length)return '';
  const text=topics.map(t=>t.topic+':\n'+t.items.map(i=>'- '+i.title).join('\n')).join('\n\n');
  try{const r=await fetch(base.replace(/\/$/,'')+'/chat/completions',{method:'POST',signal:AbortSignal.timeout(30000),headers:{'Content-Type':'application/json',...(process.env.LLM_API_KEY?{Authorization:'Bearer '+process.env.LLM_API_KEY}:{})},
    body:JSON.stringify({model:process.env.LLM_MODEL||'default',messages:[{role:'system',content:'Write a 3 bullet brief of these headlines. Use only the headlines given. Do not add facts or numbers that are not in them.'},{role:'user',content:text}]})});
    return r.ok?((await r.json()).choices?.[0]?.message?.content||'').slice(0,1200):'';}catch(e){return '';}}
export async function GET(req){const u=await currentUser();if(!u)return noauth();
  const topics=u.topics||[];if(!topics.length)return Response.json({topics:[],empty:true});
  const refresh=new URL(req.url).searchParams.get('refresh')==='1',day=new Date().toISOString().slice(0,10);
  if(!refresh){const c=(await q('SELECT body FROM digests WHERE user_id=$1 AND day=$2',[u.id,day])).rows[0];if(c&&JSON.stringify(c.body.topics.map(t=>t.topic))===JSON.stringify(topics))return Response.json(c.body);}
  const items=await Promise.all(topics.map(hn)),t=topics.map((topic,i)=>({topic,items:items[i]}));
  const body={day,topics:t,summary:await brief(t.filter(x=>x.items.length)),source:'Hacker News'};
  if(t.some(x=>x.items.length))await q('INSERT INTO digests(user_id,day,body) VALUES($1,$2,$3) ON CONFLICT(user_id,day) DO UPDATE SET body=EXCLUDED.body',[u.id,day,JSON.stringify(body)]);
  return Response.json(body);}
