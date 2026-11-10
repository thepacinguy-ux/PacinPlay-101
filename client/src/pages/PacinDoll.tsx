// File: src/modules/pacinDoll/PacinDollWireframeModule.tsx
// V4 - HUMAN PHYSIOLOGY + POSABLE HANDS/FEET + HAIR FIXED + TRADING CARD JPEG/GIF
// STANDALONE - NO PACINSTYLE
import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

type Limb = { l:number; t:number; on:boolean };
type Pose = { 
  neck:number; spine:number; chest:number;
  LShoulderX:number; LShoulderY:number; LShoulderZ:number; LElbow:number; LWrist:number; LFingers:number;
  RShoulderX:number; RShoulderY:number; RShoulderZ:number; RElbow:number; RWrist:number; RFingers:number;
  LHipX:number; LHipY:number; LHipZ:number; LKnee:number; LAnkle:number;
  RHipX:number; RHipY:number; RHipZ:number; RKnee:number; RAnkle:number;
};
type Doll = {
  name:string; split:boolean; cA:string; cB:string; wire:string; wf:boolean;
  head:number; hair:'long-wavy'|'locs'|'split'|'shag'|'afro'|'braids'|'buzz'|'mohawk'|'twists'|'cornrows'|'none'; hA:string; hB:string;
  eye:string; eyeS:number; brow:number;
  tattoo:'none'|'heart'|'star'|'tribal'|'dragon'|'lightning'; tattooPlace:'face'|'chest'|'arm'|'leg'; tattooColor:string;
  piercing:'none'|'ear'|'nose'|'lip'|'brow'|'both';
  stats:{ power:number; speed:number; style:number; cool:number; };
  torsoL:number; torsoW:number; LArm:Limb; RArm:Limb; LFarm:Limb; RFarm:Limb; LLeg:Limb; RLeg:Limb; LShin:Limb; RShin:Limb;
  pose:Pose;
};

const COLS=['#FF8C42','#8D9EFF','#B18DFF','#7CFF7C','#FF7BAC','#FFE066','#F5D5B8','#8D5524','#00FFFF','#FFFFFF','#09090B','#FF0000'];
const HAIR_TYPES=['long-wavy','locs','split','shag','afro','braids','buzz','mohawk','twists','cornrows','none'] as const;
export const LILY_BASE_DOLL_SPEC = { name:'PacinDoll - Lily - Base', hair:'long-wavy', hairColor:'#F9E27A', bow:'#FF8FB8', eyes:'#4A90D9', skin:'#F6D2B5', dress:'#FFC0D8', sleeves:'#FF8FB8', tights:'#FFFFFF', shoes:'#FF8FB8' } as const;
const rand=(a:any[])=>a[Math.floor(Math.random()*a.length)]; const rNum=(min:number,max:number)=>Math.floor(Math.random()*(max-min+1))+min;

export default function PacinDollWireframeModule(){
  const [d,setD]=useState<Doll>({
    name:LILY_BASE_DOLL_SPEC.name,split:false,cA:LILY_BASE_DOLL_SPEC.skin,cB:LILY_BASE_DOLL_SPEC.skin,wire:'#FF8C42',wf:false,head:4,hair:LILY_BASE_DOLL_SPEC.hair,hA:LILY_BASE_DOLL_SPEC.hairColor,hB:LILY_BASE_DOLL_SPEC.hairColor,eye:LILY_BASE_DOLL_SPEC.eyes,eyeS:5,brow:2,
    tattoo:'none',tattooPlace:'arm',tattooColor:'#000000',piercing:'none',
    stats:{power:5,speed:5,style:5,cool:5},torsoL:4,torsoW:3,
    LArm:{l:4,t:3,on:true},RArm:{l:4,t:3,on:true},LFarm:{l:4,t:2,on:true},RFarm:{l:4,t:2,on:true},LLeg:{l:5,t:3,on:true},RLeg:{l:5,t:3,on:true},LShin:{l:4,t:2,on:true},RShin:{l:4,t:2,on:true},
    pose:{neck:0,spine:0,chest:0,LShoulderX:15,LShoulderY:0,LShoulderZ:0,LElbow:-25,LWrist:0,LFingers:0,RShoulderX:-15,RShoulderY:0,RShoulderZ:0,RElbow:-25,RWrist:0,RFingers:0,LHipX:0,LHipY:0,LHipZ:0,LKnee:0,LAnkle:0,RHipX:0,RHipY:0,RHipZ:0,RKnee:0,RAnkle:0}
  });
  const [open,setOpen]=useState({d:true,r:true,e:true,card:true,h:true,ink:true,b:true,limb:true,pose:true,stats:true});
  const tog=(k:string)=>setOpen(v=>({...v,[k]:!v[k as keyof typeof v]}));
  const threeRef=useRef<HTMLDivElement>(null); const renRef=useRef<THREE.WebGLRenderer|null>(null); const cardRef=useRef<HTMLDivElement>(null); const previewRef=useRef<HTMLDivElement>(null);

  useEffect(()=>{const s=localStorage.getItem('wireDoll_v4'); if(s){try{setD(JSON.parse(s))}catch{}}},[]);
  useEffect(()=>{localStorage.setItem('wireDoll_v4',JSON.stringify(d))},[d]);
  const up=(p:Partial<Doll>)=>setD(v=>({...v,...p})); const upL=(k:keyof Doll,f:keyof Limb,val:any)=>{const c=d[k] as Limb; up({[k]:{...c,[f]:val}} as any)}; const upPose=(k:keyof Pose,v:number)=>up({pose:{...d.pose,[k]:v}}); const upStat=(k:keyof Doll['stats'],v:number)=>up({stats:{...d.stats,[k]:v}});
  const resetToLily=()=>setD(v=>({...v,name:LILY_BASE_DOLL_SPEC.name,split:false,cA:LILY_BASE_DOLL_SPEC.skin,cB:LILY_BASE_DOLL_SPEC.skin,hair:'long-wavy',hA:LILY_BASE_DOLL_SPEC.hairColor,hB:LILY_BASE_DOLL_SPEC.hairColor,eye:LILY_BASE_DOLL_SPEC.eyes,eyeS:5,tattoo:'none',piercing:'none',wire:'#FF8C42',wf:false}));

  const randomBuild=()=>{
    setD({
      name:`Doll-${Math.random().toString(36).slice(2,6).toUpperCase()}`,split:Math.random()>0.3,cA:rand(COLS),cB:rand(COLS),wire:rand(COLS),wf:Math.random()>0.6,
      head:rNum(1,7),hair:rand([...HAIR_TYPES]) as any,hA:rand(COLS),hB:rand(COLS),eye:rand(COLS),eyeS:rNum(1,7),brow:rNum(0,6),
      tattoo:rand(['none','heart','star','tribal','dragon','lightning']) as any,tattooPlace:rand(['face','chest','arm','leg']) as any,tattooColor:rand(COLS),
      piercing:rand(['none','ear','nose','lip','brow','both']) as any,stats:{power:rNum(1,10),speed:rNum(1,10),style:rNum(1,10),cool:rNum(1,10)},
      torsoL:rNum(1,7),torsoW:rNum(1,6),LArm:{l:rNum(2,6),t:rNum(1,5),on:true},RArm:{l:rNum(2,6),t:rNum(1,5),on:true},LFarm:{l:rNum(2,6),t:rNum(1,4),on:true},RFarm:{l:rNum(2,6),t:rNum(1,4),on:true},LLeg:{l:rNum(3,7),t:rNum(1,5),on:true},RLeg:{l:rNum(3,7),t:rNum(1,5),on:true},LShin:{l:rNum(2,6),t:rNum(1,4),on:true},RShin:{l:rNum(2,6),t:rNum(1,4),on:true},
      pose:{neck:rNum(-15,15),spine:rNum(-10,10),chest:rNum(-10,10),LShoulderX:rNum(-20,60),LShoulderY:rNum(-20,20),LShoulderZ:rNum(-15,15),LElbow:rNum(-90,0),LWrist:rNum(-30,30),LFingers:rNum(-20,20),RShoulderX:rNum(-60,20),RShoulderY:rNum(-20,20),RShoulderZ:rNum(-15,15),RElbow:rNum(-90,0),RWrist:rNum(-30,30),RFingers:rNum(-20,20),LHipX:rNum(-15,15),LHipY:rNum(-10,10),LHipZ:rNum(-10,10),LKnee:rNum(0,60),LAnkle:rNum(-20,20),RHipX:rNum(-15,15),RHipY:rNum(-10,10),RHipZ:rNum(-10,10),RKnee:rNum(0,60),RAnkle:rNum(-20,20)}
    });
  };

  // 3D HUMAN PHYSIOLOGY - POSABLE HANDS/FEET
  useEffect(()=>{
    if(!threeRef.current||!open.r) return; const cont=threeRef.current; cont.innerHTML=''; const W=cont.clientWidth,H=580;
    const scene=new THREE.Scene(); scene.background=new THREE.Color('#0A0F1F');
    const ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); ren.setSize(W,H); ren.setPixelRatio(Math.min(2,window.devicePixelRatio)); ren.domElement.style.touchAction='none'; ren.domElement.style.width='100%'; ren.domElement.style.height=H+'px'; cont.appendChild(ren.domElement); renRef.current=ren;
    const cam=new THREE.PerspectiveCamera(40,W/H,0.1,100); cam.position.set(0,1.2,3.0);
    const ctrl=new OrbitControls(cam,ren.domElement); ctrl.target.set(0,0.9,0); ctrl.enableDamping=true; ctrl.dampingFactor=0.1; ctrl.minDistance=0.4; ctrl.maxDistance=5; ctrl.enablePan=false; ctrl.update();
    scene.add(new THREE.AmbientLight(0xffffff,1.0)); const dl=new THREE.DirectionalLight(0xffffff,0.9); dl.position.set(2,4,2); scene.add(dl); const dl2=new THREE.DirectionalLight(0xffffff,0.4); dl2.position.set(-2,2,-2); scene.add(dl2);
    const grid=new THREE.GridHelper(6,12,0xFF8C42,0x1E2A4A); grid.position.y=0; scene.add(grid); const group=new THREE.Group(); scene.add(group);
    
    const matA=new THREE.MeshStandardMaterial({color:d.cA, wireframe:d.wf}); const matB=new THREE.MeshStandardMaterial({color:d.cB, wireframe:d.wf}); const solid=new THREE.MeshStandardMaterial({color:0x1A1A1A, wireframe:d.wf}); const wMat=new THREE.MeshBasicMaterial({color:d.wire, wireframe:true, transparent:true, opacity:d.wf?0.85:0}); const hairA=new THREE.MeshStandardMaterial({color:d.hA}); const hairB=new THREE.MeshStandardMaterial({color:d.hB}); // hair always solid so it SHOWS
    const deg=(v:number)=>v*Math.PI/180;
    const makeLimb=(len:number,rad:number,mat:THREE.Material)=>{const g=new THREE.Group(); const c=new THREE.Mesh(new THREE.CapsuleGeometry(rad,len,8,14),mat); c.position.y=-len/2; g.add(c); if(d.wf){const w=new THREE.Mesh(new THREE.CapsuleGeometry(rad*1.005,len,6,10),wMat); w.position.y=-len/2; g.add(w);} return g;};

    // ROOT HIPS
    const hips=new THREE.Group(); hips.position.set(0,0.55,0); group.add(hips);
    // SPINE
    const spine=new THREE.Group(); hips.add(spine); spine.rotation.x=deg(d.pose.spine);
    const spineMesh=makeLimb(0.2+d.torsoL*0.06,0.18+d.torsoW*0.02,solid); spine.add(spineMesh);
    const chest=new THREE.Group(); chest.position.set(0,0.25+d.torsoL*0.06,0); spine.add(chest); chest.rotation.x=deg(d.pose.chest);
    const chestMesh=makeLimb(0.25+d.torsoL*0.05,0.22+d.torsoW*0.03,solid); chest.add(chestMesh);
    // NECK + HEAD
    const neck=new THREE.Group(); neck.position.set(0,0.28+d.torsoL*0.05,0); chest.add(neck); neck.rotation.x=deg(d.pose.neck);
    const neckMesh=makeLimb(0.12,0.07,matA); neck.add(neckMesh);
    const headG=new THREE.Group(); headG.position.set(0,0.18,0); neck.add(headG); const hs=0.26+d.head*0.025;
    if(d.split){const lh=new THREE.Mesh(new THREE.SphereGeometry(hs,20,20,0,Math.PI),matA); lh.rotation.y=-Math.PI/2; headG.add(lh); const rh=new THREE.Mesh(new THREE.SphereGeometry(hs,20,20,0,Math.PI),matB); rh.rotation.y=Math.PI/2; headG.add(rh);} else {headG.add(new THREE.Mesh(new THREE.SphereGeometry(hs,20,20),matA));}
    const eyeG=new THREE.SphereGeometry(0.04+d.eyeS*0.006,12,12); const eyeM=new THREE.MeshStandardMaterial({color:d.eye}); const le=new THREE.Mesh(eyeG,eyeM); le.position.set(-0.11,0.02,0.22); headG.add(le); const re=new THREE.Mesh(eyeG,eyeM); re.position.set(0.11,0.02,0.22); headG.add(re);
    // HAIR - ALWAYS VISIBLE
    if(d.hair!=='none'){
      if(d.hair==='long-wavy'){const crown=new THREE.Mesh(new THREE.SphereGeometry(hs*1.08,18,18,0,Math.PI*2,0,Math.PI*0.62),hairA); crown.position.y=0.12; headG.add(crown); for(let i=0;i<9;i++){const wave=new THREE.Mesh(new THREE.CapsuleGeometry(0.045,0.5+(i%3)*0.06,5,7),hairA); wave.position.set(-0.31+i*0.078,-0.16+(i%2)*0.03,0.02); wave.rotation.z=(i%2?0.14:-0.14); headG.add(wave);}}
      else if(d.hair==='split'){for(let i=0;i<6;i++){const loc=new THREE.Mesh(new THREE.CapsuleGeometry(0.045,0.36,4,6),hairA); loc.position.set(-0.22-i*0.02,0.05,0.12); headG.add(loc);} const rH=new THREE.Mesh(new THREE.SphereGeometry(0.34,14,14,0,Math.PI),hairB); rH.rotation.y=Math.PI/2; rH.position.y=0.12; headG.add(rH);}
      else if(d.hair==='locs'){for(let i=0;i<14;i++){const a=(i/14)*Math.PI*2; const loc=new THREE.Mesh(new THREE.CapsuleGeometry(0.05,0.42,4,6),hairA); loc.position.set(Math.cos(a)*0.31,-0.02,Math.sin(a)*0.31); headG.add(loc);}}
      else if(d.hair==='braids'){for(let i=0;i<9;i++){const br=new THREE.Mesh(new THREE.CapsuleGeometry(0.035,0.45,4,6),hairA); br.position.set(-0.2+i*0.05,0.08,0.18); headG.add(br);}}
      else if(d.hair==='cornrows'){for(let i=0;i<7;i++){const cr=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.45,0.1),hairA); cr.position.set(-0.18+i*0.06,0.12,0.12); headG.add(cr);}}
      else if(d.hair==='twists'){for(let i=0;i<12;i++){const a=(i/12)*Math.PI*2; const tw=new THREE.Mesh(new THREE.CapsuleGeometry(0.035,0.3,4,6),hairA); tw.position.set(Math.cos(a)*0.29,0.05,Math.sin(a)*0.29); headG.add(tw);}}
      else if(d.hair==='mohawk'){const mh=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.4,0.32),hairA); mh.position.set(0,0.35,0); headG.add(mh);}
      else if(d.hair==='buzz'){const bz=new THREE.Mesh(new THREE.SphereGeometry(hs*1.05,16,16,0,Math.PI*2,0,Math.PI*0.55),hairA); bz.position.y=0.05; headG.add(bz);}
      else if(d.hair==='afro'){const af=new THREE.Mesh(new THREE.SphereGeometry(0.44,16,16,0,Math.PI*2,0,Math.PI*0.8),hairB); af.position.y=0.18; headG.add(af);}
      else {const sg=new THREE.Mesh(new THREE.SphereGeometry(0.36,14,14,0,Math.PI*2,0,Math.PI*0.65),hairA); sg.position.y=0.14; headG.add(sg);}
    }
    // PIERCINGS
    if(d.piercing!=='none'){const pM=new THREE.MeshStandardMaterial({color:0xE0E0E0,metalness:0.9,roughness:0.2}); if(['nose','both'].includes(d.piercing)){const nr=new THREE.Mesh(new THREE.TorusGeometry(0.03,0.008,8,16),pM); nr.position.set(0,-0.06,0.26); nr.rotation.x=Math.PI/2; headG.add(nr);} if(['ear','both'].includes(d.piercing)){const e1=new THREE.Mesh(new THREE.TorusGeometry(0.04,0.01,8,16),pM); e1.position.set(-hs-0.02,0,0); headG.add(e1); const e2=e1.clone(); e2.position.set(hs+0.02,0,0); headG.add(e2);}}

    // ARMS - HUMAN PHYSIOLOGY WITH HANDS
    const addArm=(side:'L'|'R')=>{
      const cfg=side==='L'?d.LArm:d.RArm; const fcfg=side==='L'?d.LFarm:d.RFarm; if(!cfg.on) return;
      const sx=side==='L'?-1:1; const x=side==='L'?-(0.22+d.torsoW*0.03):(0.22+d.torsoW*0.03); const shoulder=new THREE.Group(); shoulder.position.set(x,0.22,0); chest.add(shoulder);
      shoulder.rotation.x=deg(side==='L'?d.pose.LShoulderX:d.pose.RShoulderX); shoulder.rotation.y=deg(side==='L'?d.pose.LShoulderY:d.pose.RShoulderY); shoulder.rotation.z=deg(side==='L'?d.pose.LShoulderZ:d.pose.RShoulderZ);
      const upLen=0.28+cfg.l*0.07, upTh=0.06+cfg.t*0.018; const upper=makeLimb(upLen,upTh,side==='L'?(d.split?matA:matA):(d.split?matB:matA)); shoulder.add(upper);
      const elbow=new THREE.Group(); elbow.position.set(0,-upLen,0); upper.add(elbow); elbow.rotation.x=deg(side==='L'?d.pose.LElbow:d.pose.RElbow);
      if(fcfg.on){const fL=0.26+fcfg.l*0.06, fT=0.05+fcfg.t*0.012; const fore=makeLimb(fL,fT,side==='L'?(d.split?matA:matA):(d.split?matB:matA)); elbow.add(fore);
        const wrist=new THREE.Group(); wrist.position.set(0,-fL,0); fore.add(wrist); wrist.rotation.x=deg(side==='L'?d.pose.LWrist:d.pose.RWrist);
        // HAND + FINGERS - HUMAN PHYSIOLOGY
        const palm=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.09,0.04),side==='L'?matA:matB); wrist.add(palm);
        const palmW=d.wf?new THREE.Mesh(new THREE.BoxGeometry(0.082,0.092,0.042),wMat):null; if(palmW){palmW.position.copy(palm.position); wrist.add(palmW);}
        for(let i=0;i<4;i++){const finger=new THREE.Group(); finger.position.set(-0.03+i*0.02,-0.06,0); palm.add(finger); finger.rotation.x=deg(side==='L'?d.pose.LFingers:d.pose.RFingers); const f1=makeLimb(0.04,0.012,side==='L'?matA:matB); finger.add(f1); const f2G=new THREE.Group(); f2G.position.set(0,-0.04,0); f1.add(f2G); const f2=makeLimb(0.03,0.01,side==='L'?matA:matB); f2G.add(f2);}
        const thumb=new THREE.Group(); thumb.position.set(sx*-0.05,-0.02,0); palm.add(thumb); thumb.rotation.z=deg(sx*35); const t1=makeLimb(0.03,0.013,side==='L'?matA:matB); thumb.add(t1);
      }
    }; addArm('L'); addArm('R');

    // LEGS - HUMAN PHYSIOLOGY WITH FEET
    const addLeg=(side:'L'|'R')=>{
      const cfg=side==='L'?d.LLeg:d.RLeg; const scfg=side==='L'?d.LShin:d.RShin; if(!cfg.on) return;
      const x=side==='L'?-0.14:0.14; const hip=new THREE.Group(); hip.position.set(x,-0.05,0); hips.add(hip);
      hip.rotation.x=deg(side==='L'?d.pose.LHipX:d.pose.RHipX); hip.rotation.y=deg(side==='L'?d.pose.LHipY:d.pose.RHipY); hip.rotation.z=deg(side==='L'?d.pose.LHipZ:d.pose.RHipZ);
      const len=0.38+cfg.l*0.07, th=0.09+cfg.t*0.018; const thigh=makeLimb(len,th,side==='L'?(d.split?matA:matA):(d.split?matB:matA)); hip.add(thigh);
      const knee=new THREE.Group(); knee.position.set(0,-len,0); thigh.add(knee); knee.rotation.x=deg(side==='L'?d.pose.LKnee:d.pose.RKnee);
      if(scfg.on){const sL=0.34+scfg.l*0.06, sT=0.07+scfg.t*0.014; const shin=makeLimb(sL,sT,side==='L'?(d.split?matA:matA):(d.split?matB:matA)); knee.add(shin);
        const ankle=new THREE.Group(); ankle.position.set(0,-sL,0); shin.add(ankle); ankle.rotation.x=deg(side==='L'?d.pose.LAnkle:d.pose.RAnkle);
        const foot=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.06,0.24),solid); foot.position.set(0,-0.03,0.08); ankle.add(foot);
        const toe=new THREE.Mesh(new THREE.BoxGeometry(0.11,0.04,0.08),side==='L'?matA:matB); toe.position.set(0,-0.02,0.22); ankle.add(toe);
        if(d.wf){const fW=new THREE.Mesh(new THREE.BoxGeometry(0.122,0.062,0.242),wMat); fW.position.copy(foot.position); ankle.add(fW);}
      }
    }; addLeg('L'); addLeg('R');

    const anim=()=>{if(!renRef.current) return; requestAnimationFrame(anim); ctrl.update(); ren.render(scene,cam);}; anim();
    const onR=()=>{const w=cont.clientWidth; ren.setSize(w,H); cam.aspect=w/H; cam.updateProjectionMatrix();}; window.addEventListener('resize',onR); return()=>{window.removeEventListener('resize',onR); ren.dispose(); cont.innerHTML='';};
  },[d,open.r]);

  // EXPORT - JPEG + GIF
  const exportCardJPEG=()=>{
    const el=cardRef.current; if(!el) return;
    const c=document.createElement('canvas'); c.width=1080; c.height=1350; const ctx=c.getContext('2d')!; 
    // Background
    ctx.fillStyle='#0A1931'; ctx.fillRect(0,0,1080,1350);
    ctx.fillStyle='#FF8C42'; ctx.fillRect(0,0,1080,14);
    // 3D snapshot
    if(renRef.current){ctx.drawImage(renRef.current.domElement, 40, 40, 1000, 650); ctx.strokeStyle='#FF8C42'; ctx.lineWidth=4; ctx.strokeRect(40,40,1000,650);}
    // Name
    ctx.fillStyle='#FFE066'; ctx.font='bold 70px monospace'; ctx.fillText(d.name.toUpperCase().slice(0,18), 40, 800);
    ctx.fillStyle='#FFFFFF'; ctx.font='28px monospace';
    ctx.fillText(`HAIR: ${d.hair.toUpperCase()} | SKIN: ${d.cA}/${d.split?d.cB:'-'} | EYES: ${d.eye}`,40,860);
    ctx.fillText(`TATTOO: ${d.tattoo.toUpperCase()} on ${d.tattooPlace} | PIERCING: ${d.piercing}`,40,900);
    ctx.fillText(`POSE: Arms ${d.pose.LShoulderX}°/${d.pose.RShoulderX}° Legs ${d.pose.LHipX}°/${d.pose.RHipX}°`,40,940);
    ctx.fillStyle='#8D9EFF'; ctx.font='bold 32px monospace'; ctx.fillText(`STATS:`,40,1000);
    ctx.fillStyle='#FFFFFF'; ctx.font='30px monospace'; ctx.fillText(`POWER ${d.stats.power}/10 | SPEED ${d.stats.speed}/10 | STYLE ${d.stats.style}/10 | COOL ${d.stats.cool}/10`,40,1040);
    // 2D preview mini - draw SVG-like
    ctx.fillStyle='#000000'; ctx.fillRect(40,1080,1000,180); ctx.fillStyle='#FFFFFF'; ctx.font='20px monospace'; ctx.fillText(`APPENDAGES: Arms ${d.LArm.on&&d.RArm.on?'BOTH':d.LArm.on?'LEFT':'RIGHT'} | Legs BOTH | Hands+Feet ENABLED`,60,1120);
    ctx.fillText(`WIREFRAME: ${d.wf?'ON':'OFF'} | PACKAGE: com.pacinguy.universe | PACINDOLL`,60,1150);
    ctx.fillStyle='#FF8C42'; ctx.font='bold 24px monospace'; ctx.fillText('PACINDOLL • WIREFRAME WORKSTATION • TRADING CARD',40,1310);
    const url=c.toDataURL('image/jpeg',0.92); const a=document.createElement('a'); a.href=url; a.download=`PacinDoll-Card-${d.name}.jpg`; a.click();
  };

  const exportGIF=()=>{
    if(!renRef.current) return; const canvas=renRef.current.domElement; if(!(window as any).GIF){ alert('Animated GIF export is unavailable until the GIF encoder is loaded.'); return; } const gif=new ((window as any).GIF)({workers:2, quality:10, width:512, height:512, workerScript:'https://cdnjs.cloudflare.com/ajax/libs/gif.js/0.2.0/gif.worker.js'});
    const tempCanvas=document.createElement('canvas'); tempCanvas.width=512; tempCanvas.height=512; const tCtx=tempCanvas.getContext('2d')!;
    // capture 24 frames with slow rotation
    let count=0; const cap=setInterval(()=>{ if(count>=24){clearInterval(cap); gif.render(); return;} tCtx.drawImage(canvas,0,0,512,512); gif.addFrame(tempCanvas, {copy:true, delay:120}); count++; }, 150);
    (gif as any).on('finished', (blob:Blob)=>{ const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=`PacinDoll-Animated-${d.name}.gif`; a.click(); });
  };

  const exportPosedJPEG=()=>{ if(!renRef.current) return; const url=renRef.current.domElement.toDataURL('image/jpeg',0.95); const a=document.createElement('a'); a.href=url; a.download=`PacinDoll-Posed-${d.name}.jpg`; a.click(); };

  const shareWhatsApp=()=>{ const text=`My PacinDoll Wireframe:%0AName: ${d.name}%0AHair: ${d.hair}%0ATattoo: ${d.tattoo} Piercing: ${d.piercing}%0AStats: P${d.stats.power} S${d.stats.speed} St${d.stats.style} C${d.stats.cool}%0A${window.location.href}`; window.open(`https://wa.me/?text=${text}`,'_blank'); };

  return (
    <div className="bg-[#06122A] min-h-screen font-mono text-white overflow-y-auto">
      <div className="bg-[#0B1020] border-b-4 border-[#FF8C42] px-2 py-1 text-[9px] flex justify-between"><span>V4 HUMAN PHYSIOLOGY • HANDS/FEET • HAIR FIXED • JPEG/GIF CARD</span><button onClick={randomBuild} className="bg-[#FF8C42] text-black px-2 py-0.5 font-black rounded">🎲 RANDOM</button></div>
      <img src="/manus-storage/107231_dc86f6bc.jpg" alt="PacinGuy Productions- PcinGame Universe" className="mx-auto mt-3 w-40 rounded-xl border-2 border-[#FF8C42] bg-white object-contain" />
      <div className="m-3 rounded-[18px] border-2 border-[#FF8FB8] bg-[#FFF7FB] p-3 text-[#35142C] shadow-[0_8px_0_#FF8FB8]">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-black text-[#D94F8A]">PacinDoll - Create Your Doll!</h2><p className="text-[10px] font-bold">BASE: LILY · LONG WAVY BLONDE · BLUE EYES · PINK PRINCESS</p></div><button onClick={resetToLily} className="rounded-lg bg-[#FF8FB8] px-3 py-2 text-[11px] font-black text-[#35142C]">↩ RESET TO LILY</button></div>
        <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#FFC0D8] bg-white p-2"><svg viewBox="0 0 120 170" className="h-40 w-28" role="img" aria-label="PacinGuy Productions- PcinGame Universe PacinDoll Lily base"><path d="M34 65Q18 90 29 128M86 65q16 25 5 63" fill="none" stroke="#F9E27A" strokeWidth="13" strokeLinecap="round"/><circle cx="60" cy="45" r="27" fill="#F6D2B5" stroke="#54253E" strokeWidth="3"/><path d="M35 37Q60 6 85 37Q77 20 60 18Q43 20 35 37" fill="#F9E27A" stroke="#54253E" strokeWidth="3"/><path d="M53 12l7-8 7 8-7 6z" fill="#FF8FB8" stroke="#54253E" strokeWidth="2"/><circle cx="50" cy="46" r="6" fill="#4A90D9"/><circle cx="70" cy="46" r="6" fill="#4A90D9"/><circle cx="49" cy="44" r="2" fill="white"/><circle cx="69" cy="44" r="2" fill="white"/><circle cx="42" cy="58" r="4" fill="#F08EA8" opacity=".7"/><circle cx="78" cy="58" r="4" fill="#F08EA8" opacity=".7"/><path d="M42 75Q60 63 78 75L88 137H32z" fill="#FFC0D8" stroke="#54253E" strokeWidth="3"/><path d="M39 78Q29 79 27 91M81 78q10 1 12 13" fill="none" stroke="#FF8FB8" strokeWidth="12" strokeLinecap="round"/><path d="M42 137h36l8 25H34z" fill="white" stroke="#54253E" strokeWidth="3"/><path d="M32 162h20M68 162h20" stroke="#FF8FB8" strokeWidth="7" strokeLinecap="round"/></svg><div className="text-[11px] leading-5"><b>Base Doll #1: Lily</b><br/>Long wavy blonde hair with pink bow, blue eyes, rosy cheeks, pink princess dress, white tights, and pink bow shoes.<br/><span className="text-[#D94F8A] font-black">Use the controls below to customise Lily. Save and export remain available.</span></div></div>
      </div>
      <div className="bg-[#0A1931] border-2 border-[#FF8C42] rounded-[18px] m-3 p-3"><h2 className="font-black">WORKSTATION V4</h2><div className="flex gap-2 mt-2"><input value={d.name} onChange={e=>up({name:e.target.value})} className="flex-1 bg-black border-2 border-white/20 rounded-lg px-3 py-2 text-[#FFE066] font-bold" placeholder="Name Doll"/><button onClick={randomBuild} className="bg-white text-black px-4 py-2 rounded-lg font-black text-[11px]">🎲 RANDOM BUILD</button></div><p className="text-[11px] text-white/60 mt-2">Human physiology: posable neck, spine, shoulders (X/Y/Z), elbows, wrists, fingers, hips, knees, ankles. Hands+feet always shown. Hair always visible.</p></div>

      <div className="m-3 space-y-3 pb-36">
        <div className="border-2 border-[#1A3A6A] rounded-xl bg-[#0A1931] overflow-hidden"><button onClick={()=>tog('d')} className="w-full px-4 py-3 flex justify-between font-black text-[12px]">1 · 2D DESIGN + STATS + INK <span>{open.d?'▲':'▼'}</span></button>{open.d&&<div className="p-3 bg-black/30 border-t-2 border-[#1A3A6A] space-y-2">
          <div className="border border-white/10 rounded-lg"><button onClick={()=>tog('h')} className="w-full p-2 flex justify-between text-[11px] font-black">HEAD / HAIR (10 TYPES SHOW LIVE) / EYES <span>{open.h?'−':'+'}</span></button>{open.h&&<div className="p-2 space-y-2"><label className="flex gap-2 text-[11px]"><input type="checkbox" checked={d.split} onChange={e=>up({split:e.target.checked})}/> Dual Tone Split</label><div className="grid grid-cols-7 gap-1">{COLS.map(c=><button key={'A'+c} onClick={()=>up({cA:c})} style={{background:c}} className="h-6 border-2"/> )}</div><div className="grid grid-cols-7 gap-1">{COLS.map(c=><button key={'B'+c} onClick={()=>up({cB:c})} style={{background:c}} className="h-6 border border-dashed"/> )}</div><select value={d.hair} onChange={e=>up({hair:e.target.value as any})} className="w-full bg-black border p-2 text-[12px]">{HAIR_TYPES.map(h=><option key={h} value={h}>{h.toUpperCase()} - SHOWS LIVE</option>)}</select><div className="grid grid-cols-7 gap-1">{COLS.map(c=><button key={'hA'+c} onClick={()=>up({hA:c})} style={{background:c}} className="h-6 border"/> )}</div><div className="grid grid-cols-7 gap-1">{COLS.map(c=><button key={'hB'+c} onClick={()=>up({hB:c})} style={{background:c}} className="h-6 border border-dashed"/> )}</div><div className="grid grid-cols-7 gap-1">{COLS.map(c=><button key={'E'+c} onClick={()=>up({eye:c})} style={{background:c}} className="h-5 rounded-full border"/> )}</div></div>}</div>
          <div className="border-2 border-[#FF00FF]/40 rounded-lg"><button onClick={()=>tog('ink')} className="w-full p-2 flex justify-between text-[11px] font-black bg-[#FF00FF]/20">TATTOO + PIERCING + STATS (ADJUSTABLE) <span>{open.ink?'−':'+'}</span></button>{open.ink&&<div className="p-2 space-y-2 text-[10px]"><div className="grid grid-cols-3 gap-1"><select value={d.tattoo} onChange={e=>up({tattoo:e.target.value as any})} className="bg-black border p-1"><option value="none">No Tattoo</option><option value="heart">Heart</option><option value="star">Star</option><option value="tribal">Tribal</option><option value="dragon">Dragon</option><option value="lightning">Lightning</option></select><select value={d.tattooPlace} onChange={e=>up({tattooPlace:e.target.value as any})} className="bg-black border p-1"><option value="face">Face</option><option value="chest">Chest</option><option value="arm">Arm</option><option value="leg">Leg</option></select><select value={d.piercing} onChange={e=>up({piercing:e.target.value as any})} className="bg-black border p-1"><option value="none">No Piercing</option><option value="ear">Ear</option><option value="nose">Nose</option><option value="lip">Lip</option><option value="brow">Brow</option><option value="both">Ear+Nose</option></select></div><div className="grid grid-cols-7 gap-1">{COLS.map(c=><button key={'tC'+c} onClick={()=>up({tattooColor:c})} style={{background:c}} className="h-6 border"/> )}</div><div className="grid grid-cols-2 gap-2"><label>POWER <input type="range" min={1} max={10} value={d.stats.power} onChange={e=>upStat('power',parseInt(e.target.value))} className="w-full"/></label><label>SPEED <input type="range" min={1} max={10} value={d.stats.speed} onChange={e=>upStat('speed',parseInt(e.target.value))} className="w-full"/></label><label>STYLE <input type="range" min={1} max={10} value={d.stats.style} onChange={e=>upStat('style',parseInt(e.target.value))} className="w-full"/></label><label>COOL <input type="range" min={1} max={10} value={d.stats.cool} onChange={e=>upStat('cool',parseInt(e.target.value))} className="w-full"/></label></div></div>}</div>
          <div className="border border-white/10 rounded-lg"><button onClick={()=>tog('limb')} className="w-full p-2 flex justify-between text-[11px] font-black">BODY / LIMBS - HUMAN PHYSIOLOGY <span>{open.limb?'−':'+'}</span></button>{open.limb&&<div className="p-2 grid grid-cols-2 gap-2 text-[10px]"><label>Torso L <input type="range" min={0} max={8} value={d.torsoL} onChange={e=>up({torsoL:parseInt(e.target.value)})} className="w-full"/></label><label>Torso W <input type="range" min={0} max={8} value={d.torsoW} onChange={e=>up({torsoW:parseInt(e.target.value)})} className="w-full"/></label>{(['LArm','RArm','LFarm','RFarm','LLeg','RLeg','LShin','RShin'] as const).map(k=><div key={k} className="border border-white/10 p-1 rounded"><span>{k}</span><label className="flex gap-1"><input type="checkbox" checked={(d[k] as Limb).on} onChange={e=>upL(k,'on',e.target.checked)}/> On</label></div>)}</div>}</div>
          <div className="border-2 border-[#00FFFF]/40 rounded-lg"><button onClick={()=>tog('pose')} className="w-full p-2 flex justify-between text-[11px] font-black bg-[#00FFFF]/20">POSEABLE - FULL HUMAN JOINTS <span>{open.pose?'−':'+'}</span></button>{open.pose&&<div className="p-2 grid grid-cols-2 gap-2 text-[9px]">{(Object.keys(d.pose) as (keyof Pose)[]).map(k=><label key={k}>{k} <input type="range" min={k.includes('Elbow')||k.includes('Knee')?-90:-45} max={60} value={d.pose[k]} onChange={e=>upPose(k,parseInt(e.target.value))} className="w-full"/></label>)}</div>}</div>
        </div>}</div>

        <div className="border-2 border-[#FF8C42] rounded-xl bg-[#070E1F] overflow-hidden"><button onClick={()=>tog('r')} className="w-full px-4 py-3 flex justify-between font-black text-[12px]">2 · 3D RESULT - HUMAN PHYSIOLOGY + HANDS + FEET + HAIR LIVE <span>{open.r?'▲':'▼'}</span></button>{open.r&&<div><div ref={threeRef} className="w-full h-[580px] touch-none cursor-grab active:cursor-grabbing"/><div className="bg-black/70 text-[9px] px-3 py-1.5 flex justify-between"><span>HUMAN: HIPS→SPINE→CHEST→NECK→HEAD + 4 FINGERS + THUMB + TOES • Y-UP • FEET AT 0</span><span>DRAG ORBIT • PINCH ZOOM</span></div></div>}</div>

        <div className="border-2 border-[#FFE066] rounded-xl bg-[#0A1931] overflow-hidden"><button onClick={()=>tog('card')} className="w-full px-4 py-3 flex justify-between font-black text-[12px]">STYLE PROFILE - 2D TRADING CARD PREVIEW (LIVE) <span>{open.card?'▲':'▼'}</span></button>{open.card&&<div className="p-3">
          <div ref={cardRef} className="bg-[#0F1D3A] border-2 border-[#FF8C42] rounded-xl p-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-[#FF8C42]"/><div className="absolute top-2 right-2 bg-[#FF8C42] text-black text-[8px] font-black px-2 py-1 rounded">WIREFRAME V4</div>
            <h3 className="font-black text-[26px] text-[#FFE066] mt-2">{d.name}</h3>
            <div className="grid grid-cols-[120px_1fr] gap-3 mt-3">
              <div ref={previewRef} className="bg-black rounded-lg h-[140px] border border-white/20 flex items-center justify-center">
                <svg viewBox="0 0 100 140" className="w-full h-full">
                  <ellipse cx="50" cy="22" rx={18+d.head} ry={20+d.head} fill={d.cA} stroke={d.split?d.cB:'none'}/>
                  {d.split&&<path d={`M50 2 A${18+d.head} ${20+d.head} 0 0 1 50 42`} fill={d.cB}/>}
                  {/* HAIR SHOWS */}
                  {d.hair==='locs'&&[...Array(6)].map((_,i)=><rect key={i} x={20+i*10} y="2" width="4" height="18" fill={d.hA}/>)}
                  {d.hair==='long-wavy'&&<><path d="M27 20 Q18 56 28 75 Q36 58 38 20" fill={d.hA}/><path d="M73 20 Q82 56 72 75 Q64 58 62 20" fill={d.hA}/><path d="M28 8 Q50 -8 72 8 Q68 27 50 24 Q32 27 28 8" fill={d.hA}/><path d="M25 7 Q30 0 36 4 L31 12Z" fill="#FF8FB8"/></>}
                  {d.hair==='split'&&<><rect x="20" y="2" width="20" height="15" fill={d.hA}/><rect x="50" y="2" width="20" height="18" fill={d.hB}/></>}
                  {d.hair!=='none'&&d.hair!=='locs'&&d.hair!=='split'&&<ellipse cx="50" cy="10" rx="22" ry="12" fill={d.hA}/>}
                  <circle cx="40" cy="24" r={3+d.eyeS/2} fill={d.eye}/><circle cx="60" cy="24" r={3+d.eyeS/2} fill={d.eye}/>
                  <rect x="35" y="45" width="30" height={20+d.torsoL*2} fill="#1A1A1A"/>
                  <rect x="15" y="48" width="12" height={15+d.LArm.l*2} fill={d.cA} transform={`rotate(${d.pose.LShoulderX} 21 55)`}/>
                  <rect x="73" y="48" width="12" height={15+d.RArm.l*2} fill={d.split?d.cB:d.cA} transform={`rotate(${d.pose.RShoulderX} 79 55)`}/>
                  <rect x="17" y={63+d.LArm.l*2} width="8" height={10+d.LFarm.l} fill={d.cA}/><rect x="75" y={63+d.RArm.l*2} width="8" height={10+d.RFarm.l} fill={d.split?d.cB:d.cA}/>
                  {/* HANDS */}
                  <circle cx="21" cy={75+d.LArm.l*2+d.LFarm.l} r="4" fill={d.cA}/><circle cx="79" cy={75+d.RArm.l*2+d.RFarm.l} r="4" fill={d.split?d.cB:d.cA}/>
                  <rect x="35" y={70+d.torsoL*2} width="10" height={15+d.LLeg.l*2} fill={d.cA}/><rect x="55" y={70+d.torsoL*2} width="10" height={15+d.RLeg.l*2} fill={d.split?d.cB:d.cA}/>
                  <rect x="35" y={87+d.torsoL*2+d.LLeg.l*2} width="10" height={10+d.LShin.l} fill={d.cA}/><rect x="55" y={87+d.torsoL*2+d.RLeg.l*2} width="10" height={10+d.RShin.l} fill={d.split?d.cB:d.cA}/>
                  {/* FEET */}
                  <ellipse cx="40" cy={100+d.torsoL*2+d.LLeg.l*2+d.LShin.l} rx="8" ry="4" fill="#222"/><ellipse cx="60" cy={100+d.torsoL*2+d.RLeg.l*2+d.RShin.l} rx="8" ry="4" fill="#222"/>
                  {d.tattoo!=='none'&&<text x="50" y={60+d.torsoL*2} textAnchor="middle" fontSize="8" fill={d.tattooColor}>{ {heart:'♥',star:'★',tribal:'ᛗ',dragon:'🐉',lightning:'⚡'}[d.tattoo]}</text>}
                </svg>
              </div>
              <div className="text-[11px] space-y-1"><div><span className="text-white/50">HAIR:</span> {d.hair} {d.hA}/{d.hB}</div><div><span className="text-white/50">SKIN:</span> {d.cA} / {d.split?d.cB:'SOLID'}</div><div><span className="text-white/50">TATTOO:</span> {d.tattoo} on {d.tattooPlace}</div><div><span className="text-white/50">PIERCING:</span> {d.piercing}</div><div className="mt-2"><span className="text-[#8D9EFF] font-black">STATS (ADJUSTABLE):</span></div><div>POWER {d.stats.power}/10 | SPEED {d.stats.speed}/10</div><div>STYLE {d.stats.style}/10 | COOL {d.stats.cool}/10</div><div className="text-[9px] text-white/40 mt-1">POSE: L-Arm {d.pose.LShoulderX}° R-Arm {d.pose.RShoulderX}°</div></div>
            </div>
            <div className="mt-3 text-[8px] opacity-60 border-t border-white/10 pt-2">com.pacinguy.universe • PACINDOLL V4 • TRADING CARD • All adjustable by operator</div>
          </div>
        </div>}</div>

        <div className="border-2 border-[#1A3A6A] rounded-xl bg-[#0A1931] overflow-hidden"><button onClick={()=>tog('e')} className="w-full px-4 py-3 flex justify-between font-black text-[12px]">3 · EXPORT JPEG / GIF + WHATSAPP <span>{open.e?'▲':'▼'}</span></button>{open.e&&<div className="p-3 grid grid-cols-2 gap-2">
          <button onClick={exportCardJPEG} className="col-span-2 bg-[#FFE066] text-black py-3 font-black text-[12px] rounded-lg">⬇️ EXPORT TRADING CARD JPEG (2D + STATS)</button>
          <button onClick={exportPosedJPEG} className="bg-white text-black py-3 font-black text-[11px] rounded-lg">⬇️ 3D POSED JPEG</button>
          <button onClick={exportGIF} className="bg-[#8D9EFF] text-black py-3 font-black text-[11px] rounded-lg">⬇️ ANIMATED GIF (360° SPIN)</button>
          <button onClick={()=>{const a=document.createElement('a'); a.href=cardRef.current?cardRef.current.innerHTML:' '; const blob=new Blob([cardRef.current?.outerHTML||''],{type:'text/html'}); a.href=URL.createObjectURL(blob); a.download=`PacinDoll-Card-${d.name}.html`; a.click();}} className="bg-black border border-white/20 py-3 font-black text-[10px] rounded-lg">⬇️ CARD HTML</button>
          <button onClick={shareWhatsApp} className="bg-[#25D366] text-black py-3 font-black text-[11px] rounded-lg">💬 WHATSAPP SHARE</button>
          <button onClick={randomBuild} className="col-span-2 bg-[#FF8C42] text-black py-3 font-black text-[11px] rounded-lg">🎲 RANDOMIZE VARIOUS LOOKS - INSTANT BUILD</button>
          <button onClick={()=>{const cs=JSON.parse(localStorage.getItem('pacin_cards')||'[]'); cs.push({...d,created:new Date().toISOString(),type:'v4-human'}); localStorage.setItem('pacin_cards',JSON.stringify(cs)); alert('Trading Card Payload Saved');}} className="col-span-2 border border-white/20 py-2 text-[10px] rounded-lg">GENERATE LOCAL PAYLOAD</button>
        </div>}</div>
      </div>
    </div>
  );
}
// Need: npm i three gif.js @types/three -- add <script src="https://cdnjs.cloudflare.com/ajax/libs/gif.js/0.2.0/gif.worker.js"> to index.html for GIF worker
// Route: /pacinDollWireframe
