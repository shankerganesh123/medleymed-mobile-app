/* Usage: NODE_PATH=<node_modules with playwright-core and three@0.170> node render.js [name ...] */
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path');
const three=path.resolve(path.dirname(require.resolve('three')),'..'),out=path.join(__dirname,'../assets/art');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('http://art.local/**',r=>{const u=new URL(r.request().url()).pathname;if(u==='/')return r.fulfill({contentType:'text/html',body:`<style>@font-face{font-family:Jakarta;font-weight:200 800;src:url(/f1)}@font-face{font-family:Jakarta;font-weight:200 800;src:url(/f2);unicode-range:U+20A0-20C4}</style><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><script type="module">import {models,render} from '/models.js';await document.fonts.load('800 20px Jakarta','A');await document.fonts.load('800 20px Jakarta','₹');window.art={names:Object.keys(models),render}</script>`});
 if(u.endsWith('.svg'))return r.fulfill({contentType:'image/svg+xml',body:fs.readFileSync(path.join(__dirname,'../assets/logo',u))});
 const f=u==='/f1'?path.join(__dirname,'../assets/pjs-latin.woff2'):u==='/f2'?path.join(__dirname,'../assets/pjs-latin-ext.woff2'):u==='/models.js'?path.join(__dirname,'models.js'):path.join(three,u.slice(7));r.fulfill({contentType:f.endsWith('.js')?'text/javascript':'font/woff2',body:fs.readFileSync(f)})});
await p.goto('http://art.local/');await p.waitForFunction('window.art');
await p.evaluate(async()=>{window.LOGO={};for(const n of ['logo','mark']){const i=new Image;i.src='/'+n+'.svg';await i.decode();LOGO[n]=i}});
const names=(process.argv.length>2?process.argv.slice(2):await p.evaluate('art.names'));
for(const n of names.filter(n=>n!=='drive'&&n!=='parts')){const d=await p.evaluate(n=>art.render(n,{city:900,mark3d:900,pillnavy:260,pillteal:260,tablet:260,parcel:200,drivewheel:160}[n]||480),n);fs.writeFileSync(path.join(out,n+'.webp'),Buffer.from(d.split(',')[1],'base64'))}
/* Login scene: the city picture split into parts that can move. Wheels are a six-frame strip (one bolt step). */
if(process.argv.length<=2||names.includes('city')){const save=(n,d)=>fs.writeFileSync(path.join(out,n+'.webp'),Buffer.from(d.split(',')[1],'base64'));
 for(const [n,o] of [['cityshop',{show:[0]}],['cityvan',{show:[1],wheels:'hide'}],['citybox1',{show:[2]}],['citybox2',{show:[3],nofloor:true}]])save(n,await p.evaluate(o=>art.render('city',900,o),o));
 const w=await p.evaluate(async()=>{const f=[];for(let i=0;i<6;i++){const m=new Image;m.src=art.render('city',900,{show:[1],wheels:'only',turn:i*Math.PI/15});await m.decode();f.push(m)}
  const c=document.createElement('canvas');c.width=c.height=900;const x=c.getContext('2d');x.drawImage(f[0],0,0);const d=x.getImageData(0,0,900,900).data;let a=[900,900,0,0];for(let i=0;i<810000;i++)if(d[i*4+3]>8){const u=i%900,v=i/900|0;a=[Math.min(a[0],u),Math.min(a[1],v),Math.max(a[2],u),Math.max(a[3],v)]}
  a=[a[0]-3,a[1]-3,a[2]+4,a[3]+4];const W=a[2]-a[0],H=a[3]-a[1];c.width=W;c.height=H*6;f.forEach((m,i)=>x.drawImage(m,a[0],a[1],W,H,0,i*H,W,H));return {a,d:c.toDataURL('image/webp',.86)}});
 save('citywheels',w.d);console.log('wheels box /900',w.a,'van path',JSON.stringify(await p.evaluate(()=>art.render('city',900,{probe:[[1,[0,0,0]],[1,[-5,0,0]],[1,[-5,1,0]],[1,[0,1,0]],[1,[4,0,0]],[1,[4,1,0]],[1,[-1.9,.8,0]],[2,[0,0,0]],[3,[0,0,0]],[0,[0,1,1]]]}))))}
/* Home hero: side-view van in layers that share one frame. */
if(names.includes('drive')){for(const [n,i] of [['drivebody',0],['drivecab',1],['driver',2]])fs.writeFileSync(path.join(out,n+'.webp'),Buffer.from((await p.evaluate(i=>art.render('drive',720,{show:[i]}),i)).split(',')[1],'base64'));
 console.log('drive: wheel centres, wheel top, ground',JSON.stringify(await p.evaluate(()=>art.render('drive',720,{probe:[[3,[-1.12,.38,.9]],[3,[1.24,.38,.9]],[3,[1.24,.74,.9]],[3,[0,.02,.9]],[0,[0,2.21,.8]],[0,[-1.95,1,.8]],[0,[2.21,1,.8]]]}))))}
/* Banner scenes: the same pictures, split into the parts that move. File name, model, options. */
const PARTS=[['cash-1','cash',{show:[0]}],['cash-2','cash',{show:[1],nofloor:true}],['cash-3','cash',{show:[2],nofloor:true}],['cash-4','cash',{show:[3,4,5,6,7]}],['cash-5','cash',{show:[8,9,10],nofloor:true}],['cash-6','cash',{show:[11],nofloor:true}],
 ['boxes-1','boxes',{show:[0]}],['boxes-2','boxes',{show:[1]}],['boxes-3','boxes',{show:[2],nofloor:true}],['boxes-4','boxes',{show:[3]}],['boxes-5','boxes',{show:[4]}],
 ['safe-1','safe',{show:[0,1,2,3,5,6,7,8]}],['safe-2','safe',{show:[9]}],['safe-3','safe',{show:[10,11]}],
 ['receipt-1','receipt',{show:[0]}],['receipt-2','receipt',{show:[1]}],['receipt-3','receipt',{show:[2,3]}],
 ['trophy-1','trophy',{show:[3,4]}],['trophy-2','trophy',{show:[0,1,2],nofloor:true}],
 ['clip-1','clipboard',{show:[0],arg:0}],['clip-2','clipboard',{show:[0],arg:1}],['clip-3','clipboard',{show:[0],arg:2}],['clip-4','clipboard',{show:[1],nofloor:true}],['marker','pin',{show:[4],nofloor:true,arg:'#1CC5DC'}]];
if(process.argv.length<=2||names.includes('parts')){for(const [f,m,o] of PARTS)fs.writeFileSync(path.join(out,f+'.webp'),Buffer.from((await p.evaluate(([m,o])=>art.render(m,360,o),[m,o])).split(',')[1],'base64'));
 const w=await p.evaluate(async()=>{const f=[];for(let i=0;i<12;i++){const m=new Image;m.src=art.render('safe',360,{show:[4],nofloor:true,dial:i*Math.PI/36});await m.decode();f.push(m)}const c=document.createElement('canvas');c.width=c.height=360;const x=c.getContext('2d');let a=[360,360,0,0];for(const m of f){x.clearRect(0,0,360,360);x.drawImage(m,0,0);const d=x.getImageData(0,0,360,360).data;for(let i=0;i<129600;i++)if(d[i*4+3]>8){const u=i%360,v=i/360|0;a=[Math.min(a[0],u),Math.min(a[1],v),Math.max(a[2],u),Math.max(a[3],v)]}}a=[a[0]-2,a[1]-2,a[2]+3,a[3]+3];const W=a[2]-a[0],H=a[3]-a[1];c.width=W;c.height=H*12;f.forEach((m,i)=>x.drawImage(m,a[0],a[1],W,H,0,i*H,W,H));return {a,d:c.toDataURL('image/webp',.88)}});
 fs.writeFileSync(path.join(out,'dial.webp'),Buffer.from(w.d.split(',')[1],'base64'));console.log('dial box /360',w.a)}
console.log(names.length,'rendered');await b.close()})()
