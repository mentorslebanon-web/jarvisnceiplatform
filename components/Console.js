'use client';
import {useState,useMemo,useRef,useEffect} from 'react';
import Digest from './Digest';import Market from './Market';
const TABS=['Digest','Matcher','Chat','Catalogue','Planner','Commands'];
export default function Console({data,model,ready,user}){
  const [tab,setTab]=useState('Digest');
  async function out(){await fetch('/api/logout',{method:'POST'});location.href='/login';}
  return(<div className="app"><header className="top"><b>NceiLebanon</b>
    <div className="tabs" role="tablist">{TABS.map(t=><button key={t} role="tab" aria-selected={tab===t} onClick={()=>setTab(t)}>{t}</button>)}</div>
    <span className="meta who">{user.name}</span><button className="ghost" onClick={out}>Sign out</button></header>
    <main className="pane">{tab==='Digest'&&<Digest initial={user.topics}/>}{tab==='Matcher'&&<Market user={user}/>}{tab==='Chat'&&<Chat model={model} ready={ready}/>}{tab==='Catalogue'&&<Catalogue items={data.catalog}/>}{tab==='Planner'&&<Planner d={data}/>}{tab==='Commands'&&<Commands cli={data.cli} extras={data.extras}/>}</main></div>);}
function Copy({text}){const [ok,set]=useState(false);return <button className="cp" onClick={async()=>{try{await navigator.clipboard.writeText(text);set(true);setTimeout(()=>set(false),1400)}catch(e){}}}>{ok?'Copied':'Copy'}</button>;}
function Chat({model,ready}){
  const [msgs,setMsgs]=useState([]),[text,setText]=useState(''),[busy,setBusy]=useState(false),end=useRef(null);
  useEffect(()=>{end.current?.scrollIntoView({block:'end'})},[msgs]);
  async function send(e){e.preventDefault();const t=text.trim();if(!t||busy)return;
    const next=[...msgs,{role:'user',content:t}];setMsgs([...next,{role:'assistant',content:''}]);setText('');setBusy(true);
    const set=c=>setMsgs(m=>[...m.slice(0,-1),{role:'assistant',content:c}]);
    try{const r=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:next})});
      if(!r.ok){const j=await r.json().catch(()=>({}));set('⚠ '+(j.error||'Request failed'));setBusy(false);return;}
      const rd=r.body.getReader(),dec=new TextDecoder();let buf='',acc='';
      for(;;){const {done,value}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});const lines=buf.split('\n');buf=lines.pop();
        for(const l of lines){if(!l.startsWith('data:'))continue;const p=l.slice(5).trim();if(p==='[DONE]')continue;
          try{const c=JSON.parse(p).choices?.[0]?.delta?.content;if(c){acc+=c;set(acc);}}catch(e){}}}
      if(!acc)set('(empty reply)');
    }catch(err){set('⚠ Connection lost')}setBusy(false);}
  return(<section className="chat">{!ready&&<p className="note">No model endpoint yet. Add <code>LLM_BASE_URL</code> in your Vercel environment variables to enable chat.</p>}
    <div className="log" aria-live="polite">{msgs.length===0&&<p className="empty">Ask anything{model&&<> — talking to <code>{model}</code></>}.</p>}
      {msgs.map((m,i)=><div key={i} className={'msg '+m.role}><span>{m.role==='user'?'You':'Assistant'}</span><p>{m.content||'…'}</p></div>)}<div ref={end}/></div>
    <form onSubmit={send}><textarea value={text} onChange={e=>setText(e.target.value)} rows={2} placeholder="Message the assistant" aria-label="Message" onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){send(e)}}}/><button className="btn" disabled={busy||!text.trim()}>{busy?'…':'Send'}</button></form></section>);}
function Catalogue({items}){
  const [q,setQ]=useState(''),[c,setC]=useState('All'),[lim,setLim]=useState(60);
  const cats=useMemo(()=>['All',...new Set(items.map(i=>i.c))],[items]);
  const r=useMemo(()=>{const t=q.toLowerCase().split(/\s+/).filter(Boolean);return items.filter(i=>(c==='All'||i.c===c)&&t.every(w=>(i.n+' '+i.d+' '+i.c).toLowerCase().includes(w)))},[items,q,c]);
  return(<section><div className="bar"><input value={q} onChange={e=>{setQ(e.target.value);setLim(60)}} placeholder="Search agents, tools, connectors…" aria-label="Search"/>
    <select value={c} onChange={e=>{setC(e.target.value);setLim(60)}} aria-label="Category">{cats.map(x=><option key={x}>{x}</option>)}</select></div>
    <p className="meta">{r.length} result{r.length===1?'':'s'}</p>
    {r.slice(0,lim).map(i=><article className="row" key={i.c+i.p}><div><b>{i.n}</b><span className="tag">{i.c}</span></div><p>{i.d||'No description in source.'}</p><code>{i.p}</code>{i.x&&<code> · uv sync --extra {i.x}</code>}</article>)}
    {r.length>lim&&<button className="ghost" onClick={()=>setLim(lim+60)}>Show more</button>}</section>);}
function Planner({d}){
  const [preset,setPreset]=useState(d.presets[0].id),[target,setTarget]=useState(Object.keys(d.targets)[0]);
  const [eng,setEng]=useState(''),[mod,setMod]=useState(''),[turns,setTurns]=useState(''),[tools,setTools]=useState('');
  const p=d.presets.find(x=>x.id===preset);
  const E=eng||p.engine||'ollama',M=mod||p.model,A=p.agent||'simple',N=turns||p.turns||10,T=tools||p.tools||'';
  const toml=['[engine]',`default = "${E}"`,'','[intelligence]',`default_model = "${M}"`,'','[agent]',`default_agent = "${A}"`,`max_turns = ${N}`,T?`tools = "${T}"`:'# no tools selected','','[tools.storage]','default_backend = "sqlite"'].join('\n');
  const steps=d.targets[target].map(([w,c])=>[w,c.replace('{preset}',preset).replace('{model}',M)]);
  return(<section className="plan"><div className="form">
    <label>Preset<select value={preset} onChange={e=>setPreset(e.target.value)}>{d.presets.map(x=><option key={x.id}>{x.id}</option>)}</select></label>
    <p className="meta">{p.summary}</p>
    <label>Deployment target<select value={target} onChange={e=>setTarget(e.target.value)}>{Object.keys(d.targets).map(x=><option key={x}>{x}</option>)}</select></label>
    <label>Engine override<select value={eng} onChange={e=>setEng(e.target.value)}><option value="">(preset: {p.engine||'ollama'})</option>{d.engines.map(x=><option key={x}>{x}</option>)}</select></label>
    <label>Model override<input value={mod} onChange={e=>setMod(e.target.value)} placeholder={p.model}/></label>
    <label>Max turns<input value={turns} onChange={e=>setTurns(e.target.value.replace(/\D/g,''))} placeholder={String(p.turns||10)}/></label>
    <label>Tools override<input value={tools} onChange={e=>setTools(e.target.value)} placeholder={p.tools||'none'}/></label></div>
    <div><h3>config.toml <Copy text={toml}/></h3><pre>{toml}</pre>
      <h3>Steps</h3><ol>{steps.map(([w,c],i)=><li key={i}><span>{w}</span><pre>{c}</pre><Copy text={c}/></li>)}</ol>
      {target.includes('Docker')&&E!=='ollama'&&<p className="note">The Docker pull step assumes Ollama. Configure your selected engine separately.</p>}</div></section>);}
function Commands({cli,extras}){return(<section className="two"><div><h3>jarvis commands</h3>{cli.map(c=><div className="row" key={c.n}><b>jarvis {c.n}</b><p>{c.d}</p></div>)}</div>
  <div><h3>Install extras</h3>{extras.map(x=><div className="row" key={x.n}><b>{x.n}</b><p>{x.p}</p><code>uv sync --extra {x.n}</code></div>)}</div></section>);}
