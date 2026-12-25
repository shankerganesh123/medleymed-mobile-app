/* Renders a screen, moves between screens, and draws the three viewer tabs. */
const $=q=>document.querySelector(q);
let view='prototype', shown='', move='fwd';
const SPLASH_MS=3000;
/* Outcome screens have no Back: returning to the form behind them could record the same payment twice. */
const OUTCOME=id=>screens[id].noBack;

function phone(id,cls=''){
  const x=screens[id];
  const bell=()=>iconBtn('bell',s.queue?`${s.queue} items not synced`:'Sync status','go:offline',s.queue);
  const head=(x.welcome&&!x.header)||x.splash?'':x.greet?`<header class="header greet"><button class="avatar" data-act="go:me" aria-label="Open my profile">RK</button><h1><small>Good morning</small>Ramesh Kumar</h1>${bell()}</header>`
    :x.root?`<header class="header rootbar"><h1>${x.title}</h1>${bell()}</header>`
    :`<header class="header">${x.noBack?'<span></span>':iconBtn('back','Go back','back')}<h1>${x.title}</h1>${x.right?x.right():'<span></span>'}</header>`;
  const f=x.actions(), body=x.body();
  /* Any screen that opens with a hero gets the full-bleed top automatically. */
  const bleed=/^\s*<section class="hero\b/.test(body);
  return `<div class="phone ${x.root?'root':''} ${bleed?'bleed':''} ${x.dark?'dark':theme==='dark'?'night':''} ${x.welcome?'welcome':''} ${x.splash?'splash':''} ${!bleed&&!x.dark&&!x.welcome&&!x.splash?'wash':''} ${x.header&&x.welcome?'coded':''} ${s.textSize==='Large'?'large':''} ${cls}">${statusbar()}<div class="screen">${head}<main class="content">${body}</main>${f?`<div class="footer">${f}</div>`:''}${x.root?tabbar(id):''}</div><div class="homebar"></div><div class="toast hide" role="status"></div></div>`;
}
const navHTML=()=>groups.map(([m,n])=>`<details ${+m===screens[current].m?'open':''}><summary>${m}. ${n}</summary>${Object.values(screens).filter(x=>x.m===+m).sort((a,b)=>a.num.localeCompare(b.num,undefined,{numeric:true})).map(x=>`<button class="navitem ${x.id===current?'on':''}" data-act="jump:${x.id}"><i>${x.num}</i>${x.title}</button>`).join('')}</details>`).join('');

function render(){
  if(view!=='prototype')return;
  clearInterval(timer);
  const same=shown===current, top=same?$('.stage .content')?.scrollTop:0, a=document.activeElement;
  const key=same&&a?.closest?.('.stage')?['act','check','radio','toggle'].map(k=>a.dataset[k]!==undefined&&`[data-${k}="${CSS.escape(a.dataset[k])}"]${k==='radio'?`[value="${CSS.escape(a.value)}"]`:''}`).find(Boolean):'';
  $('.stage').innerHTML=phone(current,same?(top>12?'scrolled':''):'enter '+(screens[current].root&&screens[shown]?.root?'tabs':move));
  if(!same){if(['otp','deliveryOtp'].includes(current)){otpUntil=0;setTimeout(()=>{if(document.activeElement===document.body||document.activeElement?.closest?.('.stage'))otpInputs()[0]?.focus({preventScroll:true})},calm()?0:500)}arrive(shown)}move='fwd';
  if(same)$('.stage .content').scrollTop=top;
  if(key)$('.stage '+key)?.focus({preventScroll:true});
  shown=current;
  const x=screens[current];
  $('#nav').innerHTML=navHTML();
  $('#nav .on')?.scrollIntoView({block:'nearest'});
  $('#spec').innerHTML=`<h2>${x.num} ${x.title}</h2><p>${x.desc}</p><h2>Try other states</h2>${picks(toggle('gateway','Payment gateway on','UPI uses a locked QR')+toggle('allowCarry','Owner allows overnight cash','Changes End of day')+toggle('offline','Offline','New records join the queue'))}${btn('Low receipt range','lowRange','demo')}<p style="margin-top:16px">Sample data only. OTP, camera, QR, location and bank responses are simulated.</p>`;
  if(['otp','deliveryOtp'].includes(current))startTimer();
  if(current==='splash')timer=setTimeout(()=>nav('login'),SPLASH_MS);
}
/* Motion that needs measuring: the tab pill travels from the last tab, and key figures roll in digit by digit. */
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function arrive(from){
  if(calm())return;
  const tabs=[...document.querySelectorAll('.stage .tabbar button')],a=tabs[NAV.findIndex(n=>n[0]===from)],b=tabs.find(t=>t.classList.contains('on'));
  if(a&&b&&a!==b)b.querySelector('span').style.setProperty('--dx',(a.offsetLeft+a.offsetWidth/2-b.offsetLeft-b.offsetWidth/2)+'px');
  document.body.classList.toggle('night-ui',theme==='dark');document.querySelectorAll('.stage .hero .big,.stage .lead-row dd:not(.note),.stage .outcome .sum').forEach(e=>{
    if(e.children.length)return;const t=e.textContent;
    e.innerHTML=`<span class="roll" aria-hidden="true">${[...t].map((c,i)=>`<i style="--n:${i}">${c===' '?'&nbsp;':esc(c)}</i>`).join('')}</span>`;e.setAttribute('aria-label',t);
    setTimeout(()=>{if(e.isConnected){e.textContent=t;e.removeAttribute('aria-label')}},900)});
}
/* Resend countdown survives a wrong code: it counts from when the code was sent, not from the last redraw. */
let otpUntil=0, otpBusy=false;
function startTimer(){clearInterval(timer);const l=$('.stage [data-resend-label]'),b=$('.stage [data-resend]'),n=$('.stage [data-resend-num]'),r=$('.stage [data-resend-ring]');if(!l)return;
  if(!otpUntil)otpUntil=Date.now()+30000;
  const paint=()=>{const t=Math.max(0,Math.ceil((otpUntil-Date.now())/1000));l.textContent=t?`New code in ${t} ${t===1?'second':'seconds'}`:'Didn’t get the code?';n.textContent=t||'';r.setAttribute('stroke-dasharray',`${t} 30`);l.closest('.resend').classList.toggle('ready',!t);b.disabled=t>0;if(!t)clearInterval(timer)};paint();if(otpUntil>Date.now())timer=setInterval(paint,1000)}
const otpInputs=()=>[...document.querySelectorAll('.stage [data-otp]')];
/* Keeps the ring, dots and boxes in step with what has been typed, then checks a complete code. */
function otpSync(){const v=otpInputs();if(!v.length)return;const n=v.filter(e=>e.value).length;v.forEach(e=>e.classList.toggle('filled',!!e.value));
  const arc=$('.stage .arc .on');arc?.setAttribute('stroke-dasharray',`${n} 12`);arc?.classList.toggle('none',!n);
  if(n===6)checkCode(current==='otp'?'verifyLogin':'verifyDelivery')}
function otpMood(m){const p=$('.stage .phone');p?.classList.remove('checking','wrong','right');if(m)p?.classList.add(m)}
function checkCode(a){if(otpBusy)return;const v=otpInputs(),code=v.map(e=>e.value).join('');if(code.length<6){msg('Enter all six digits.');v.find(e=>!e.value)?.focus();return}
  otpBusy=true;const id=current,box=v[0],say=$('.stage [data-otp-say]'),here=()=>current===id&&box.isConnected,done=()=>{otpBusy=false};
  document.activeElement?.blur();otpMood('checking');say.textContent='Checking the code…';
  setTimeout(()=>{if(!here())return done();if(code!=='123456'){done();action('codeWrong:'+a);otpInputs()[0]?.focus({preventScroll:true});return}
    otpMood('right');say.textContent='Code verified';setTimeout(()=>{done();if(here())action('codeRight:'+a)},calm()?300:850)},calm()?200:750)}
function nav(id){if(!screens[id])return;if(current!==id&&!OUTCOME(current))history.push(current);current=id;if(OUTCOME(id)||screens[id].root)history=[];closeMenu();render()}
function msg(t){const el=$('.stage .toast');if(!el)return;el.textContent=t;el.classList.remove('hide');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.add('hide'),3600)}
/* Library jumps start from clean sample data so a screen always shows a believable state. */
function sample(id){s=initial();defaults();s.started=true;Object.assign(s,structuredClone(screens[id].demo||{}))}
function jump(id){sample(id);history=screens[id].root||OUTCOME(id)?[]:[screens[id].m===1?'home':NAV.find(n=>screens[n[0]].m===screens[id].m)?.[0]||'home'];current=id;closeMenu();shown='';setView('prototype')}
function openMenu(){$('#sheet').innerHTML=`<div class="between">${logo(26)}${btn('Close','closeMenu','secondary',{sm:true})}</div><div class="pair" style="margin:14px 0">${S('All screens','view:board')}${S('Design system','view:system')}</div>${navHTML()}`;$('#sheet').classList.remove('hide')}
function closeMenu(){$('#sheet').classList.add('hide')}

function setView(v){
  view=v;closeMenu();clearInterval(timer);document.body.classList.toggle('proto',v==='prototype');
  document.querySelectorAll('.views button').forEach(b=>{const on=b.dataset.act==='view:'+v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  for(const k of ['prototype','board','system'])$('#'+k).classList.toggle('hide',k!==v);
  if(v==='prototype')render();
  if(v==='board')$('#board').innerHTML=boardHTML();
  if(v==='system')$('#system').innerHTML=systemHTML();
  scrollTo(0,0);
}
function boardHTML(){
  const keep=s;
  const html=groups.map(([m,n])=>`<h2>${n}</h2><div class="frames">${Object.values(screens).filter(x=>x.m===+m).map(x=>{sample(x.id);uid=x.id+'-';return `<div class="mini" role="button" tabindex="0" data-act="jump:${x.id}" aria-label="Open ${x.num} ${x.title}"><div class="clip" inert>${phone(x.id)}</div><span class="cap2"><span>${x.num}</span>${x.title}</span></div>`}).join('')}</div>`).join('');
  s=keep;uid='';return html;
}

/* Design system page: samples are the live components, contrast is calculated. */
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return ((x+.05)/(y+.05)).toFixed(1)};
function systemHTML(){
  const v=n=>getComputedStyle(document.documentElement).getPropertyValue('--'+n).trim();
  const sw=(n,on,use)=>{const c=v(n),o=v(on);return `<div><i style="background:${c};color:${o}">Aa ${ratio(c,o)}</i><p><b>${n}</b>${c}<br>${use}</p></div>`};
  const box=(t,h,rule)=>`<div><h3>${t}</h3><div class="demo">${h}</div><p class="rule">${rule}</p></div>`;
  const keep=s;s=initial();defaults();s.proof=true;uid='ds-';
  const html=`
  <h2>Logo</h2><p>The brand colours below were sampled from this logo.</p>
  <div class="logos"><div>${logo(46)}</div><div class="ice">${logo(46)}</div><div>${markImg(64)}</div></div>
  <p class="logo-rule">Use it in full colour on white or ice. On navy, place it on a white card. Keep clear space equal to the plus sign on every side, and do not go below 20 px high.</p>
  <h2>Rules this design follows</h2><p>Four rules decide every screen. If a new screen breaks one, change the screen.</p>
  <div class="rules">
   <div><h3>Accuracy</h3><ul><li>Pending UPI is never shown as paid.</li><li>Cheques say “Subject to clearance” until they clear.</li><li>Money uses ₹ and Indian grouping, with aligned digits.</li></ul></div>
   <div><h3>Consistency</h3><ul><li>One navy primary button per screen, at the bottom.</li><li>Navy means action. Teal means brand or a key fact.</li><li>Every retailer, order and expense row has the same layout.</li></ul></div>
   <div><h3>Equity</h3><ul><li>Touch targets are at least 44 px.</li><li>Text is 12 px or larger, except 11 px tab labels.</li><li>Agents choose light or dark in Me. Layouts are also checked with larger text.</li></ul></div>
   <div><h3>Equality</h3><ul><li>English and हिंदी have equal size and position.</li><li>Cash, UPI and Cheque have equal weight.</li><li>Status always has a word and an icon, not only a colour.</li></ul></div>
  </div>
  <h2>Colour</h2><p>The number on each swatch is its contrast with the text colour shown. Body text needs 4.5 or more.</p>
  <div class="sw">${sw('navy','surface','Primary button, selection, hero')}${sw('indigo','surface','Logo fold')}${sw('blue','surface','Hero mid-tone, headline accent')}${sw('azure','ink','Logo petal')}${sw('teal','ink','Logo, badges, focus')}${sw('aqua','ink','Accent on navy')}${sw('navy-deep','surface','Hero base, sync strip')}${sw('sky','link','Information, icon tiles')}${sw('navy-tint','navy','Secondary button')}${sw('bg','muted','App background')}${sw('surface','ink','Cards, fields')}${sw('green-tint','green','Done, paid, confirmed')}${sw('amber-tint','amber','Pending, needs action')}${sw('red-tint','red','Blocked, overdue, failed')}</div>
  <h2>Light and dark</h2><p>The same components with a second set of colour values. Receipts, QR codes and the logo stay on white in both, so they print, scan and read correctly. The camera screens are always dark.</p>
  <div class="looksdemo">${['','night'].map(n=>`<div class="phone ${n}"><div>${summary({cap:'collected',label:'Collected today',value:'₹31,200',note:'of ₹2,79,700',of:[11,100],items:[['Stops today','14',stopDots(3,14),'pin'],['Cash in hand','₹22,700',miniBar(22700,50000,'Limit ₹50,000<b>45%</b>'),'wallet']]})}${card(line('Fuel','25 Dec 2026','fuel','<b>₹800</b>'+tag('Pending approval','warn')),'flush')}${btn('Hand over cash','x','primary',{arrow:true})}</div></div>`).join('')}</div>
  <h2>Type</h2><p>Plus Jakarta Sans, with the device’s Devanagari font for Hindi.</p>
  <table>${[['display','₹20,000','40 px. The one amount being paid or confirmed'],['figure','₹2,48,500','32 px. Main figure on a hero'],['title','Which bills are being paid?','24 px. Screen questions, tab titles'],['section','Today’s route','20 px. Section titles, totals'],['heading','Verify mobile','16 px bold. Header, buttons'],['label','Sri Lakshmi Medicals','14 px bold. Row names, field labels'],['body','The desk applies it later.','14 px. Reading text'],['small','Hanamkonda, Warangal','12 px. Supporting detail'],['tag','Subject to clearance','12 px bold. Status tags']].map(([k,t,u])=>`<tr><td>${k}</td><td style="font:var(--t-${k})">${t}</td><td>${u}</td></tr>`).join('')}</table>
  <h2>Space, shape and touch</h2><p>Spacing steps from a 4 px base: 4, 8, 12, 16, 20, 24, 32. Page inset is 16 px.</p>
  <table><tr><td>Sheet, hero base, tab bar</td><td>32 px radius</td><td>20 px padding</td></tr><tr><td>Card and panel</td><td>24 px radius</td><td>16 to 20 px padding</td></tr><tr><td>Notice and choice</td><td>16 px radius</td><td>12 px padding</td></tr><tr><td>Field</td><td>16 px radius</td><td>56 px high</td></tr><tr><td>Button</td><td>Full pill</td><td>56 px high, 44 px when small</td></tr></table>
  <h2>Motion</h2><p>Every movement tells the agent something. With reduced motion on, all of it is off.</p>
  <table><tr><td>Move forward or back</td><td>Screen slides from the side you are heading to</td><td>420 ms</td></tr><tr><td>Switch tab</td><td>The pill travels to the new tab</td><td>420 ms</td></tr><tr><td>Key figure</td><td>Digits roll in, rings and bars fill</td><td>700 ms or less</td></tr><tr><td>Done</td><td>Badge pops, capsules scatter once</td><td>700 ms</td></tr><tr><td>Waiting</td><td>Badge pulses while the bank or desk has not replied</td><td>Repeats</td></tr><tr><td>Blocked</td><td>Picture shakes once</td><td>420 ms</td></tr><tr><td>Login scene</td><td>One delivery from order to payment. It can be paused, and rests on the finished delivery</td><td>11 s loop</td></tr><tr><td>One-time code</td><td>A ring segment lights per digit, spins while checking, turns green or red</td><td>750 ms check</td></tr><tr><td>Home van</td><td>Pulls away from a pharmacy, cruises, stops at the next. Wheels turn at road speed</td><td>9 s, three times</td></tr><tr><td>Banner pictures</td><td>Parts act out the screen: cash stacks, boxes load, the safe locks, a bill prints, a pen ticks the list, a pin finds the shop</td><td>7 s, three times</td></tr><tr><td>Light or dark</td><td>New colours open out from the tapped button</td><td>520 ms</td></tr><tr><td>Press</td><td>Button dips, arrow moves forward</td><td>180 ms</td></tr></table>
  <h2>Components</h2><p>These samples are drawn by the same functions the app screens use.</p>
  <div class="spec">
   ${box('Button',P('Start day','noop')+P('Continue','noop',{chip:'₹20,000'})+S('Bulk collection','noop')+btn('Send now','noop','aqua')+P('Depart','noop',{off:true,chip:'3/5'})+demoBtn('bank confirms','noop'),'Navy is the primary action. A white chip repeats the amount being committed. Dashed buttons are prototype controls and never ship.')}
   ${box('Hero',hero({pic:'safe',cap:'Cash still held',right:tag('Fri, 25 Dec 2026','aqua','calendar'),big:'₹22,700',panel:{label:'Owner-set limit',value:'₹50,000',note:'₹27,300 room left',of:[22700,50000],warn:true,items:[['Cash collected today','₹18,500']]}}),'One per screen, for the one number that matters. In the app it fills the full width from the top edge, behind the status bar and header. The white summary panel overlaps its lower edge: one leading figure with a progress ring, supporting figures below.')}
   ${box('Status tag',`<div style="display:flex;flex-wrap:wrap;gap:8px">${tag('Paid','good')}${tag('Pending','warn')}${tag('6 days overdue','bad')}${tag('Disputed','plain','lock')}${tag('Delivery','','truck')}${tag('Stop 1','aqua','pin')}</div>`,'Green is final, amber is waiting, red needs attention. Ice blue is for facts, not status.')}
   ${box('Notice',notice('This payment is not tied to individual orders.')+notice('All invoices loaded.','good')+notice('Post-dated cheque.','warn')+notice('Collection blocked.','bad'),'One idea in each notice.')}
   ${box('Route stepper',card(step(1,'Sri Lakshmi Medicals','INV-8724 · 24 boxes','noop',tag('Delivered','good'),'done')+step(2,'Sai Pharmacy','INV-8725 · 12 boxes','noop',tag('Pending','warn'),'now')+step(3,'Vasavi Medical Hall','INV-8726 · 18 boxes','noop',tag('Not delivered','bad'),'fail'),'steps'),'Used for every route. Order comes from the desk and is not ranked by value.')}
   ${box('List and facts',card(row('Return pickup','Return due','undo-2','noop'),'flush')+facts(kv('Selected orders','₹20,000'),kv('Net payable','₹20,000','total')),'A chevron means it opens something. The last fact is the total.')}
   ${box('Choice',picks(check('orders',0,true,'ORD-1101','12 Dec · 6 days overdue','₹12,000')+check('orders',2,false,'ORD-1148','20 Dec · Due in 2 days','₹20,000')+check('orders',3,false,'ORD-1154','22 Dec · Disputed','₹10,000',true)+toggle('credit','Apply credit note','CN-001')),'Square for many, round for one, switch for on or off.')}
   ${box('Field',field('Mobile number','phone','tel','',{pre:'+91'})+amountField('Amount to receive','amount')+otp(),'The label stays visible. The large amount field is only for the main sum.')}
   ${box('Selector',seg('language','noop',['English','हिंदी'],'Language')+`<div class="method">${[['Cash','cash'],['UPI','upi'],['Cheque','cheque']].map(([m,i])=>`<button class="${m==='Cash'?'on':''}">${art(i,66)}${m}</button>`).join('')}</div>`,'Options share one size and one visual weight.')}
   ${box('Cash limit meter',card(cashMeter(18500,20000))+card(cashMeter(38500,20000)),'Stripes show the new amount. They turn red past the owner’s limit.')}
   ${box('Outcome',outcomeSm('Cash received','Receipt issued. It cannot be edited.')+outcomeSm('Waiting for the bank','Accounts will verify it.','clock','warn','','upi'),'Green for done, amber for waiting, red for blocked. Outcome screens have no Back button.')}
   ${box('Receipt',receipt('Cash','Cash received'),'The same ticket for cash, UPI and cheque.')}
  </div>
  <h2>Illustrations</h2><p>Original 3D renders with one light, one palette and transparent backgrounds. Use one per screen area, and never put live amounts inside a picture.</p><div class="gallery">${Object.keys(ART).filter(k=>!/^city./.test(k)).map(k=>`<div>${art(k,130)}<b>${k}</b></div>`).join('')}</div>
  <h2>Icons</h2><p>Lucide, 2 px stroke, 20 px in lists and 24 px in selectors.</p><div class="icons">${Object.keys(ICONS).map(k=>`<span title="${k}">${ic(k)}</span>`).join('')}</div>`;
  s=keep;uid='';return html;
}

document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;if(view==='system'&&b.closest('.spec'))return;action(b.dataset.act,e.clientX||e.clientY?[e.clientX,e.clientY]:undefined)});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.mini')){e.preventDefault();action(e.target.dataset.act)}if(e.key==='Backspace'&&e.target.dataset.otp>0&&!e.target.value)e.target.previousElementSibling.focus()});
document.addEventListener('input',e=>{const t=e.target;if(view!=='prototype')return;
  if(t.dataset.money!==undefined){const d=t.value.replace(/\D/g,'').slice(0,8);s[t.dataset.field]=d?+d:NaN;t.value=d?(+d).toLocaleString('en-IN'):''}
  else if(t.dataset.field)s[t.dataset.field]=t.type==='number'?t.valueAsNumber:t.value;
  if(t.dataset.field){for(const el of document.querySelectorAll('.stage [data-live]'))el.textContent=rs(el.dataset.live==='payable'?payable():s.amount)}
  if(t.dataset.otp!==undefined){t.value=t.value.replace(/\D/g,'').slice(0,1);if(t.value)t.nextElementSibling?.focus();otpSync()}
  if(t.dataset.field==='phone'){let d=t.value.replace(/\D/g,'');if(d.length>10&&/^(91|0)/.test(d))d=d.slice(-10);d=d.slice(0,10);
    /* Shown as 98765 43221; the caret stays where the agent is typing. */
    const before=t.value.slice(0,t.selectionStart).replace(/\D/g,'').length,g=groupPhone(d);if(g!==t.value){t.value=g;const at=before>5?before+1:before;t.setSelectionRange(at,at)}s.phone=d;t.closest('.phonefield')?.classList.toggle('ok',d.length===10)}
  if(t.id==='retailerSearch'){const q=t.value.trim().toLowerCase();document.querySelectorAll('.stage .step').forEach(el=>el.classList.toggle('hide',!el.dataset.search.includes(q)))}});
document.addEventListener('change',e=>{const t=e.target;if(view!=='prototype')return;
  if(t.dataset.check){const [k,i]=t.dataset.check.split(':');s[k][+i]=t.checked;render()}
  else if(t.dataset.toggle){s[t.dataset.toggle]=t.checked;render()}
  else if(t.dataset.radio){s[t.dataset.radio]=t.value;render()}
  else if(t.dataset.field==='chequeDate')render()});
document.addEventListener('paste',e=>{if(e.target.dataset.otp===undefined)return;const d=e.clipboardData.getData('text').replace(/\D/g,'').slice(0,6);if(d.length===6){e.preventDefault();document.querySelectorAll('.stage [data-otp]').forEach((el,i)=>el.value=d[i]);otpSync()}});
/* On hero screens the top bar turns solid once content slides under it. */
document.addEventListener('scroll',e=>{const t=e.target;if(t.matches?.('.phone.bleed .content'))t.closest('.phone').classList.toggle('scrolled',t.scrollTop>12)},true);
const fit=()=>document.documentElement.style.setProperty('--fit',Math.max(.72,(innerHeight-69-56)/844).toFixed(3));addEventListener('resize',fit);fit();
document.body.classList.toggle('night-ui',theme==='dark');if($('#lookbtn')&&theme==='dark')$('#lookbtn').textContent='Light mode';
defaults();setView({'#board':'board','#system':'system'}[location.hash]||'prototype');
