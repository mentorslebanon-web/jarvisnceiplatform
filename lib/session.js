export const COOKIE='jc_session';
const enc=s=>new TextEncoder().encode(s);
async function mac(data){const k=await crypto.subtle.importKey('raw',enc(process.env.SESSION_SECRET||''),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC',k,enc(data)))].map(b=>b.toString(16).padStart(2,'0')).join('');}
export const configured=()=>(process.env.SESSION_SECRET||'').length>=16;
export async function make(uid){const exp=Date.now()+7*864e5,d=uid+'.'+exp;return d+'.'+await mac(d);}
export async function read(t){
  if(!configured()||!t)return null;const [uid,exp,sig]=t.split('.');if(!uid||!exp||!sig||+exp<Date.now())return null;
  const good=await mac(uid+'.'+exp);if(good.length!==sig.length)return null;
  let d=0;for(let i=0;i<good.length;i++)d|=good.charCodeAt(i)^sig.charCodeAt(i);return d===0?+uid:null;}
