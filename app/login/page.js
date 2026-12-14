'use client';
import {useState,useEffect} from 'react';
export default function Login(){
  const [mode,setMode]=useState('login'),[f,setF]=useState({name:'',email:'',password:'',role:'founder'}),[err,setErr]=useState(''),[busy,setBusy]=useState(false);
  useEffect(()=>{if(new URLSearchParams(location.search).get('mode')==='signup')setMode('signup')},[]);
  const up=k=>e=>setF({...f,[k]:e.target.value});
  async function go(e){e.preventDefault();setBusy(true);setErr('');
    const r=await fetch('/api/auth/'+mode,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(f)});
    if(r.ok){location.href='/dashboard';return;}const j=await r.json().catch(()=>({}));setErr(j.error||'Something went wrong');setBusy(false);}
  return(<main className="login"><form onSubmit={go}><h1>{mode==='login'?'Sign in':'Create account'}</h1>
    {mode==='signup'&&<><label htmlFor="n">Name</label><input id="n" autoComplete="name" value={f.name} onChange={up('name')}/>
      <label htmlFor="r">I am a</label><select id="r" value={f.role} onChange={up('role')}><option value="founder">Founder</option><option value="funder">Funder</option><option value="both">Both</option></select></>}
    <label htmlFor="e">Email</label><input id="e" type="email" autoComplete="email" value={f.email} onChange={up('email')}/>
    <label htmlFor="p">Password</label><input id="p" type="password" autoComplete={mode==='login'?'current-password':'new-password'} value={f.password} onChange={up('password')}/>
    {err&&<p className="err" role="alert">{err}</p>}<button className="btn" disabled={busy}>{busy?'Please wait…':mode==='login'?'Sign in':'Create account'}</button>
    <button type="button" className="ghost" onClick={()=>{setMode(mode==='login'?'signup':'login');setErr('')}}>{mode==='login'?'New here? Create an account':'Have an account? Sign in'}</button></form></main>);}
