export const TYPES={raise:'Startup raising funds',funder:'Funder',service:'Startup selling services',client:'Client needing a service',repo:'Startup selling a repo',acquirer:'Buyer of code or companies'};
export const PAIR={raise:'funder',funder:'raise',service:'client',client:'service',repo:'acquirer',acquirer:'repo'};
export const SECT=['Fintech','AI','Health','Climate','SaaS','Ecommerce','Security'],REGS=['Global','MENA','Europe','North America','Asia'],STG=['Pre-seed','Seed','Series A'];
const STOP=new Set('with that this from have need looking into your their for and the are our who build'.split(' '));
const tok=s=>new Set(String(s).toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>3&&!STOP.has(w)));
const amt=(a,b,c,d)=>{if(a<=d&&c<=b)return 1;const gap=a>d?a-d:c-b;return Math.max(0,1-gap/Math.max(a>d?a:c,1));};
export function score(a,b){
  const fund=a.type==='raise'||a.type==='funder',W=fund?{s:35,k:25,a:20,r:10,g:10}:{s:35,k:35,a:20,r:10,g:0};
  const sh=a.sectors.filter(s=>b.sectors.includes(s)),sp=a.sectors.length&&b.sectors.length?sh.length/Math.min(a.sectors.length,b.sectors.length):0;
  const ta=tok(a.name+' '+a.body),tb=tok(b.name+' '+b.body),ov=[...ta].filter(w=>tb.has(w)),kp=ta.size&&tb.size?Math.min(1,ov.length/Math.sqrt(ta.size*tb.size)*2.5):0;
  const ap=a.lo||a.hi?amt(a.lo,a.hi||a.lo,b.lo,b.hi||b.lo):.5,rp=a.region===b.region||a.region==='Global'||b.region==='Global'?1:.3;
  const gp=fund?(a.stage===b.stage?1:Math.abs(STG.indexOf(a.stage)-STG.indexOf(b.stage))===1?.5:0):0;
  const why=[];if(sh.length)why.push('Sectors: '+sh.join(', '));if(ov.length)why.push('Keywords: '+ov.slice(0,4).join(', '));
  if(ap===1)why.push('Amount fits');else if(ap>.5)why.push('Amount close');if(rp===1)why.push('Region: '+b.region);if(fund&&gp===1)why.push('Stage: '+b.stage);
  return {score:Math.round(W.s*sp+W.k*kp+W.a*ap+W.r*rp+W.g*gp),why};}
export function clean(b){
  const t=String(b?.type||'');if(!TYPES[t])return {error:'Pick a listing type'};
  const name=String(b.name||'').trim().slice(0,80);if(name.length<2)return {error:'Add a name'};
  const sectors=(Array.isArray(b.sectors)?b.sectors:[]).filter(s=>SECT.includes(s)).slice(0,5);
  const n=v=>Math.min(1e7,Math.max(0,parseInt(v,10)||0));let lo=n(b.lo),hi=n(b.hi)||lo;if(hi<lo)[lo,hi]=[hi,lo];
  return {type:t,name,sectors,stage:STG.includes(b.stage)?b.stage:'Seed',region:REGS.includes(b.region)?b.region:'Global',lo,hi,body:String(b.body||'').trim().slice(0,600)};}
