// START — PacinDoll.tsx — V4 FULL FILE — DELETE V3
import { pacinConfirm } from "@/components/PacinModal";
import React, { useEffect, useState, useRef } from 'react';
import { PACINPEOPLE_LOGO } from '@/const';
type D = { skin: string; name: string; build: number; head: number; hair: string; hc: string; hl: number; eye: string; top: string; tc: string; bot: string; bc: string; pose: string; expression: string; framing: string; view: string; wire: string; bg: string };
const SKINS: [string, string][] = [['Porcelain','#FFE8D6'],['Fair','#F5D5B8'],['Light Med','#E8BE92'],['Medium','#C99A6E'],['Tan','#A97A4E'],['Deep','#7A4E2A'],['Rich Deep','#4A2E18'],['Ebony','#2E1A0E']];
const HAIRS = ['Bald','Short','Straight','Wavy','Curly','Coily','Braids','Locs','Bun','Ponytail','Mohawk'];
const HC = ['#111111','#3B2416','#6B4426','#A67C4E','#D94F30','#E8B4B8','#8B5CF6','#2563EB'];
const TOPS = ['Wireframe Only','T-Shirt','Hoodie','Jacket','Tank'];
const BOTS = ['Wireframe Only','Jeans','Shorts','Joggers','Leggings','Cargo'];
const POSES: [string, string][] = [['stand','Stand'],['wave','Wave'],['dance','Dance'],['think','Think'],['jump','Jump']];
const EXPRESSIONS = ['Smile','Neutral','Wink','Surprised'];
const BACKGROUNDS = ['#0A1230','#FFF3E0','#E8F5E9','#E3F2FD','#F3E5F5','#1A1A2E'];
const FRAMINGS = ['Full Body','Half Body','Close Up'];
const BASE: D = { skin:'#E8BE92', name:'Light Med', build:.5, head:1, hair:'Curly', hc:'#3B2416', hl:1, eye:'#5C3A1A', top:'Hoodie', tc:'#FF7A00', bot:'Jeans', bc:'#2563EB', pose:'stand', expression:'Smile', framing:'Full Body', view:'both', wire:'#00C7BE', bg:'#0A1230' };
const SAVED_PEOPLE_KEY = 'pacinplay:pacindoll:saved-people:v1';
const SAVED_DOLL_KEY = '@wellness_doll';
const SAVED_SELFIES_KEY = '@wellness_selfies';

function readSavedPeople(): {n:string;doll:D}[] {
  try {
    const raw = window.localStorage.getItem(SAVED_PEOPLE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function PacinDoll(){
  const [d,setD]=useState<D>(()=>{
    try {
      const raw=window.localStorage.getItem(SAVED_DOLL_KEY);
      const stored=raw?JSON.parse(raw):null;
      return stored && typeof stored==='object' ? {...BASE,...stored} : BASE;
    } catch { return BASE; }
  });
  const [rot,setRot]=useState(0);
  const [zoom,setZoom]=useState(1);
  const [drag,setDrag]=useState<number|null>(null);
  const [isSelfie,setIsSelfie]=useState(false);
  const [saved,setSaved]=useState<{n:string;doll:D}[]>(readSavedPeople);
  const [toast,setToast]=useState('');
  const [s1,setS1]=useState(true); const [s2,setS2]=useState(false); const [s3,setS3]=useState(false); const [s4,setS4]=useState(false); const [s5,setS5]=useState(false); const [s6,setS6]=useState(false); const [s7,setS7]=useState(false); const [s8,setS8]=useState(false);
  const ref=useRef<SVGSVGElement>(null);
  const up=(p:Partial<D>)=>setD(v=>({...v,...p}));
  const show=(t:string)=>{setToast(t);setTimeout(()=>setToast(''),2200);};
  useEffect(()=>{
    try { window.localStorage.setItem(SAVED_PEOPLE_KEY, JSON.stringify(saved)); }
    catch { /* local-only storage can be unavailable in private/restricted contexts */ }
  },[saved]);
  useEffect(()=>{
    try { window.localStorage.setItem(SAVED_DOLL_KEY, JSON.stringify(d)); }
    catch { /* local-only storage can be unavailable in private/restricted contexts */ }
  },[d]);
  const sq=Math.cos(rot*Math.PI/180);
  const aR=d.pose==='wave'?-155:d.pose==='dance'?-55:d.pose==='think'?-120:d.pose==='jump'?-150:-8;
  const aL=d.pose==='dance'?55:d.pose==='jump'?150:8;
  const sp=d.pose==='dance'?16:7;
  const W=d.wire, SK=d.skin, solid=d.view!=='wire', wire=d.view!=='solid';
  const F=solid?SK:'none', S=wire?W:'none';
  const hl=d.hl===0?14:d.hl===1?26:40;
  const bw=52+d.build*22;
  const frameScale=d.framing==='Close Up'?1.45:d.framing==='Half Body'?1.18:1;
  const frameY=d.framing==='Close Up'?75:d.framing==='Half Body'?25:0;

  const doExport=()=>{
    const svg=ref.current; if(!svg) return;
    const xml=new XMLSerializer().serializeToString(svg);
    const img=new Image();
    const url=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml;charset=utf-8'}));
    img.onload=()=>{
      URL.revokeObjectURL(url);
      const c=document.createElement('canvas'); c.width=720; c.height=900;
      const x=c.getContext('2d')!; x.fillStyle=d.bg; x.fillRect(0,0,720,900); x.drawImage(img,0,0,720,900);
      const dataUrl=c.toDataURL('image/jpeg',0.92);
      const a=document.createElement('a'); a.download=isSelfie?'wellness-doll-selfie.jpg':'pacindoll-'+d.name+'-'+d.pose+'.jpg'; a.href=dataUrl; a.click();
      if(isSelfie){
        try { const raw=window.localStorage.getItem(SAVED_SELFIES_KEY); const list=raw?JSON.parse(raw):[]; window.localStorage.setItem(SAVED_SELFIES_KEY,JSON.stringify([...(Array.isArray(list)?list:[]),{dataUrl,date:new Date().toISOString()}].slice(-10))); } catch { /* optional local gallery */ }
        show('Saved — This is a digital avatar, not a real photo.');
      } else show('Exported JPEG');
    };
    img.onerror=()=>{ URL.revokeObjectURL(url); show('Export failed — try again.'); };
    img.src=url;
  };
  const save=()=>{ const n=prompt('Name this person:','Person '+(saved.length+1)); if(!n) return; setSaved(v=>[...v,{n:n.trim(),doll:{...d}}]); show('Saved on this device - '+n.trim()); };
  const reset=()=>{ void pacinConfirm('Reset this item? This cannot be undone.', 'Reset this item?').then((accepted) => { if (!accepted) return; setD(BASE); setRot(0); setZoom(1); setIsSelfie(false); show('Reset'); }); };

  // Arm + Leg as groups so hands / feet move with them
  const Arm=(side:-1|1,ang:number)=>{
    const x=180+side*bw;
    return <g transform={`rotate(${ang} ${x} 300)`}>
      <path d={`M ${x} 300 L ${x+side*8} 400 L ${x+side*6} 470`} stroke={S} strokeWidth={2} fill="none" />
      <ellipse cx={x+side*4} cy={352} rx={16} ry={42} fill={F} stroke={S} strokeWidth={1.2} />
      <ellipse cx={x+side*7} cy={432} rx={13} ry={36} fill={F} stroke={S} strokeWidth={1.2} />
      <circle cx={x+side*7} cy={400} r={10} fill={F} stroke={S} strokeWidth={1.2} />
      <g fill={F} stroke={S} strokeWidth={1}>
        {[ -12,-6,0,6,12].map((o,i)=><rect key={i} x={x+side*7+o-3} y={470} width={6} height={22-i*2} rx={3} />)}
      </g>
      <ellipse cx={x+side*7} cy={472} rx={14} ry={10} fill={F} stroke={S} strokeWidth={1.2} />
    </g>;
  };
  const Leg=(side:-1|1)=>{
    const x=180+side*sp*1.4;
    return <g>
      <ellipse cx={x} cy={560} rx={20} ry={52} fill={F} stroke={S} strokeWidth={1.2} />
      <ellipse cx={x} cy={660} rx={15} ry={44} fill={F} stroke={S} strokeWidth={1.2} />
      <circle cx={x} cy={610} r={11} fill={F} stroke={S} strokeWidth={1.2} />
      <path d={`M ${x-14} 710 L ${x+22} 710 L ${x+22} 724 L ${x-16} 724 Z`} fill={F} stroke={S} strokeWidth={1.2} />
    </g>;
  };

  return <div style={{maxWidth:760,margin:'0 auto',background:'#0A1230',color:'#fff',minHeight:'100vh',paddingBottom:110}}>
    <div style={{background:'#FF7A00',color:'#000',padding:'12px 14px',position:'sticky',top:0,zIndex:50}}>
      <div style={{display:'flex',alignItems:'center',gap:10}}><img src={PACINPEOPLE_LOGO} alt="PacinPlay" style={{width:42,height:42,objectFit:'contain',borderRadius:10,background:'#fff'}} /><div><div style={{fontSize:11,letterSpacing:2,fontWeight:900}}>PACINDOLL • V4</div><div style={{fontSize:11,fontWeight:800}}>PacinDoll</div></div></div>
      <div style={{fontSize:20,fontWeight:900}}>PacinDoll — Make A Person</div>
      <p style={{fontSize:12,margin:'6px 0 0'}}>Detailed wireframe. One skin. No floating buttons. No HOODIE / JEANS labels.</p>
      <div style={{display:'flex',gap:6,marginTop:10,flexWrap:'wrap'}}>
        <button onClick={doExport} style={tb}>{isSelfie?'Save Selfie':'Export JPEG'}</button>
        <button onClick={save} style={tb}>Save Doll</button>
        <button onClick={()=>{setRot(0);setZoom(1);}} style={tb}>Reset Camera</button>
        <button onClick={reset} style={{...tb,background:'#FF3B30',color:'#fff'}}>Reset All</button>
      </div>
    </div>

    <div style={{padding:'12px 12px 0'}}>
      <div style={{background:'#111C44',borderRadius:20,padding:10}}>
        <div style={{display:'flex',justifyContent:'space-between',flexWrap:'wrap',gap:6}}><b>3D Stage — Drag To Rotate</b><div style={{display:'flex',gap:4}}>
          <button onClick={()=>setRot(0)} style={mb}>Front</button>
          <button onClick={()=>setRot(45)} style={mb}>Side</button>
          <button onClick={()=>setRot(-45)} style={mb}>Other Side</button>
        </div></div>
        <svg ref={ref} viewBox="0 0 360 760" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);setDrag(e.clientX);}} onPointerMove={e=>{if(drag===null)return;setRot(r=>Math.max(-60,Math.min(60,r+(e.clientX-drag)*0.3)));setDrag(e.clientX);}} onPointerUp={()=>setDrag(null)} style={{width:'100%',height:'auto',borderRadius:14,background:d.bg,touchAction:'none',cursor:'grab',marginTop:8}}>
          <ellipse cx={180} cy={740} rx={110} ry={12} fill="none" stroke={W} strokeOpacity={0.4} />
          <g transform={`translate(${180*(1-sq)} 0) scale(${sq} 1) translate(${180*(sq-1)/sq} 0)`}>
            <g transform={`scale(${zoom*frameScale}) translate(0 ${(1-zoom)*20+frameY})`}>
              {Leg(-1)}{Leg(1)}{Arm(-1,aL)}{Arm(1,aR)}
              <path d={`M ${180-bw} 300 Q 180 288 ${180+bw} 300 L ${180+bw-6} 520 Q 180 532 ${180-bw+6} 520 Z`} fill={d.top==='Wireframe Only'?F:d.tc} stroke={S} strokeWidth={1.5} />
              {[330,370,410,450,490].map(y=><line key={y} x1={180-bw+6} y1={y} x2={180+bw-6} y2={y} stroke={S} strokeWidth={0.8} />)}
              {[0,1,2,3].map(i=><line key={i} x1={180-bw+14+i*16} y1={305} x2={180-bw+14+i*16} y2={518} stroke={S} strokeWidth={0.6} />)}
              <path d={`M ${180-bw+8} 520 L ${180+bw-8} 520 L ${180+bw-10} 600 L ${180-bw+10} 600 Z`} fill={d.bot==='Wireframe Only'?F:d.bc} stroke={S} strokeWidth={1.5} />
              <rect x={180-16} y={278} width={32} height={28} fill={F} stroke={S} strokeWidth={1.2} />
              <g transform={`scale(${d.head}) translate(${180*(1-d.head)/d.head} ${150*(1-d.head)/d.head})`}>
                <ellipse cx={180} cy={180} rx={58} ry={68} fill={F} stroke={S} strokeWidth={1.5} />
                <ellipse cx={180} cy={180} rx={30} ry={68} fill="none" stroke={S} strokeWidth={0.6} />
                <line x1={122} y1={180} x2={238} y2={180} stroke={S} strokeWidth={0.6} />
                <line x1={180} y1={112} x2={180} y2={248} stroke={S} strokeWidth={0.6} />
                <ellipse cx={160} cy={178} rx={10} ry={13} fill={d.eye} stroke={S} strokeWidth={1} />
                <ellipse cx={200} cy={178} rx={10} ry={13} fill={d.eye} stroke={S} strokeWidth={1} />
                <circle cx={163} cy={174} r={2.5} fill="#fff" /><circle cx={203} cy={174} r={2.5} fill="#fff" />
                <path d="M 145 152 Q 160 144 175 152" stroke={S} strokeWidth={1.5} fill="none" />
                <path d="M 185 152 Q 200 144 215 152" stroke={S} strokeWidth={1.5} fill="none" />
                {d.expression==='Smile' && <path d="M 166 222 Q 180 230 194 222" stroke={S} strokeWidth={1.2} fill="none" />}
                {d.expression==='Neutral' && <line x1="166" y1="224" x2="194" y2="224" stroke={S} strokeWidth={1.2} />}
                {d.expression==='Wink' && <path d="M 190 178 Q 200 186 210 178" stroke={S} strokeWidth={2} fill="none" />}
                {d.expression==='Surprised' && <circle cx="180" cy="224" r="8" fill="none" stroke={S} strokeWidth={1.2} />}
                {d.hair!=='Bald' && <g fill={d.hc} stroke={S} strokeWidth={0.8}>
                  <path d="M 118 165 Q 118 105 180 105 Q 242 105 242 165 Q 238 132 180 132 Q 122 132 118 165 Z" />
                  {d.hair==='Bun' && <circle cx={180} cy={102} r={16} />}
                  {d.hair==='Mohawk' && <rect x={172} y={82} width={16} height={28} rx={6} />}
                  {d.hair==='Ponytail' && <rect x={228} y={140} width={10} height={hl} rx={5} />}
                  {['Braids','Locs','Curly','Coily','Wavy','Straight'].includes(d.hair) && [0,1,2,3,4].map(i=><rect key={i} x={132+i*20} y={160} width={8} height={hl} rx={4} />)}
                </g>}
              </g>
            </g>
          </g>
          <text x={12} y={22} fill="#fff" fontSize={11} fontWeight={700}>{isSelfie?'SIMULATED SELFIE — DIGITAL AVATAR':`${d.name} • ${d.hair} • ${d.pose} • ${d.expression}`}</text>
        </svg>
        <div style={{display:'flex',gap:6,alignItems:'center',marginTop:8}}><span style={{fontSize:12}}>Zoom</span><input type="range" min={0.8} max={1.2} step={0.05} value={zoom} onChange={e=>setZoom(Number(e.target.value))} style={{flex:1}} /><b>{Math.round(zoom*100)}%</b><span style={{fontSize:12}}>Rotate</span><input type="range" min={-60} max={60} value={rot} onChange={e=>setRot(Number(e.target.value))} style={{flex:1}} /></div>
      </div>
    </div>

    <Sec t="Body — Build + Head" o={s1} s={setS1}><Sl l={'Build — '+(d.build<.33?'Slim':d.build<.66?'Medium':'Broad')} v={d.build} min={0} max={1} st={.01} f={v=>up({build:v})} /><Sl l={'Head — '+Math.round(d.head*100)+'%'} v={d.head} min={.9} max={1.15} st={.01} f={v=>up({head:v})} /></Sec>
    <Sec t="Face + Skin — One Skin Everywhere" o={s2} s={setS2}><div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{SKINS.map(s=><button key={s[0]} onClick={()=>up({skin:s[1],name:s[0]})} title={s[0]} style={{width:36,height:36,background:s[1],border:d.skin===s[1]?'3px solid #FF7A00':'1px solid #555',borderRadius:999}} />)}</div><div style={{fontSize:12,color:'#AAB',marginTop:4}}>Now: {d.name}</div><div style={{display:'flex',gap:6,marginTop:8}}>Eye: {['#5C3A1A','#2E4A2E','#2563EB','#111111','#8B5CF6'].map(c=><button key={c} onClick={()=>up({eye:c})} style={{width:26,height:26,background:c,border:d.eye===c?'3px solid #FF7A00':'1px solid #555',borderRadius:999}} />)}</div></Sec>
    <Sec t="Hair — Follows Head" o={s3} s={setS3}><div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{HAIRS.map(h=><button key={h} onClick={()=>up({hair:h})} style={{background:d.hair===h?'#FF7A00':'#1E2A5A',color:d.hair===h?'#000':'#fff',border:0,borderRadius:999,padding:'8px 10px',fontSize:12}}>{h}</button>)}</div><div style={{display:'flex',gap:6,marginTop:8,flexWrap:'wrap'}}>{HC.map(c=><button key={c} onClick={()=>up({hc:c})} style={{width:26,height:26,background:c,border:d.hc===c?'3px solid #fff':'1px solid #555',borderRadius:999}} />)}</div><Sl l={'Length — '+['Short','Medium','Long'][d.hl]} v={d.hl} min={0} max={2} st={1} f={v=>up({hl:v})} /></Sec>
    <Sec t="Outfit" o={s4} s={setS4}><b>Top</b><div style={{display:'flex',gap:6,flexWrap:'wrap',marginTop:6}}>{TOPS.map(t=><button key={t} onClick={()=>up({top:t})} style={{background:d.top===t?'#FF7A00':'#1E2A5A',color:d.top===t?'#000':'#fff',border:0,borderRadius:999,padding:'8px 10px',fontSize:12}}>{t}</button>)}</div><div style={{display:'flex',gap:6,marginTop:8}}>{['#FF7A00','#2563EB','#FFD60A','#00C7BE','#FF3B30','#111111','#FFFFFF'].map(c=><button key={c} onClick={()=>up({tc:c})} style={{width:26,height:26,background:c,border:d.tc===c?'3px solid #fff':'1px solid #555',borderRadius:999}} />)}</div><b style={{display:'block',marginTop:10}}>Bottom</b><div style={{display:'flex',gap:6,flexWrap:'wrap',marginTop:6}}>{BOTS.map(t=><button key={t} onClick={()=>up({bot:t})} style={{background:d.bot===t?'#FF7A00':'#1E2A5A',color:d.bot===t?'#000':'#fff',border:0,borderRadius:999,padding:'8px 10px',fontSize:12}}>{t}</button>)}</div><div style={{display:'flex',gap:6,marginTop:8}}>{['#2563EB','#111111','#6B4426','#FF3B30','#00C7BE'].map(c=><button key={c} onClick={()=>up({bc:c})} style={{width:26,height:26,background:c,border:d.bc===c?'3px solid #fff':'1px solid #555',borderRadius:999}} />)}</div></Sec>
    <Sec t="Pose" o={s5} s={setS5}><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6}}>{POSES.map(p=><button key={p[0]} onClick={()=>up({pose:p[0]})} style={{background:d.pose===p[0]?'#FF7A00':'#1E2A5A',color:d.pose===p[0]?'#000':'#fff',border:0,borderRadius:12,padding:10}}>{p[1]}</button>)}</div></Sec>
    <Sec t="Expression + Selfie" o={s7} s={setS7}><div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{EXPRESSIONS.map(v=><button key={v} onClick={()=>up({expression:v})} style={{background:d.expression===v?'#FF7A00':'#1E2A5A',color:d.expression===v?'#000':'#fff',border:0,borderRadius:999,padding:'8px 10px',fontWeight:800}}>{v}</button>)}<button onClick={()=>setIsSelfie(v=>!v)} style={{background:isSelfie?'#00C7BE':'#1E2A5A',color:isSelfie?'#000':'#fff',border:0,borderRadius:999,padding:'8px 10px',fontWeight:800}}>{isSelfie?'Selfie ON':'Selfie OFF'}</button><button onClick={doExport} style={{background:'#00C7BE',color:'#000',border:0,borderRadius:999,padding:'8px 10px',fontWeight:800}}>Save Selfie</button></div></Sec>
    <Sec t="Background + Framing" o={s8} s={setS8}><div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{BACKGROUNDS.map(c=><button key={c} onClick={()=>up({bg:c})} aria-label={`Background ${c}`} style={{width:30,height:30,background:c,border:d.bg===c?'3px solid #FF7A00':'1px solid #555',borderRadius:999}} />)}</div><div style={{display:'flex',gap:6,flexWrap:'wrap',marginTop:10}}>{FRAMINGS.map(v=><button key={v} onClick={()=>up({framing:v})} style={{background:d.framing===v?'#FF7A00':'#1E2A5A',color:d.framing===v?'#000':'#fff',border:0,borderRadius:999,padding:'8px 10px',fontWeight:800}}>{v}</button>)}</div></Sec>
    <Sec t="View" o={s6} s={setS6}><div style={{display:'flex',gap:6}}>{['wire','solid','both'].map(v=><button key={v} onClick={()=>up({view:v})} style={{flex:1,background:d.view===v?'#FF7A00':'#1E2A5A',color:d.view===v?'#000':'#fff',border:0,borderRadius:999,padding:'10px 0',fontWeight:800}}>{v}</button>)}</div><div style={{display:'flex',gap:6,marginTop:8}}>Wire: {['#00C7BE','#FF7A00','#FFD60A','#FFFFFF'].map(c=><button key={c} onClick={()=>up({wire:c})} style={{width:26,height:26,background:c,border:d.wire===c?'3px solid #fff':'1px solid #555',borderRadius:999}} />)}</div></Sec>

    <div style={{margin:'10px 12px',background:'#111C44',borderRadius:14,padding:12}}><b>Saved People ({saved.length})</b><p style={{fontSize:11,color:'#AAB',margin:'4px 0 0'}}>Saved on this device only — no account or cloud sync.</p>{saved.length===0?<p style={{fontSize:13,color:'#AAB'}}>No saved people yet.</p>:saved.map((s,i)=><div key={`${s.n}-${i}`} style={{display:'flex',gap:6,alignItems:'center',marginTop:6}}><b style={{flex:1,minWidth:0,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{s.n}</b><button onClick={()=>setD({...BASE,...s.doll})} style={mb}>Load</button><button onClick={()=>setSaved(v=>v.filter((_,j)=>j!==i))} style={{...mb,background:'#FF3B30'}}>Delete</button></div>)}</div>
    <div style={{position:'fixed',bottom:0,left:0,right:0,background:'#0A1230',padding:'10px',display:'flex',gap:6,maxWidth:760,margin:'0 auto',borderTop:'2px solid #1E2A5A'}}><button onClick={()=>setRot(r=>r-15)} style={bb}>Left</button><button onClick={()=>setRot(r=>r+15)} style={bb}>Right</button><button onClick={doExport} style={{...bb,background:'#FF7A00',color:'#000'}}>{isSelfie?'Save Selfie':'Export JPEG'}</button><button onClick={save} style={{...bb,background:'#00C7BE',color:'#000'}}>Save</button></div>
    {toast && <div style={{position:'fixed',bottom:90,left:16,right:16,background:'#111',color:'#fff',padding:12,borderRadius:12,textAlign:'center',fontWeight:700}}>{toast}</div>}
  </div>;
}
function Sec({t,o,s,children}:{t:string;o:boolean;s:(v:boolean)=>void;children:React.ReactNode}){ return <div style={{background:'#111C44',margin:'10px 12px 0',borderRadius:16,border:'1px solid #1E2A5A',overflow:'hidden'}}><button onClick={()=>s(!o)} style={{width:'100%',background:'#1E2A5A',color:'#fff',border:0,padding:'14px 12px',display:'flex',justifyContent:'space-between',fontWeight:900}}><span>{t}</span><span>{o?'▲':'▼'}</span></button>{o && <div style={{padding:12}}>{children}</div>}</div>; }
function Sl({l,v,min,max,st,f}:{l:string;v:number;min:number;max:number;st:number;f:(v:number)=>void}){ return <label style={{display:'block',fontSize:13,fontWeight:700,marginTop:10}}>{l}<input type="range" min={min} max={max} step={st} value={v} onChange={e=>f(Number(e.target.value))} style={{width:'100%'}} /></label>; }
const tb:React.CSSProperties={background:'#fff',color:'#111',border:0,borderRadius:999,padding:'10px 12px',fontWeight:800,fontSize:13};
const mb:React.CSSProperties={background:'#1E2A5A',color:'#fff',border:0,borderRadius:999,padding:'8px 10px',fontWeight:800,fontSize:12};
const bb:React.CSSProperties={flex:1,background:'#1E2A5A',color:'#fff',border:0,borderRadius:999,padding:'13px 0',fontWeight:800,fontSize:13};
// END
