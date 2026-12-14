export const runtime='nodejs';export const maxDuration=60;
const SYSTEM='You are the NceiLebanon assistant. Be concise and practical.';
export async function POST(req){
  const base=process.env.LLM_BASE_URL;
  if(!base) return Response.json({error:'No model endpoint configured. Set LLM_BASE_URL (and LLM_API_KEY, LLM_MODEL) in your Vercel project settings.'},{status:503});
  const body=await req.json().catch(()=>null);
  const msgs=Array.isArray(body?.messages)?body.messages.slice(-20).filter(m=>['user','assistant'].includes(m.role)&&typeof m.content==='string').map(m=>({role:m.role,content:m.content.slice(0,8000)})):[];
  if(!msgs.length) return Response.json({error:'No messages'},{status:400});
  let up;
  try{
    up=await fetch(base.replace(/\/$/,'')+'/chat/completions',{method:'POST',signal:AbortSignal.timeout(55000),
      headers:{'Content-Type':'application/json',...(process.env.LLM_API_KEY?{Authorization:'Bearer '+process.env.LLM_API_KEY}:{})},
      body:JSON.stringify({model:process.env.LLM_MODEL||'default',stream:true,messages:[{role:'system',content:SYSTEM},...msgs]})});
  }catch(e){return Response.json({error:'Could not reach the model endpoint.'},{status:502});}
  if(!up.ok||!up.body) return Response.json({error:'Model endpoint returned '+up.status},{status:502});
  return new Response(up.body,{headers:{'Content-Type':'text/event-stream','Cache-Control':'no-store'}});
}
