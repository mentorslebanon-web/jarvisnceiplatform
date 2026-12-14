'use client';
import {useEffect,useRef,useState} from 'react';
const KINDS=[['founders','#bcc0ba'],['funders','#9ba7a1'],['services','#5f7a6b'],['code','#365544']];
export default function Hud(){
  const cv=useRef(null),focus=useRef(null),[on,setOn]=useState(null);
  useEffect(()=>{focus.current=on},[on]);
  useEffect(()=>{
    const c=cv.current,x=c.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;let W,H,raf,nodes=[];
    function size(){const d=devicePixelRatio||1;W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);
      nodes=Array.from({length:Math.round(Math.min(90,W*H/9000))},(_,i)=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25,k:i%4,r:2+Math.random()*3.5}));}
    function frame(t){x.clearRect(0,0,W,H);
      for(const n of nodes){if(!still){n.x+=n.vx;n.y+=n.vy;if(n.x<0||n.x>W)n.vx*=-1;if(n.y<0||n.y>H)n.vy*=-1;}}
      for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const a=nodes[i],b=nodes[j],d=Math.hypot(a.x-b.x,a.y-b.y);
        if(d<120){const f=focus.current,dim=f!==null&&a.k!==f&&b.k!==f;x.strokeStyle=`rgba(188,192,186,${(1-d/120)*(dim?.05:.28)})`;x.lineWidth=.7;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke();}}
      for(const n of nodes){const f=focus.current,dim=f!==null&&n.k!==f,p=1+.25*Math.sin(t/700+n.x);
        x.globalAlpha=dim?.15:.9;x.fillStyle=KINDS[n.k][1];x.shadowColor=KINDS[n.k][1];x.shadowBlur=dim?0:10;x.beginPath();x.arc(n.x,n.y,n.r*p,0,7);x.fill();}
      x.globalAlpha=1;x.shadowBlur=0;if(!still)raf=requestAnimationFrame(frame);}
    size();frame(0);addEventListener('resize',size);return()=>{cancelAnimationFrame(raf);removeEventListener('resize',size)};
  },[]);
  return(<div className="hud">
    <canvas ref={cv} aria-hidden="true"/><div className="shade"/>
    <div className="hudtop"><b>NceiLebanon</b><nav><a href="/login">Sign in</a><a className="solid" href="/login?mode=signup">Create account</a></nav></div>
    <div className="hudbody">
      <section className="copy"><p className="kick">Startups · funders · builders</p>
        <h1>Know what matters. Meet who matters.</h1>
        <p className="lede">A daily digest on the topics you follow, and a matcher that connects raisers with funders, service sellers with clients, and code sellers with buyers.</p>
        <div className="cta"><a className="btn amber" href="/login?mode=signup">Get started</a><a className="btn line" href="/login">Sign in</a></div></section>
      <aside className="orbwrap" aria-label="Network view">
        <div className="orb"><svg viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="g"><stop offset="0" stopColor="#bcc0ba" stopOpacity=".55"/><stop offset="1" stopColor="#365544" stopOpacity="0"/></radialGradient></defs>
          <circle cx="100" cy="100" r="62" fill="url(#g)"/><circle className="spin a" cx="100" cy="100" r="88" fill="none" stroke="#bcc0ba" strokeWidth="3" strokeDasharray="90 40 20 40" strokeLinecap="round"/>
          <circle className="spin b" cx="100" cy="100" r="76" fill="none" stroke="#9ba7a1" strokeWidth="2.5" strokeDasharray="60 420" strokeLinecap="round"/><circle cx="100" cy="100" r="50" fill="none" stroke="#bcc0ba" strokeOpacity=".6"/></svg>
          <span>NCEI<br/>LEBANON</span></div>
        <div className="pills"><span>ONLINE</span><span>MATCHER ACTIVE</span></div>
        <div className="toggles" role="group" aria-label="Highlight">{KINDS.map(([k,col],i)=><button key={k} aria-pressed={on===i} onClick={()=>setOn(on===i?null:i)}><i style={{background:col}}/>{k}<em>{on===i?'focus':'on'}</em></button>)}</div>
      </aside></div></div>);}
