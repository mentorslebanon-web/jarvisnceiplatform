'use client';
import {useState,useEffect,useCallback} from 'react';
const IDEAS=['AI funding','fintech','climate tech','developer tools','open source','seed round'];
export default function Digest({initial}){
  const [topics,setTopics]=useState(initial||[]),[txt,setTxt]=useState(''),[d,setD]=useState(null),[busy,setBusy]=useState(false),[msg,setMsg]=useState('');
  const load=useCallback(async(refresh)=>{setBusy(true);setMsg('');try{const r=await fetch('/api/digest'+(refresh?'?refresh=1':''));const j=await r.json();if(!r.ok)throw new Error(j.error);setD(j)}catch(e){setMsg(e.message||'Could not load')}setBusy(false)},[]);
  useEffect(()=>{if((initial||[]).length)load(false)},[initial,load]);
  const add=t=>{t=t.trim();if(t&&!topics.includes(t)&&topics.length<8)setTopics([...topics,t]);setTxt('')};
  async function save(){setMsg('');const r=await fetch('/api/me',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({topics})});if(r.ok){await load(true)}else setMsg('Could not save topics')}
  return(<section><h3>Your topics</h3><p className="meta">Pick up to 8 things to follow. Items come from Hacker News and link to their sources.</p>
    <div className="chiprow">{topics.map(t=><button key={t} className="chip" onClick={()=>setTopics(topics.filter(x=>x!==t))} title="Remove">{t} ×</button>)}</div>
    <div className="bar"><input value={txt} onChange={e=>setTxt(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();add(txt)}}} placeholder="Add a topic and press Enter" aria-label="Add a topic"/><button className="btn" onClick={save} disabled={busy}>{busy?'…':'Save and build digest'}</button></div>
    <div className="chiprow">{IDEAS.filter(i=>!topics.includes(i)).map(i=><button key={i} className="chip ghosty" onClick={()=>add(i)}>+ {i}</button>)}</div>
    {msg&&<p className="err" role="alert">{msg}</p>}
    {d?.empty&&<p className="empty">Add a topic to get your first digest.</p>}
    {d?.summary&&<div className="brief"><b>Brief</b><p>{d.summary}</p></div>}
    {d?.topics?.map(t=><div key={t.topic}><h3>{t.topic}</h3>{t.items.length?t.items.map(i=><div className="row" key={i.url}><a href={i.url} target="_blank" rel="noopener noreferrer"><b>{i.title}</b></a><p>{new Date(i.date).toLocaleDateString()} · {i.points} points</p></div>):<p className="meta">Nothing recent found.</p>}</div>)}
    {d&&!d.empty&&<p className="meta">Source: {d.source}. Email delivery is not switched on yet.</p>}</section>);}
