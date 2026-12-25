/* Components. Screens are composed only from these functions; no screen has its own CSS. */
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rs=n=>'₹'+Number(n||0).toLocaleString('en-IN');
const fmtDate=d=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(d||'');return m?`${+m[3]} ${'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m[2]-1]} ${m[1]}`:'Not set'};

const ALIAS={message:'message-square-text',home:'house',handover:'arrow-left-right',receipt:'receipt-text',back:'chevron-left',arrow:'arrow-right',chevron:'chevron-right',alert:'triangle-alert',pin:'map-pin',box:'package',cash:'banknote',qr:'qr-code',cheque:'scroll-text',sync:'refresh-cw',calendar:'calendar-days',logout:'log-out',edit:'pencil',shield:'shield-check'};
const ic=(n,cls='')=>`<svg class="ic ${cls}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[ALIAS[n]||n]||ICONS.info}</svg>`;
/* Logo artwork is used as supplied: full colour, on white or ice only, never recoloured. */
const logo=(h=26)=>`<img class="logo" src="${LOGO.logo}" alt="MedleyMed" style="height:${h}px">`;
const markImg=(h=28)=>`<img class="logo" src="${LOGO.mark}" alt="" style="height:${h}px">`;
/* Brand motif: the folded petals of the logo, as light on the hero. */
const petals=()=>`<svg class="petals" viewBox="0 0 505 505" aria-hidden="true"><path d="M252 88 208 43A117 117 0 1 0 42 208L252 414Z"/><path opacity=".7" d="M252 88 297 43A117 117 0 1 1 463 208L252 414Z"/><path opacity=".5" d="M90 253 42 299A117 117 0 0 0 208 465L252 422V412ZM415 253 463 299A117 117 0 0 1 297 465L252 422V412Z"/></svg>`;

/* 3D illustrations: decorative, so hidden from screen readers. */
const art=(name,size)=>`<img class="art" src="${ART[name]}" alt="" draggable="false" style="--w:${size}px">`;

/* Login scene: one distributor-to-pharmacy delivery, in separate layers. At rest it shows the finished delivery. */
let sceneStill=false;
const layer=n=>`<img src="${ART[n]}" alt="" draggable="false">`;
const chip=(cls,icon,a,b='')=>`<span class="chip3 ${cls}"><i>${ic(icon)}</i><span><b>${a}</b>${b?`<small>${b}</small>`:''}</span></span>`;
const cityScene=t=>`<div class="city ${sceneStill?'still':''}" aria-hidden="true"><span class="shop">${layer('cityshop')}</span><span class="ping"></span><span class="crate c1">${layer('citybox1')}</span><span class="crate c2">${layer('citybox2')}</span><span class="van"><span class="nod">${layer('cityvan')}</span><i class="wheels" style="background-image:url(${ART.citywheels})"></i><i class="wheels spin" style="background-image:url(${ART.citywheels})"></i></span>${chip('order','box',t[0],t[1])}${chip('done','check',t[2])}${chip('paid','hand-coins',t[3],t[4])}</div><button class="scenebtn" data-act="scene" aria-label="${sceneStill?'Play':'Pause'} animation">${sceneStill?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.500-6.500z"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/></svg>'}</button>`;

/* Actions */
const btn=(label,act,kind='primary',o={})=>{const arrow=o.arrow&&!o.chip;return `<button class="btn ${kind} ${arrow?'arrow':''} ${o.chip?'has-chip':''} ${o.sm?'sm':''}" data-act="${act}" ${o.off?'disabled':''}>${o.icon?ic(o.icon):''}<span>${label}</span>${o.chip?`<span class="chip" ${o.live?`data-live="${o.live}"`:''}>${o.chip}</span>`:''}${arrow?`<span class="go">${ic('arrow')}</span>`:''}</button>`};
const go=(label,id,kind,o)=>btn(label,'go:'+id,kind,o);
const demoBtn=(label,act)=>btn('Demo: '+label,act,'demo');
const pair=(a,b)=>`<div class="pair">${a}${b}</div>`;
const link=(label,act,icon)=>`<button class="link" data-act="${act}">${icon?ic(icon):''}${label}</button>`;
const iconBtn=(icon,label,act,count)=>`<button class="iconbtn" data-act="${act}" aria-label="${label}">${ic(icon)}${count?`<span class="count">${count}</span>`:''}</button>`;

/* Labels */
const TAGIC={good:'check',warn:'clock',bad:'triangle-alert'};
const tag=(text,cls='',icon=TAGIC[cls])=>`<span class="tag ${cls}">${icon?ic(icon):''}${text}</span>`;
const sym=(icon,cls='')=>`<span class="sym ${cls}">${ic(icon)}</span>`;
const notice=(text,kind='',icon)=>`<div class="notice ${kind}">${ic(icon||{good:'check',warn:'alert',bad:'lock'}[kind]||'info')}<div>${text}</div></div>`;
const demoHint=t=>`<div class="demo-hint">${t}</div>`;
const hint=t=>`<p class="hint">${t}</p>`;
const sec=(t,r='')=>`<div class="sec"><h2>${t}</h2>${r?`<span>${r}</span>`:''}</div>`;
const lede=(t,d='',pic='')=>`<div class="lede"><div class="grow"><h2>${t}</h2>${d?`<p>${d}</p>`:''}</div>${pic?art(pic,112):''}</div>`;

/* Containers */
const card=(x,cls='')=>`<div class="card ${cls}">${x}</div>`;
const kv=(l,v,cls='',live='')=>`<div class="kv ${cls}"><span>${l}</span><b ${live?`data-live="${live}"`:''}>${v}</b></div>`;
const facts=(...rows)=>card(rows.join(''),'flush');
const strip=(...c)=>`<div class="strip" style="--n:${c.length}">${c.map(([l,v])=>`<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>`;
/* Summary: a gauge tile that leads, plus one or two side tiles [label, value, meter]. Overlaps the hero edge. */
const gauge=(pct,warn,cap)=>{const v=Math.max(0,Math.min(100,pct)),a=Math.PI*(1-v/100);return `<span class="gauge ${warn&&pct>=90?'warn':''}" role="img" aria-label="${pct} percent ${cap}"><svg viewBox="0 0 160 88" aria-hidden="true"><path class="ticks" pathLength="100" d="M28 80A52 52 0 0 1 132 80"/><path class="rail" d="M10 80A70 70 0 0 1 150 80"/>${v>0?`<path class="on" pathLength="100" stroke-dasharray="${v} 200" d="M10 80A70 70 0 0 1 150 80"/><circle class="bead" cx="${(80+70*Math.cos(a)).toFixed(2)}" cy="${(80-70*Math.sin(a)).toFixed(2)}" r="3"/>`:''}</svg><span class="mid"><b>${pct}<small>%</small></b><span class="note">${cap}</span></span></span>`};
const stopDots=(done,total)=>`<span class="stopdots" role="img" aria-label="${done} of ${total} stops done">${Array.from({length:total},(_,i)=>`<i style="--k:${i}" class="${i<done?'on':i===done?'next':''}"></i>`).join('')}</span><span class=\"note\">${done} of ${total} done</span>`;
const miniBar=(v,max,note,warn)=>`<span><span class="minibar ${warn&&v/max>=.9?'warn':''}" aria-hidden="true"><i style="width:${Math.min(100,v/max*100).toFixed(0)}%"></i></span><span class="note">${note}</span></span>`;
const summary=({label,value,note,of:[a,b],cap,warn,items})=>`<div class="bento n${items.length}"><div class="stat lead">${gauge(b?Math.round(a/b*100):0,warn,cap)}<dl class="lead-row"><dt>${label}</dt><dd>${value}</dd><dd class="note">${note}</dd></dl></div>${items.map(([l,v,x='',i=''])=>`<div class="stat aux">${i?`<span class="glyph" aria-hidden="true">${ic(i)}</span>`:''}<dl><dt>${l}</dt><dd>${v}</dd></dl>${x}</div>`).join('')}</div>`;
/* The Home van, side on, with its driver. The street is one 484-unit loop (6.6 turns, a whole number of wheel bolts), so the wheels always match the road.
   It pulls away from a pharmacy, cruises and stops at the next one. */
const street=()=>{const b=(x,w,h,o)=>`<rect x="${x}" y="${104-h}" width="${w}" height="${h}" rx="5" opacity="${o}"/>`,win=(x,y,c,r)=>Array.from({length:c*r},(_,i)=>`<rect x="${x+(i%c)*11}" y="${y+(i/c|0)*13}" width="5" height="7" rx="1.5" opacity=".16"/>`).join(''),tree=(x,s=1)=>`<g opacity=".17"><circle cx="${x}" cy="${104-24*s}" r="${11*s}"/><rect x="${x-1.5}" y="${104-20*s}" width="3" height="${20*s}"/></g>`;
 return `<svg viewBox="0 0 484 112" fill="#fff">${b(0,46,62,.1)}${win(9,52,3,3)}<rect x="78" y="-4" width="108" height="108" rx="8" opacity=".3"/><rect x="122" y="3" width="20" height="20" rx="6"/><path d="M132 8v10M127 13h10" stroke="#18A0B8" stroke-width="3.500" stroke-linecap="round"/><g opacity=".5"><rect x="90" y="10" width="22" height="5" rx="2.500"/><rect x="152" y="10" width="22" height="5" rx="2.500"/></g>${tree(214)}${b(240,40,76,.1)}${win(249,38,2,4)}${b(284,54,50,.13)}${win(294,62,3,2)}${tree(358,.8)}${b(380,44,84,.1)}${win(388,30,3,4)}${tree(444)}${b(462,22,48,.1)}</svg>`};
const drive=()=>{const st=street();return `<span class="drive" aria-hidden="true"><span class="far"><span class="run">${st}${st}</span></span><span class="road"><i></i></span><span class="rig"><span class="shade"></span><span class="sway">${layer('drivecab')}<span class="who">${layer('driver')}</span>${layer('drivebody')}</span><span class="tyre back">${layer('drivewheel')}</span><span class="tyre">${layer('drivewheel')}</span></span></span>`};
/* Banner scenes: each picture is built from its own parts, and the parts act out what the screen is about. At rest every scene is complete. */
const part=(f,cls='')=>`<img class="${f} ${cls}" src="${ART[f]}" alt="" draggable="false">`;
const spark=n=>`<svg class="spark s${n}" viewBox="0 0 20 20"><path d="M10 0q1.200 8.800 10 10-8.800 1.200-10 10-1.200-8.800-10-10 8.800-1.200 10-10z"/></svg>`;
const bill=()=>part('receipt-1')+part('receipt-2')+part('receipt-3');
const SCENES={
 cash:()=>[1,2,3,4,5,6].map(i=>part('cash-'+i)).join(''),
 boxes:()=>[1,2,3,4,5].map(i=>part('boxes-'+i)).join(''),
 safe:()=>`${part('safe-1')}<i class="dial" style="background-image:url(${ART.dial})"></i>${part('safe-2')}${part('safe-3')}`,
 receipt:bill,
 discount:()=>`${bill()}<span class="pct">${ic('percent')}</span>`,
 trophy:()=>`${part('trophy-1')}<span class="cup">${part('trophy-2')}<i class="sheen" style="-webkit-mask-image:url(${ART['trophy-2']});mask-image:url(${ART['trophy-2']})"><b></b></i></span>${spark(1)}${spark(2)}${spark(3)}`,
 clipboard:()=>[1,2,3,4].map(i=>part('clip-'+i)).join(''),
 visit:()=>part('store')+part('marker'),
 dropoff:()=>part('store')+part('parcel','one')+part('parcel','two')};
const scene=n=>`<span class="art fx" style="--w:136px" aria-hidden="true">${SCENES[n]()}</span>`;
const hero=({cap,right='',big='',lead='',body='',panel,cta='',pic='',drive='',below=''})=>`<section class="hero ${panel?'haspanel':''} ${drive?'homehero':''}"><span class="orbs" aria-hidden="true"><i></i><i></i><i></i><i></i></span>${petals()}<div class="split"><div class="grow">${right}<div class="cap">${cap}</div>${lead?`<div class="lead">${lead}</div>`:''}${big?`<div class="big">${big}</div>`:''}${body}</div>${drive||(pic?scene(pic):'')}</div>${below}${cta}</section>${panel?summary(panel):''}`;
const row=(name,sub,icon,act,end='',o={})=>`<button class="row" data-act="${act}" ${o.search?`data-search="${esc(o.search)}"`:''}>${sym(icon,o.cls)}<span class="grow"><strong>${name}</strong><span class="sub">${sub}</span></span>${end?`<span class="end">${end}</span>`:''}${ic('chevron','chev')}</button>`;
const line=(name,sub,icon,end='',cls='')=>`<div class="row">${sym(icon,cls)}<span class="grow"><strong>${name}</strong>${sub?`<span class="sub">${sub}</span>`:''}</span>${end?`<span class="end">${end}</span>`:''}</div>`;
/* Every retailer row has the same anatomy: number, name, place, amount, status. */
const step=(n,name,sub,act,end,state='')=>`<button class="step ${state}" data-act="${act}" data-search="${esc((name+' '+sub).toLowerCase())}"><span class="node">${state==='done'?ic('check'):state==='fail'?ic('alert'):n}</span><span class="grow"><strong class="t-label">${name}</strong><span class="sub">${sub}</span></span><span class="end">${end}</span></button>`;

/* Forms */
const field=(label,key,type='text',extra='',o={})=>o.pre==='₹'?`<label class="field">${label}<span class="box"><span class="pre">₹</span><input type="text" inputmode="numeric" autocomplete="off" data-money data-field="${key}" value="${s[key]===''||s[key]==null||Number.isNaN(s[key])?'':Number(s[key]).toLocaleString('en-IN')}" placeholder="0"></span></label>`:`<label class="field">${label}<span class="box">${o.pre?`<span class="pre">${o.pre}</span>`:''}<input type="${type}" data-field="${key}" value="${esc(s[key])}" ${extra}></span></label>`;
const amountField=(label,key)=>`<label class="amount"><span>${label}</span><div>₹<input type="text" inputmode="numeric" autocomplete="off" data-money data-field="${key}" value="${s[key]?Number(s[key]).toLocaleString('en-IN'):''}" placeholder="0"></div></label>`;
const selectField=(label,key,opts)=>`<label class="field">${label}<span class="box"><select data-field="${key}">${opts.map(o=>`<option ${s[key]===o?'selected':''}>${esc(o)}</option>`).join('')}</select></span></label>`;
let uid='';
const radios=(key,opts)=>`<div class="picks" role="radiogroup">${opts.map(o=>`<label class="pick ${s[key]===o?'on':''}"><input type="radio" name="${uid+key}" data-radio="${key}" value="${esc(o)}" ${s[key]===o?'checked':''}><span class="grow">${esc(o)}</span></label>`).join('')}</div>`;
const check=(key,i,on,name,sub='',end='',off=false)=>`<label class="pick ${on?'on':''} ${off?'off':''}"><input type="checkbox" data-check="${key}:${i}" ${on?'checked':''} ${off?'disabled':''}><span class="grow"><strong>${name}</strong>${sub?`<span class="sub">${sub}</span>`:''}</span>${end?`<span class="end">${end}</span>`:''}</label>`;
const picks=x=>`<div class="picks">${x}</div>`;
const toggle=(key,label,sub='')=>`<label class="pick"><span class="grow"><strong>${label}</strong>${sub?`<span class="sub">${sub}</span>`:''}</span><input type="checkbox" role="switch" class="switch" data-toggle="${key}" ${s[key]?'checked':''}></label>`;
const seg=(key,act,opts,label)=>`<div class="seg" role="group" aria-label="${label}">${opts.map(o=>`<button class="${s[key]===o?'on':''}" aria-pressed="${s[key]===o}" data-act="${act}:${o}">${o}</button>`).join('')}</div>`;
const langToggle=()=>`<div class="lang2" role="group" aria-label="Language">${[['English','EN'],['हिंदी','हिं']].map(([l,t])=>`<button class="${s.language===l?'on':''}" aria-pressed="${s.language===l}" aria-label="${l}" data-act="lang:${l}">${t}</button>`).join('')}</div>`;
/* One-time code. The ring round the phone has one segment per digit; it spins while checking, turns green when right, red when wrong. */
const otpScene=()=>`<div class="scene otpscene" aria-hidden="true"><div class="lockup"><svg class="arc" viewBox="0 0 160 160"><circle cx="80" cy="80" r="74"/><circle class="on none" cx="80" cy="80" r="74" pathLength="6" stroke-dasharray="0 12"/></svg><span class="disc"><svg viewBox="0 0 64 64"><path class="shackle" d="M21 30V21a11 11 0 0 1 22 0v9"/><rect class="case" x="13" y="28" width="38" height="29" rx="9"/><path class="key" d="M32 39.500v6"/><path class="tick" pathLength="1" d="M24.500 43l5.200 5.200 9.800-10.400"/></svg></span></div></div>`;
/* Shared by login and both code screens: two-line headline, number field, footnote. */
const pitch=(a,b,sub)=>`<div class="pitch"><h2>${a}<em><span>${b}</span></em></h2><p>${sub}</p></div>`;
const terms=t=>`<p class="terms">${ic('shield')}<span>${t}</span></p>`;
const groupPhone=d=>d.length>5?d.slice(0,5)+' '+d.slice(5):d;
const phoneField=label=>`<label class="phonefield ${/^\d{10}$/.test(s.phone)?'ok':''}"><span class="lbl">${label}</span><span class="line"><span class="pre"><svg viewBox="0 0 24 16" aria-hidden="true"><path fill="#F93" d="M0 0h24v5.300H0z"/><path fill="#fff" d="M0 5.300h24v5.400H0z"/><path fill="#138808" d="M0 10.700h24V16H0z"/><circle cx="12" cy="8" r="2" fill="none" stroke="#000080" stroke-width=".7"/></svg>+91</span><input type="tel" data-field="phone" value="${esc(groupPhone(s.phone))}" inputmode="numeric" autocomplete="tel-national"><span class="valid">${ic('check')}</span></span></label>`;
const lookPicker=()=>`<div class="looks" role="group" aria-label="Appearance">${[['light','Light','sun'],['dark','Dark','moon']].map(([k,n,i])=>`<button class="${theme===k?'on':''}" aria-pressed="${theme===k}" data-act="theme:${k}"><span class="pv ${k==='dark'?'d':''}">${ic(i)}<i></i><i></i><i></i></span><span class="nm">${n}<u>${ic('check')}</u></span></button>`).join('')}</div>`;
const otp=()=>`<div class="otp" role="group" aria-label="Six digit verification code">${Array.from({length:6},(_,i)=>`<input aria-label="Digit ${i+1}" inputmode="numeric" maxlength="1" ${i===0?'autocomplete="one-time-code"':''} data-otp="${i}" style="--k:${i}">`).join('')}</div><p class="otpsay" role="status" data-otp-say>Checked automatically after the sixth digit</p>`;
const resend=()=>`<div class="resend"><span class="tick30" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17"/><circle class="on" cx="20" cy="20" r="17" pathLength="30" stroke-dasharray="30 30" data-resend-ring/></svg><b data-resend-num>30</b></span><span class="grow" data-resend-label>New code in 30 seconds</span><button class="link" data-resend data-act="resend" disabled>Resend code</button></div>`;
const attempts=n=>`<p class="attempts ${n<5?'low':''}"><span class="pips" aria-hidden="true">${Array.from({length:5},(_,i)=>`<i class="${i<n?'on':''}"></i>`).join('')}</span><span><b>${n} ${n===1?'attempt':'attempts'} left.</b> After five wrong codes the number locks and your owner is told.</span></p>`;

/* Data display */
const bar=(parts,label)=>`<div class="bar" role="img" aria-label="${label}">${parts.map(([v,c])=>`<i style="flex:${v}${c?`;background:${c}`:''}"></i>`).join('')}</div>`;
const progress=(done,total)=>`<div class="bar" role="img" aria-label="${done} of ${total}">${Array.from({length:total},(_,i)=>`<i style="flex:1${i<done?';background:var(--aqua)':''}"></i>`).join('')}</div>`;
const cashMeter=(held,add=0)=>{const lim=s.cashLimit,tot=held+add,max=Math.max(lim*1.12,tot*1.04),p=v=>(v/max*100).toFixed(1)+'%';return `<div class="limit ${tot>lim?'over':''}" role="img" aria-label="${rs(tot)} against a limit of ${rs(lim)}"><i style="width:${p(held)}"></i>${add?`<i class="add" style="width:${p(add)}"></i>`:''}<u style="left:${p(lim)}"><span>Limit ${rs(lim)}</span></u></div>`};
const ring=pct=>`<div class="ring" role="img" aria-label="${pct} percent"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="var(--sunken)" stroke-width="12"/><circle cx="50" cy="50" r="42" fill="none" stroke="var(--navy)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${pct*2.639} 264"/></svg><b>${pct}%</b></div>`;
const qr=()=>{let d='';for(let i=0;i<441;i++){const x=i%21,y=Math.floor(i/21);const f=[[0,0],[14,0],[0,14]].find(([a,b])=>x>=a&&x<a+7&&y>=b&&y<b+7);if(f?((x-f[0])%6===0||(y-f[1])%6===0||(x-f[0]>1&&x-f[0]<5&&y-f[1]>1&&y-f[1]<5)):(x*17+y*13+x*y)%7<3)d+=`M${x} ${y}h1v1h-1z`}return `<svg class="qr" viewBox="0 0 21 21" shape-rendering="crispEdges" role="img" aria-label="Illustrative QR code, not payable"><path fill="#17182A" d="${d}"/></svg>`};

/* Views */
const PIC={check:'success',lock:'lock',cash:'cash',cheque:'cheque',clock:'clock',calendar:'calendar','calendar-clock':'calendar',alert:'alert',moon:'safe',box:'returns',receipt:'receipt'};
/* Picture sets the scene; the badge carries the status (green done, amber waiting, red blocked). */
/* A one-time scatter of capsules when something is completed. Invisible at rest. */
const burst=`<span class="burst" aria-hidden="true">${Array.from({length:12},(_,i)=>`<i style="--a:${i*30+8}deg;--d:${i%3*22+104}px"></i>`).join('')}</span>`;
const outcome=(head,sub,icon='check',cls='good',sum='',pic=PIC[icon],small=false)=>`<div class="outcome ${small?'compact':''}"><div class="stagepic ${cls}">${cls==='good'?burst:''}${art(pic,small?132:196)}${cls&&!['success','alert'].includes(pic)?`<span class="medal ${cls}">${ic(icon==='cheque'||icon==='box'?(cls==='good'?'check':'clock'):icon==='calendar-clock'?'check':icon)}</span>`:''}</div><h2>${head}</h2>${sum?`<div class="sum">${sum}</div>`:''}<p>${sub}</p></div>`;
const outcomeSm=(head,sub,icon='check',cls='good',sum='',pic=PIC[icon])=>outcome(head,sub,icon,cls,sum,pic,true);
const receipt=(method,status)=>{const amt=s.paymentAmount||payable();return `<div class="ticket receipt"><div class="stub">${logo(24)}${tag(status,status==='Subject to clearance'?'warn':'good')}</div><div class="rows">${kv('Amount',rs(amt),'total')}${kv('In words',words(amt))}${kv('Receipt no.','RC-00'+s.receiptNo)}${kv('Retailer',retailer().n)}${kv('Orders covered',s.mode==='bulk'?'Bulk, against account':(s.covered.length?s.covered:ords().filter((o,i)=>s.orders[i]&&i!==3).map(o=>o.id)).join(', '))}${kv('Method',method)}${method==='Cheque'?kv('Bank and number',`${esc(s.bank)}, ${esc(s.chequeNo)}`):''}${kv('Date and time','25 Dec 2026, 11:24 AM')}${kv('Received by','Ramesh Kumar')}${kv('Distributor','MedleyMed Demo Distributor')}${kv('GSTIN','Demo GSTIN')}</div></div>`};
const finder=(inner,msg)=>`<div class="finder"><span class="scan" aria-hidden="true"></span>${inner}</div><p class="capmsg">${msg}</p>`;
const NAV=[['home','Home','home'],['collection','Collection','wallet'],['delivery','Delivery','truck'],['handover','Handover','handover'],['expenses','Expenses','receipt'],['me','Me','user']];
const tabbar=id=>`<nav class="tabbar" aria-label="Main navigation">${NAV.map(([k,t,i])=>`<button data-act="go:${k}" class="${k===id?'on':''}" ${k===id?'aria-current="page"':''}><span>${ic(i)}</span>${t}</button>`).join('')}</nav>`;
const statusbar=()=>`<div class="status" aria-hidden="true"><span>9:41</span><svg viewBox="0 0 66 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/><path d="M31 11.6l2.3-2.8a3.6 3.6 0 0 0-4.6 0zM31 3.4c2 0 3.900.7 5.300 1.900l1.300-1.600A10.300 10.300 0 0 0 31 1.300c-2.500 0-4.800.9-6.600 2.400l1.300 1.600A8.300 8.300 0 0 1 31 3.400z"/><rect x="43.500" y=".5" width="19" height="11" rx="3" fill="none" stroke="currentColor" opacity=".5"/><rect x="45" y="2" width="16" height="8" rx="1.800"/><rect x="63.500" y="4" width="1.800" height="4" rx=".9" opacity=".5"/></svg></div>`;
