'use client';
import {useState,useEffect,useCallback} from 'react';
import {TYPES,SECT,REGS,STG,PAIR} from '../lib/match';
const api=async(u,o)=>{const r=await fetch(u,o);const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Request failed');return j};
const post=(u,b)=>api(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
export default function Market({user}){
  const [mine,setMine]=useState([]),[inbox,setInbox]=useState([]),[res,setRes]=useState(null),[intro,setIntro]=useState(null),[err,setErr]=useState(''),[ok,setOk]=useState('');
  const [f,setF]=useState({type:user.role==='funder'?'funder':'raise',name:'',sectors:[],stage:'Seed',region:'Global',lo:'',hi:'',body:''});
  const load=useCallback(async()=>{try{const [a,b]=await Promise.all([api('/api/listings'),api('/api/intro')]);setMine(a.listings);setInbox(b.intros)}catch(e){setErr(e.message)}},[]);
  useEffect(()=>{load()},[load]);
  const set=k=>e=>setF({...f,[k]:e.target.value});
  const tog=s=>setF({...f,sectors:f.sectors.includes(s)?f.sectors.filter(x=>x!==s):[...f.sectors,s].slice(0,5)});
  async function add(e){e.preventDefault();setErr('');setOk('');try{await post('/api/listings',f);setF({...f,name:'',body:'',lo:'',hi:''});load()}catch(x){setErr(x.message)}}
  async function find(l){setErr('');try{setRes({l,m:(await api('/api/matches?listing='+l.id)).matches})}catch(x){setErr(x.message)}}
  async function sendIntro(){try{await post('/api/intro',{listingId:intro.id,message:intro.msg});setOk('Intro sent. They will see your name and email.');setIntro(null)}catch(x){setErr(x.message)}}
  const amt=['raise','repo'].includes(f.type)?'Amount (USD thousands)':'Range (USD thousands)';
  return(<section className="two">
    <div><h3>Add a listing</h3>
      <form className="form" onSubmit={add}>
        <label>Type<select value={f.type} onChange={set('type')}>{Object.entries(TYPES).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
        <label>Name<input value={f.name} onChange={set('name')} maxLength={80}/></label>
        <div><label>Sectors</label><div className="chiprow">{SECT.map(s=><button type="button" key={s} className="chip" aria-pressed={f.sectors.includes(s)} onClick={()=>tog(s)}>{s}</button>)}</div></div>
        {(f.type==='raise'||f.type==='funder')&&<label>Stage<select value={f.stage} onChange={set('stage')}>{STG.map(s=><option key={s}>{s}</option>)}</select></label>}
        <label>Region<select value={f.region} onChange={set('region')}>{REGS.map(s=><option key={s}>{s}</option>)}</select></label>
        <label>{amt}<span className="dual"><input inputMode="numeric" value={f.lo} onChange={set('lo')} placeholder="min"/><input inputMode="numeric" value={f.hi} onChange={set('hi')} placeholder="max (optional)"/></span></label>
        <label>What you do or need<textarea rows={3} value={f.body} onChange={set('body')} maxLength={600} style={{resize:'vertical'}}/></label>
        <button className="btn">Publish listing</button></form>
      {err&&<p className="err" role="alert">{err}</p>}{ok&&<p className="note">{ok}</p>}
      <h3>Intro requests to you</h3>{inbox.length?inbox.map(i=><div className="row" key={i.id}><b>{i.name}</b> <span className="tag">about {i.listing}</span><p>{i.message}</p><code>{i.email}</code></div>):<p className="meta">None yet.</p>}</div>
    <div><h3>Your listings</h3>{mine.length?mine.map(l=><div className="row" key={l.id}><b>{l.name}</b><span className="tag">{TYPES[l.type]} · {l.region}</span><p>{l.body}</p>
        <button className="ghost" onClick={()=>find(l)}>Find {TYPES[PAIR[l.type]].toLowerCase()}s</button> <button className="ghost" onClick={async()=>{await api('/api/listings?id='+l.id,{method:'DELETE'});if(res?.l.id===l.id)setRes(null);load()}}>Remove</button></div>):<p className="meta">No listings yet. Add one to see matches.</p>}
      {res&&<><h3>Matches for {res.l.name}</h3>{res.m.length?res.m.map(m=><article className="card" key={m.id}><div className="hd"><div><b>{m.name}</b><span className="tag">{TYPES[m.type]} · {m.region}</span></div><div className="sc">{m.score}<small>of 100</small></div></div>
        <div className="mbar" role="img" aria-label={'Match score '+m.score}><i style={{width:m.score+'%'}}/></div><p>{m.body}</p><div className="why">{m.why.map(w=><span key={w}>{w}</span>)}</div>
        {intro?.id===m.id?<div className="bar"><input value={intro.msg} onChange={e=>setIntro({...intro,msg:e.target.value})} placeholder="A short note about why you are a fit" aria-label="Intro message"/><button className="btn" onClick={sendIntro}>Send</button></div>:<button className="ghost" onClick={()=>setIntro({id:m.id,msg:''})}>Request intro</button>}</article>):<p className="meta">No counterpart listings yet. As more people join, matches will appear.</p>}</>}</div></section>);}
