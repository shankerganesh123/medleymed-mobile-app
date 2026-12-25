/* Every screen from the PharmaOS flow file, same IDs and numbers. Composed from components.js. */
const groups=[['1','Login & Home'],['2','Collection'],['3','Delivery'],['4','Handover'],['5','Expenses'],['6','End of Day']];
const screens={};
/* o: root (bottom tabs), dark (camera), welcome (login), noBack, demo (sample state for the library) */
const add=(id,m,num,title,desc,body,actions=()=>'',o={})=>screens[id]={id,m,num,title,desc,body,actions,...o};
const P=(l,a,o)=>btn(l,a,'primary',{arrow:true,...o}), G=(l,id,o)=>P(l,'go:'+id,o), S=(l,a,o)=>btn(l,a,'secondary',o), SG=(l,id,o)=>S(l,'go:'+id,o);
const hi=()=>s.language==='हिंदी';
const loadedN=()=>s.loaded.filter(Boolean).length;
const spent=()=>s.expenses.reduce((n,e)=>n+e.amount,0);
const chequeSum=()=>s.chequeList.reduce((n,c,i)=>n+(s.cheques[i]?c[2]:0),0);
const lateTag=(o,i)=>i===3?tag('Disputed','plain','lock'):open(i)===0?(s.viaCheque[key(i)]?tag('Subject to clearance','warn'):tag('Paid','good')):settled(i)?tag('Part-paid','warn'):tag(o.late,/overdue/.test(o.late)?'bad':'warn');
const pdf=(l='Save PDF or print')=>S(l,'print',{icon:'download'});

/* The first shop still open is the next stop: it is highlighted so the agent does not have to look for it. */
const nextStop=()=>retailers.findIndex((_,i)=>!s.stopStatus[i]&&!s.collectedBy[i]);
const route=()=>card(retailers.map((r,i)=>{const st=s.stopStatus[i],paid=s.collectedBy[i];return step(i+1,r.n,`${r.a} · ${r.id}`,'retailer:'+i,`<b>${rs(dueNow(i))}</b>${st==='Failed'?tag('Not delivered','bad'):paid?tag('Collected','good'):st?tag('Delivered','good'):tag(r.kind,r.kind==='Delivery'?'':'warn',r.kind==='Delivery'?'truck':'wallet')}`,st==='Failed'?'fail':paid||st?'done':i===nextStop()?'now':'')}).join(''),'steps');

/* 1. Login and home */
add('splash',1,'1.0','Splash','Shown while the app opens, then moves to login by itself. Tap anywhere to skip. With reduced motion on, it appears without animation.',()=>`
 <button class="launch" data-act="go:login" aria-label="MedleyMed. Continue to login"><span class="glow" aria-hidden="true"><i></i><i></i><i></i></span>
 <span class="orbit" aria-hidden="true"><i></i><i></i><i></i></span>
 <span class="float f1">${art('pillnavy',72)}</span><span class="float f2">${art('pillteal',62)}</span><span class="float f3">${art('tablet',48)}</span><span class="float f4">${art('pillteal',116)}</span><span class="float f5">${art('pillnavy',36)}</span>
 <span class="hero3d">${art('mark3d',168)}</span>
 <span class="launchfoot">${logo(38)}<span class="tagline">${hi()?'आपका फील्ड डे, अब आसान।':'Your field day, made simpler.'}</span><span class="loadbar" aria-hidden="true"><i></i></span></span></button>`,()=>'',{splash:true,noBack:true});
/* Landing: the headline follows the delivery scene (delivered, collected, then the promise). */
const T=(en,hin)=>hi()?hin:en;
add('login',1,'1.1','Login','Registered agents enter a ten-digit mobile number and choose English or Hindi.',()=>`
 <div class="scene"><div class="cloud a"></div><div class="cloud b"></div><div class="landbar">${logo(28)}${langToggle()}</div>${cityScene(T(['New order','24 boxes','Delivered','₹12,000','Paid'],['नया ऑर्डर','24 बॉक्स','डिलीवर हुआ','₹12,000','भुगतान']))}</div>
 <div class="sheet">
 <div class="pitch"><h1 aria-label="${T('Your field day, made simpler.','आपका फील्ड डे, अब आसान।')}">${T('Your field day,','आपका फील्ड डे,')}<em class="${sceneStill?'still':''}"><span>${T('made simpler.','अब आसान।')}</span><span>${T('delivered.','डिलीवरी पूरी।')}</span><span>${T('collected.','कलेक्शन पूरा।')}</span></em></h1><p>${T('Deliveries, collections and handovers, in one app.','डिलीवरी, कलेक्शन और हैंडओवर, एक ही ऐप में।')}</p></div>
 <div class="signin">${phoneField(T('Mobile number','मोबाइल नंबर'))}
 ${btn(T('Get OTP','OTP प्राप्त करें'),'login','primary',{arrow:true})}</div>
 <p class="terms">${ic('shield')}<span>${T('For registered field agents only.','केवल पंजीकृत फील्ड एजेंट के लिए।')} Demo: 9876543221</span></p></div>`,
 ()=>'',{welcome:true});
add('otp',1,'1.2','Verify mobile','SMS OTP, checked as soon as the sixth digit is in. Resend after 30 seconds, change number and five-attempt lock.',()=>`
 ${otpScene()}
 <div class="sheet otpcard">${pitch('Check your phone,','enter the code.',`Sent to <b>+91 ${esc(s.phone.slice(0,2))}xxxxxx${esc(s.phone.slice(-2))}</b>${link('Change','go:login')}`)}
 ${otp()}${resend()}${attempts(5-s.otpAttempts)}
 ${P('Verify and continue','verifyLogin')}
 ${terms('Demo code: 123456')}</div>`,()=>'',{welcome:true,header:true});
add('locked',1,'1.2a','Number locked','Five incorrect OTP attempts. The backend must send the owner notification.',()=>`
 ${outcome('Your number is locked','Too many incorrect attempts. Contact your owner for assistance.','lock','bad')}
 ${notice('Your owner has been notified. Simulated in this prototype.','warn','bell')}`,()=>SG('Back to login','login'),{noBack:true});
const stopsDone=()=>retailers.filter((_,i)=>s.stopStatus[i]||s.collectedBy[i]).length+(s.stopStatus[4]?1:0);
const cashBar=()=>miniBar(s.cash,s.cashLimit,`Limit ${rs(s.cashLimit)}<b>${Math.round(s.cash/s.cashLimit*100)}%</b>`,1);
const home=()=>`
 ${hero({drive:drive(),cap:'To collect today',right:tag(date,'aqua','calendar'),big:rs(routeDue()),panel:{cap:'collected',label:'Collected today',value:rs(s.collected),note:`of ${rs(s.collected+routeDue())}`,of:[s.collected,s.collected+routeDue()],items:[['Stops today','14',stopDots(stopsDone(),14),'pin'],['Cash in hand',rs(s.cash),cashBar(),'wallet']]}})}
 ${s.closed?notice('Day closed.','good'):''}
 <div class="quick">${[['Collect','cash','go:collection'],['Load','boxes','go:loading'],['Hand over','safe','go:handover'],['Expense','receipt','go:expense']].map(([t,i,a])=>`<button data-act="${a}">${art(i,60)}${t}</button>`).join('')}</div>
 ${s.queue?`<div class="dark-strip">${sym('sync')}<span class="grow"><strong>${s.queue} items not synced</strong><span class="sub">Saved on this device</span></span>${go('Send now','offline','aqua',{sm:true})}</div>`:''}
 ${sec('Today’s route','4 of 14 stops shown')}${route()}
 ${SG('End of day','end',{icon:'calendar'})}`;
add('home',1,'1.4','Home dashboard','One shared dashboard across modules. The first login of the day records the start time and place automatically. The route is fixed or desk-assigned and cannot be edited.',home,()=>'',{root:true,greet:true});
add('me',1,'1.5','Me','Profile, cash, receipt range, target, shortage, language, light or dark appearance and safe sign-out.',()=>`
 ${hero({pic:'trophy',cap:'Monthly target',right:tag('64% done','aqua','check'),big:'₹15,00,000',below:`<div class="gap-top">${bar([[64,'var(--aqua)'],[36,'']],'64 percent of target done')}</div>`})}
 ${card(`<div class="row solo"><span class="avatar">RK</span><span class="grow"><strong>Ramesh Kumar</strong><span class="sub">+91 ${esc(s.phone)} · Field agent</span></span></div>`)}
 ${facts(kv('Cash in hand',rs(s.cash)),kv('Receipt numbers left',(4812-s.issued).toLocaleString('en-IN')+' of 5,000'),kv('Shortage this month',`<span class="neg">−${rs(300+s.shortage)}</span>`))}
 ${hint('Request a new receipt range when fewer than 50 numbers remain.')}
 ${sec('Language')}${seg('language','lang',['English','हिंदी'],'Language')}
 ${sec('Appearance')}${lookPicker()}
 ${pair(SG('End of day','end',{icon:'calendar'}),S('Log out','logout',{icon:'logout'}))}`,()=>'',{root:true});
add('offline',1,'1.6','Working offline','Local queue, retry when online, no duplicate records. Logout requires a successful sync.',()=>`
 ${hero({pic:'clipboard',cap:'Items waiting to send',right:s.offline?tag('Offline','warn','wifi-off'):tag('Online','aqua','wifi'),big:s.queue,body:`<p class="cap">${s.queue?'Saved on this phone.':'Everything is sent.'}</p>`})}
 ${s.queue?card(Array.from({length:Math.min(s.queue,3)},(_,i)=>line(['Delivery','Collection','Expense'][i],['INV-8724','RC-004811','Fuel'][i],['truck','wallet','fuel'][i],tag('Waiting','warn'))).join(''),'flush'):''}
 ${notice('Sending again never creates a duplicate. Each item keeps its own transaction ID.','','shield')}
 ${toggle('offline','Demo: go offline','Simulates losing the connection')}`,()=>btn('Send now','sync','primary',{off:!s.queue||s.offline,icon:'sync'}));

/* 2. Collection */
add('collection',2,'2.0','Collection','Module entry: select a retailer from the fixed assigned route.',()=>`
 ${hero({pic:'cash',cap:'Outstanding on your route',big:rs(routeDue()),panel:{cap:'collected',label:'Collected today',value:rs(s.collected),note:`of ${rs(s.collected+routeDue())}`,of:[s.collected,s.collected+routeDue()],items:[['Cash in hand',rs(s.cash),miniBar(s.cash,s.cashLimit,`${rs(Math.max(0,s.cashLimit-s.cash))} left before your ${rs(s.cashLimit)} limit`,1),'wallet']]}})}
 <div class="search">${ic('search')}<input id="retailerSearch" type="search" aria-label="Search retailer or order ID" placeholder="Search retailer or order ID"></div>
 ${sec('Assigned retailers','4 of 14 stops shown')}${route()}`,()=>'',{root:true});
add('retailer',2,'2.1','Retailer details','Read-only account details, disputes, credit notes and collection actions.',()=>`
 ${hero({pic:'visit',cap:retailer().a,right:tag('Stop '+(s.retailer+1),'aqua','pin'),lead:retailer().n,big:rs(dueNow()),body:'<span class="cap">Total due</span>'})}
 ${strip(['Oldest bill',rs(firstOpen())],['Credit notes',rs(creditLeft())],['Collected',rs(s.collectedBy[s.retailer]||0)])}
 ${sec('Orders','Oldest due first')}
 ${card(ords().map((o,i)=>line(o.id,`${o.date.slice(0,6)} · Due ${o.due.slice(0,6)}`,'receipt',`<b>${rs(o.amt)}</b>${lateTag(o,i)}`)).join(''),'flush')}
 ${notice('Disputed orders cannot be collected.')}`,()=>pair(SG('Bulk collection','bulk'),SG('Not paying today','promise'))+G('Collect by orders','orders',{off:!firstOpen()}),{right:()=>iconBtn('phone','Call retailer','call')});
add('orders',2,'2.2','Select orders','Select orders and optional credits. Allocation defaults to oldest due first.',()=>`
 ${lede('Which bills are being paid?',retailer().n,'receipt')}
 ${picks(ords().map((o,i)=>check('orders',i,s.orders[i]&&i!==3&&open(i)>0,o.id,`${o.date.slice(0,6)} · ${i<3&&!open(i)?'Collected':o.late}`,rs(i<3&&open(i)?open(i):o.amt),i===3||!open(i))).join('')+(creditLeft()?toggle('credit','Apply credit note','CN-001 · ₹500 available'):''))}
 ${facts(kv('Selected orders',rs(selected())),kv('Credit note',s.credit?'−₹500':'₹0'),kv('Net payable',rs(net()),'total'))}
 ${sec('Payment split','Oldest due first')}
 ${facts(ords().map((o,i)=>s.orders[i]&&i!==3&&open(i)?kv(o.id,rs(open(i))):'').join('')||kv('No orders selected',''))}
 ${s.splitReason?notice('Custom split: '+esc(s.splitReason)):''}
 ${link('Change split','go:split','edit')}`,()=>P('Continue','orderContinue',{chip:rs(net()),off:net()<=0}));
add('split',2,'2.2a','Change split','A reason is required. Allocation editing is represented by sample order values.',()=>`
 ${lede('Why change the split?','Payments go to the oldest bill first unless you give a reason.','clipboard')}
 ${facts(ords().map((o,i)=>s.orders[i]&&i!==3&&open(i)?kv(o.id,rs(open(i))):'').join(''))}
 ${field('Reason','splitReason','text','placeholder="Enter reason"')}`,()=>P('Save reason','saveSplit'));
add('bulk',2,'2.3','Bulk collection','Payment against the retailer account. The desk or ERP later allocates it to bills.',()=>`
 ${lede('Collect against the account',retailer().n,'cash')}
 ${amountField('Collection amount','amount')}
 ${facts(kv('Total due',rs(dueNow())))}
 ${notice('This payment is not tied to individual orders. The desk applies it later.')}`,()=>P('Continue','bulkContinue'));
add('payment',2,'2.4','Payment','Amount may be lowered for part payment. TDS, deduction and discount apply only when relevant.',()=>`
 ${amountField('Amount from '+retailer().n,'amount')}
 ${sec('Payment method')}<div class="method" role="group" aria-label="Payment method">${[['Cash','cash'],['UPI','upi'],['Cheque','cheque']].map(([m,i])=>`<button class="${s.method===m?'on':''}" aria-pressed="${s.method===m}" data-act="method:${m}">${art(i,66)}${m}</button>`).join('')}</div>
 ${sec('Adjustments','If applicable')}
 ${card(row('TDS deducted',s.tds?rs(s.tds):'Recorded separately','landmark','go:tds')+row('Paying less',s.deduction||'Give a deduction reason','receipt','go:deduction')+row('Early payment discount','1% within 7 days','percent','go:discount'),'flush')}
 ${facts(kv('Amount',rs(s.amount),'','amount'),kv('TDS',rs(s.tds)),kv('Discount',rs(s.discount)),kv('Net payment',rs(payable()),'total','payable'))}`,()=>P('Continue','paymentNext',{chip:rs(payable()),live:'payable'}));
add('tds',2,'2.4.1','TDS deducted','TDS receivable, not a short payment. Legal section and applicability pending.',()=>`
 ${lede('Tax deducted by the retailer','Recorded separately from the payment.','clipboard')}
 ${field('TDS amount','tds','number','min="0" inputmode="numeric"',{pre:'₹'})}
 ${selectField('Section','tdsSection',['Pending legal approval'])}
 ${facts(kv('Certificate',tag('Awaited','warn')))}
 ${notice('Section eligibility is pending legal review.','warn')}`,()=>P('Apply TDS','tdsSave'));
add('deduction',2,'2.4.2','Payment deduction','A claim with a fixed reason. The unpaid balance remains open.',()=>`
 ${lede('Why is the retailer paying less?','Select one reason.','receipt')}
 ${radios('deduction',['Rate difference','Short supply','Damaged'])}
 ${(()=>{const ex=s.mode==='bulk'?dueNow():net(),got=Number(s.amount)||0;return got<ex?facts(kv('Expected amount',rs(ex)),kv('Received',rs(got)),kv('Claim amount',rs(ex-got),'total')):notice('The full amount is entered. Lower it on the payment screen to record a claim.')})()}
 ${notice('The claim is recorded separately. The outstanding balance stays open.','warn')}`,()=>P('Save reason','deductionSave',{off:!s.deduction}),{demo:{deduction:'Short supply',amount:18000}});
add('discount',2,'2.4.3','Early payment discount','Only eligible bills. Credit note GST treatment awaits legal review.',()=>`
 ${hero({pic:'discount',cap:'Early payment offer',right:tag('Sample','aqua','percent'),big:'1% off',body:'<p class="cap">If paid within 7 days of the bill</p>'})}
 ${facts(kv('Amount',rs(s.amount)),kv('Discount (1%)','−'+rs(Math.round(s.amount*.01))),kv('Payable',rs(s.amount-Math.round(s.amount*.01)),'total'))}
 ${notice('Example only. Live eligibility and GST credit-note treatment need validation.','warn')}`,()=>SG('Back to payment','payment')+P('Apply sample discount','discountSave'));
add('cashConfirm',2,'2.5','Confirm cash','Review the amount and method before the cash limit is checked.',()=>`
 ${outcome('Count the cash','Check the amount before you record it.','cash','',rs(payable()))}
 ${facts(kv('Retailer',retailer().n),kv('Method','Cash'))}
 ${card(`<strong class="t-label">Cash in hand after this: ${rs(s.cash+payable())}</strong>${cashMeter(s.cash,payable())}`)}`,()=>P('Confirm cash','cashConfirm',{chip:rs(payable())}));
add('cashLimit',2,'2.5.1','Cash limit reached','The owner-set agent limit is a hard block with no bypass.',()=>`
 ${outcome('Cash limit reached','Hand over cash before you collect more.','lock','bad','','safe')}
 ${card(cashMeter(s.cash,payable())+kv('Cash held now',rs(s.cash))+kv('This collection',rs(payable()))+kv('After collection',`<span class="neg">${rs(s.cash+payable())}</span>`,'total')+kv('Owner-set limit',rs(s.cashLimit)))}
 ${notice('Collection blocked. No override is available.','bad')}`,()=>SG('Back to payment','payment')+G('Go to handover','handover'),{demo:{cash:42700}});
add('cashTax',2,'2.5.1b','Cash threshold','The retailer ₹2 lakh cash check is pending legal scope confirmation.',()=>`
 ${outcome('Cash threshold review','This retailer’s cash total may reach ₹2 lakh.','alert','warn')}
 ${notice('The exact legal scope and blocking rules need approval. This prototype does not authorise accepting the cash.','warn')}`,()=>SG('Back to payment','payment'));
add('cashReceipt',2,'2.5.2','Cash receipt','Immutable receipt from the device-specific range. PDF sharing is represented by print.',()=>`
 ${outcomeSm('Cash received',s.offline?'Saved on this phone. It syncs when you are online.':'Receipt issued. It cannot be edited.','check','good','','cash')}
 ${receipt('Cash','Cash received')}`,()=>pdf()+G('View updated orders','updated'),{noBack:true,demo:{paymentAmount:20000}});
add('upiStatic',2,'2.6.1','UPI payment','Follows distributor configuration automatically. Never a choice by the agent.',()=>`
 ${card(`<div class="center"><span class="sub">Amount to pay</span><div class="t-display">${rs(payable())}</div>${qr()}<p class="hint">Illustrative QR, not payable</p></div>`)}
 ${card(`<div class="between"><span class="grow"><span class="sub">Distributor UPI ID</span><strong class="t-label">demo-distributor@invalid</strong></span>${iconBtn('copy','Copy UPI ID','copyUPI')}</div>`)}
 ${notice('The bank does not confirm this payment live. You must photograph the success screen.','warn','camera')}`,()=>G('Photograph payment proof','upiCamera'));
add('upiCamera',2,'2.6.1.1','Payment proof','Mandatory photo of the retailer’s payment success screen. Camera and OCR are simulated.',()=>finder(`<div class="mock ${s.proof?'on':''}">${sym('check','good')}<span>Payment successful</span><b>${rs(payable())}</b><span>UTR ${esc(s.utr)}</span><div class="line"></div><div class="line" style="width:60%"></div></div>`,s.proof?ic('check')+'Sample photo attached':'Keep the amount and UTR inside the frame'),
 ()=>s.proof?S('Retake photo','upiCapture',{icon:'camera'})+G('Review UTR','utr'):G('Review UTR','utr',{off:true})+btn('Take sample photo','upiCapture','primary',{icon:'camera'}),{dark:true});
add('utr',2,'2.6.1.2','Review UTR','OCR fields are editable. A duplicate UTR is blocked; uniqueness must also be enforced on the server.',()=>`
 ${lede('Check what we read','Correct anything that does not match the photo.','upi')}
 ${field('UTR','utr','text','inputmode="numeric"')}${field('Amount','proofAmount','number','min="1" inputmode="numeric"',{pre:'₹'})}
 <div class="pair">${field('Payment date','proofDate','date')}${field('Payment time','proofTime','time')}</div>
 ${notice('Each UTR can be used once. The bank still has to confirm the payment.','warn')}`,()=>P('Confirm details','utrConfirm'),{demo:{proof:true}});
add('upiPending',2,'2.6.1.3','UPI pending','Acknowledgement only. No cash increase and no order credit until accounts confirms.',()=>`
 ${outcome('Waiting for the bank','Proof recorded. Accounts will verify it.','clock','warn',rs(s.paymentAmount||payable()),'upi')}
 ${facts(kv('Retailer',retailer().n),kv('UTR',esc(s.utr)),kv('Status',tag('Pending confirmation','warn')))}
 ${notice('This is not a paid receipt. No credit is released until the bank confirms.','warn')}`,()=>pdf('Save acknowledgement')+G('Next retailer','collection'),{noBack:true,demo:{paymentAmount:20000}});
add('upiGateway',2,'2.6.2','Scan to pay','Locked amount and payment-specific QR generated by the configured gateway.',()=>`
 ${card(`<div class="center"><span class="sub">Locked amount</span><div class="t-display">${rs(payable())}</div>${qr()}${tag('Waiting for payment','warn')}<p class="hint">Illustrative QR, not payable</p></div>`)}
 ${S('Share demo payment link','shareLink',{icon:'share-2'})}
 ${notice('This QR works for this payment only. The bank must confirm it.')}`,()=>G('Wait for confirmation','upiWaiting'));
add('upiWaiting',2,'2.6.2.1','Bank confirmation','Within two minutes: verified receipt. Otherwise the mandatory photo and UTR fallback.',()=>`
 ${outcome('Waiting for payment','Bank confirmation may take up to 2 minutes.','clock','','','upi')}
 ${facts(kv('Payment started',tag('Done','good')),kv('Bank verification',tag('Waiting','warn')),kv('Receipt',tag('Not issued','plain','lock')))}`,()=>demoBtn('bank confirms','gatewaySuccess')+demoBtn('2-minute timeout','gatewayTimeout'));
add('upiReceipt',2,'2.6.2.2','UPI receipt','Shown only after bank confirmation. Does not increase agent cash.',()=>`
 ${outcomeSm('Bank confirmed','UPI payment verified. Your cash in hand is unchanged.','check','good','','upi')}${receipt('UPI','Bank confirmed')}`,()=>pdf()+G('View updated orders','updated'),{noBack:true,demo:{paymentAmount:20000,method:'UPI'}});
add('chequeStart',2,'2.7','Cheque collection','The front photo is mandatory before review.',()=>`
 ${outcome('Collect the cheque','Photograph the front to record it.','cheque','',rs(payable()))}
 ${facts(kv('Retailer',retailer().n),kv('Method','Cheque'))}
 ${notice('The photo is required. It is your evidence if the cheque is disputed.','warn','camera')}`,()=>G('Open camera','chequeCamera'));
add('chequeCamera',2,'2.7.1','Photograph cheque','Capture a clear image of the cheque front.',()=>finder(`<div class="mock wide ${s.chequeProof?'on':''}"><strong>${esc(s.bank)}</strong><div class="line" style="width:80%"></div><b>${rs(payable())}</b><span>${esc(s.chequeNo)}</span></div>`,s.chequeProof?ic('check')+'Sample cheque photo attached':'Fit the whole front of the cheque inside the frame'),
 ()=>s.chequeProof?S('Retake photo','chequeCapture',{icon:'camera'})+G('Review cheque details','chequeReview'):G('Review cheque details','chequeReview',{off:true})+btn('Take sample photo','chequeCapture','primary',{icon:'camera'}),{dark:true,demo:{chequeProof:true}});
add('chequeReview',2,'2.7.2','Review cheque','Editable OCR details. A future date automatically creates a post-dated status.',()=>`
 ${lede('Check against the cheque','Correct anything that does not match.','cheque')}
 ${field('Bank name','bank')}${field('Cheque number','chequeNo','text','inputmode="numeric"')}
 ${field('Amount','chequeAmount','number','min="1" inputmode="numeric"',{pre:'₹'})}${field('Cheque date','chequeDate','date')}
 ${s.chequeDate>'2026-12-25'?notice('Post-dated cheque. It goes to the PDC diary.','warn','calendar'):''}`,()=>P('Confirm cheque','chequeConfirm'),{demo:{chequeProof:true}});
add('chequeReceipt',2,'2.7.3','Cheque receipt','Subject to clearance. The cheque is added to the handover queue.',()=>`
 ${outcomeSm('Cheque recorded','Payment counts once the cheque clears.','cheque','warn')}${receipt('Cheque','Subject to clearance')}`,()=>pdf()+G('View updated orders','updated'),{noBack:true,demo:{paymentAmount:20000,method:'Cheque'}});
add('updated',2,'2.8','Orders updated','Payment status reflects the method. Pending UPI does not change balances.',()=>`
 ${outcomeSm('Collection recorded',retailer().n)}
 ${s.mode==='bulk'?notice(`${rs(s.paymentAmount)} received on account. The desk will allocate it.`):card(ords().map((o,i)=>line(o.id,open(i)&&settled(i)?rs(open(i))+' still due':'Due '+o.due.slice(0,6),'receipt',`<b>${rs(o.amt)}</b>${lateTag(o,i)}`)).join(''),'flush')}
 ${facts(kv('Cash in hand',rs(s.cash),'total'))}`,()=>SG('Back to retailer','retailer')+G('Next retailer','collection'),{noBack:true,demo:{paymentAmount:20000,cash:42700,paymentStatus:'Cash received',settled:{'0:0':12000,'0:1':8000}}});
add('promise',2,'2.9','Payment not ready','Record the promised amount and date. Future route scheduling is a backend requirement.',()=>`
 ${lede('When will they pay?',retailer().n,'calendar')}
 ${amountField('Promised amount','promiseAmount')}${field('Promised date','promiseDate','date','min="2026-12-25"')}
 ${notice('The retailer returns to your route on this date.','','calendar')}`,()=>P('Save promise','promiseSave'));
add('promiseSaved',2,'2.9a','Promise saved','Confirmation state, later tracked as kept, part-kept, late or broken.',()=>`
 ${outcome('Promise saved','The desk will schedule this retailer for the promised date.','calendar-clock','good',rs(s.promiseAmount))}
 ${facts(kv('Retailer',retailer().n),kv('Date',fmtDate(s.promiseDate)),kv('Status',tag('Promised','warn')))}`,()=>G('Back to collection','collection'),{noBack:true});

/* 3. Delivery */
const dueAt=()=>{const o=ordersOf(s.stopIndex),i=[0,1,2].find(i=>o[i].amt>(s.settled[s.stopIndex+':'+i]||0));return i===undefined?0:o[i].amt-(s.settled[s.stopIndex+':'+i]||0)};
const stopName=()=>stop()[1], stopPlace=()=>(retailers[s.stopIndex]||retailers[0]).a;
add('delivery',3,'3.0','Delivery','Route entry: fixed route, loading gate and stop progress.',()=>`
 ${hero({pic:'boxes',cap:'Invoices loaded',right:s.departed?tag('On route','aqua','truck'):tag('At godown','aqua','lock'),big:`${loadedN()} of 5`,below:`<div class="gap-top">${progress(loadedN(),5)}</div>`,panel:{cap:'delivered',label:'Delivered',value:`${Object.values(s.stopStatus).filter(x=>x==='Delivered').length} of 14`,note:'stops today',of:[Object.values(s.stopStatus).filter(x=>x==='Delivered').length,14],items:[['Boxes to load','80',miniBar(loadedN(),5,`${loadedN()} of 5 invoices loaded`),'box']]},cta:go(s.departed?'View loading list':'Go to loading list','loading','white')})}
 ${sec('Assigned stops','5 of 14 shown')}
 ${card(invoices.map((v,j)=>{const st=s.stopStatus[j];return step(j+1,v[1],`${v[0]} · ${v[2]} boxes`,'deliveryStop:'+j,st==='Delivered'?tag('Delivered','good'):st==='Failed'?tag('Not delivered','bad'):tag('Pending','warn'),st==='Delivered'?'done':st==='Failed'?'fail':s.departed&&j===invoices.findIndex((_,k)=>!s.stopStatus[k])?'now':'')}).join(''),'steps')}`,()=>'',{root:true});
add('loading',3,'3.1','Loading list','Each invoice must be checked before departure. Departure time is recorded only after all are loaded.',()=>`
 ${card(`<div class="between"><span><strong class="t-title">${loadedN()} of 5 loaded</strong><span class="sub">80 boxes total</span></span>${art('van',112)}</div><div class="gap-top">${progress(loadedN(),5).replaceAll('var(--aqua)','var(--navy)')}</div>`)}
 ${picks(invoices.map((v,j)=>check('loaded',j,s.loaded[j],v[0],v[1],v[2]+' boxes')).join(''))}
 ${s.loaded.every(Boolean)?notice('All invoices loaded. Ready to depart.','good'):notice('Tick each invoice as it goes onto the vehicle. You can depart when all five are loaded.','warn','lock')}`,()=>P('Depart','depart',{off:!s.loaded.every(Boolean),chip:loadedN()+'/5'}),{demo:{loaded:[true,true,true,false,false]}});
add('stop',3,'3.2','Delivery stop','Retailer, address, call and map, invoice, boxes, and conditional return or collection.',()=>`
 ${hero({pic:'dropoff',cap:`Stop ${s.stopIndex+1} of 14`,right:s.stopStatus[s.stopIndex]?tag(s.stopStatus[s.stopIndex]==='Failed'?'Not delivered':'Delivered',s.stopStatus[s.stopIndex]==='Failed'?'bad':'good'):tag(stop()[2]+' boxes','aqua','box'),lead:stopName(),body:`<p class="cap">${stopPlace()}</p>`})}
 ${pair(S('Call','call',{icon:'phone'}),S('Map','map',{icon:'map'}))}
 ${s.stopIndex<3?card(`<div class="row solo">${art('cash',72)}<span class="grow"><span class="sub">Amount to collect at this stop</span><strong class="t-title">${rs(dueAt())}</strong></span></div>`):''}
 ${facts(kv('Invoice',stop()[0]),kv('Date','25 Dec 2026'),kv('Boxes',stop()[2]))}
 ${s.stopIndex===0?card(row('Return pickup',s.returns.length?`${s.returns.length} items added`:'Return due','undo-2','go:returns'),'flush'):''}
 ${notice('Only the shop’s OTP can close a delivery.','','shield')}`,()=>s.stopStatus[s.stopIndex]?G('Next stop','delivery'):SG('Could not deliver','failed')+G('Delivered, get OTP','deliveryOtp'),{demo:{departed:true}});
add('deliveryOtp',3,'3.3','Shop OTP','Only the OTP closes a delivery. The time and place of confirmation is recorded, not the time of sync.',()=>`
 ${otpScene()}
 <div class="sheet otpcard">${pitch('Ask the shop','for the code.','Sent to the shop’s number <b>+91 98xxxxxx21</b>')}
 ${otp()}${resend()}<p class="attempts">${ic('shield')}<span>A signature or photo cannot replace this code. Time and place are recorded.</span></p>
 ${P('Confirm delivery','verifyDelivery')}
 ${terms('Demo code: 123456')}</div>`,()=>'',{welcome:true,header:true});
add('deliveryDone',3,'3.3a','Delivery confirmed','OTP verified. Collection opens automatically if an amount is due.',()=>`
 ${outcome('Delivery confirmed','Shop OTP verified.','check','good','','van')}
 ${facts(kv('Retailer',stopName()),kv('Invoice',stop()[0]),kv('Boxes',stop()[2]),kv('Confirmed at','11:35 AM (demo)'),kv('Location','Warangal (demo)'))}
 ${s.offline?notice('Saved on this phone. Waiting to sync.','warn'):''}`,()=>G('Next stop','delivery'),{noBack:true,demo:{stopIndex:3}});
add('failed',3,'3.4','Could not deliver','Only six predefined reasons, with no free-text input.',()=>`
 ${lede('Why could you not deliver?','Select one reason.','van')}${radios('failed',reasons)}
 ${notice('The stop goes back to the dispatch desk with this reason.')}`,()=>P('Save reason','failSave',{off:!s.failed}),{demo:{failed:'Shop closed'}});
add('failedSaved',3,'3.4a','Not delivered','Dispatch reason confirmation. The delivery is not closed as successful.',()=>`
 ${outcome('Delivery not completed','The dispatch desk has your reason.','alert','warn','','van')}
 ${facts(kv('Retailer',stopName()),kv('Invoice',stop()[0]),kv('Reason',esc(s.failed)))}`,()=>G('Back to delivery route','delivery'),{noBack:true,demo:{failed:'Shop closed'}});
const RET=[{name:'Amoxicillin 500mg',batch:'FRESH01',type:'Fresh',qty:5},{name:'Paracetamol 500mg',batch:'EXP01',type:'Expiry',qty:10}];
add('returns',3,'3.5','Return pickup','Add multiple return lines. Return types are assigned by system rules.',()=>`
 ${lede('Items to return',stopName(),'returns')}
 ${s.returns.length?s.returns.map((r,i)=>card(`<div class="row solo">${sym('box')}<span class="grow"><strong>${esc(r.name)}</strong><span class="sub">Batch ${esc(r.batch)}</span></span><span class="end"><b>${r.qty} strips</b>${tag(r.type,r.type==='Expiry'?'warn':'')}</span></div>${link('Remove item','removeReturn:'+i)}`)).join(''):card(outcomeSm('No return items yet','Add each item the retailer returns.','box',''))}
 ${SG('Add item','batch',{icon:'plus'})}
 ${notice('The system sets the return type from master data and dates.','','lock')}${link('How returns are classified','go:returnRules','info')}`,()=>G('View return slip','returnSlip',{off:!s.returns.length}),{demo:{returns:RET}});
add('batch',3,'3.5.1','Find by batch','The batch number is mandatory and is looked up in B2B master data.',()=>`
 ${lede('Enter the batch number','It is printed on the strip.','meds')}
 ${field('Batch number (required)','batch','text','placeholder="e.g. AMC7845" autocapitalize="characters"')}
 ${demoHint('Demo batches: AMC7845 (several manufacturers), FRESH01, OLD01, EXP01. Anything else shows no match.')}`,()=>P('Find product','findBatch'));
add('returnProduct',3,'3.5.2','Return product','Read-only medicine and classification. Only quantity is editable. The original invoice shows for fresh returns.',()=>`
 ${card(`<div class="row solo">${art('meds',84)}<span class="grow">${tag('Batch found','good')}<strong class="t-heading">${s.returnType==='Expiry'?'Paracetamol 500mg':'Amoxicillin 500mg'}</strong></span></div>`)}
 ${facts(kv('Manufacturer',esc(s.manufacturer)),kv('Batch',esc(s.batch)),kv('Pack','10 × 10 tablets'),kv('Expiry',s.returnType==='Expiry'?'Jan 2027':'Jul 2027'),kv('Return type',tag(s.returnType,s.returnType==='Expiry'?'warn':s.returnType==='Fresh'?'good':'','lock')),s.returnType==='Fresh'?kv('Original invoice','INV-8724'):'')}
 ${field('Quantity (strips)','quantity','number','min="1" step="1" inputmode="numeric"')}
 ${notice('The return type is set automatically and cannot be edited.','','lock')}`,()=>P('Add to return','addReturn'),{demo:{batch:'FRESH01'}});
add('manufacturer',3,'3.5.3','Choose manufacturer','Only matching manufacturers. The agent identifies the name printed on the strip.',()=>`
 ${lede('Which name is on the strip?','This batch number belongs to more than one product.','meds')}
 ${radios('manufacturer',['Sun Pharma','Cipla','Dr. Reddy’s'])}`,()=>G('Continue','returnProduct'),{demo:{batch:'AMC7845',returnType:'Older'}});
add('returnRules',3,'3.5.4','Return type rules','Reference only, not a choice screen for the agent.',()=>`
 ${lede('How returns are classified','The system decides. This page is for reference.','clipboard')}
 ${card(line('Fresh','Sold on a PharmaOS invoice by this distributor. The original invoice is shown.','receipt','','good')+line('Older','Sold before PharmaOS. No invoice is available.','clock')+line('Expiry','The batch is inside the configured expiry window.','calendar','','warn'),'flush')}
 ${notice('The expiry window and order of precedence must come from master data and approved business rules.','warn')}`,()=>SG('Back to return pickup','returns'));
add('returnSlip',3,'3.5.5','Return slip','Claim only. Credit follows godown inspection.',()=>`
 ${outcomeSm('Goods collected','The godown will inspect them.','box')}
 <div class="ticket"><div class="stub"><span><span class="sub">Return reference</span><strong class="t-heading">RET-004521</strong></span>${tag('Claim','warn')}</div><div class="rows">${kv('Retailer',stopName())}${s.returns.map(r=>kv(`${esc(r.name)}<span class="sub">${esc(r.batch)} · ${esc(r.type)}</span>`,'Qty '+r.qty)).join('')}</div></div>
 ${notice('This is a claim. Credit follows after the godown checks the goods.','warn','shield')}`,()=>pdf()+G('Back to delivery stop','stop'),{demo:{returns:RET}});

/* 4. Handover */
const cheques42=()=>s.chequeList.reduce((n,c)=>n+c[2],0);
add('handover',4,'4.1','Handover','Cash and cheques are physically handed over separately. Pending UPI is information only.',()=>`
 ${hero({pic:'safe',cap:'Cash still held',right:tag(date,'aqua','calendar'),big:rs(s.cash),panel:{cap:'of limit used',label:'Owner-set limit',value:rs(s.cashLimit),note:`${rs(Math.max(0,s.cashLimit-s.cash))} room left`,of:[s.cash,s.cashLimit],warn:true,items:[['Cash collected',rs(s.cashToday),`<span class="foot"><span class="note">Today</span>${art('cash',60)}</span>`]]}})}
 ${s.handoverStatus?notice('Latest handover: '+esc(s.handoverStatus),s.handoverStatus==='Confirmed'?'good':'warn'):''}
 ${sec('Ready to hand over')}
 ${card(row('Cash','Count it before you hand it over','cash','go:handCash',`<b>${rs(s.cash)}</b>`)+row('Cheques',s.chequeList.length+' in hand','cheque','go:handCheques',`<b>${rs(cheques42())}</b>`),'flush')}
 ${card(line('UPI pending confirmation','For information. Nothing to hand over.','clock',s.pendingUPI?`<b>${rs(s.pendingUPI)}</b>`:'','warn'),'flush')}
 ${notice('Expenses never reduce the cash you hand over.')}`,()=>'',{root:true});
add('handCash',4,'4.2','Hand over cash','Declare the physical amount being handed over. It goes to the desk queue.',()=>`
 ${lede('Count the cash first','Enter what you are physically handing over.','safe')}
 ${amountField('I am handing over','handoverAmount')}
 ${facts(kv('Cash collected today',rs(s.cashToday)),kv('Cash held now',rs(s.cash),'total'))}
 ${notice('Do not deduct expenses. The desk counts the cash and confirms.')}`,()=>P('Hand over cash','handCashSubmit'));
add('handCheques',4,'4.3','Hand over cheques','Select each cheque physically handed in. Separate from cash.',()=>`
 ${lede('Which cheques are you handing in?','Tick each one as you hand it over.','cheque')}
 ${picks(s.chequeList.map((c,i)=>check('cheques',i,s.cheques[i],c[1],'No. '+c[0],rs(c[2]))).join(''))}
 ${facts(kv('Selected',s.cheques.filter(Boolean).length),kv('Total',rs(chequeSum()),'total'))}
 ${notice('Cheques still need to clear at the bank.')}`,()=>P('Hand over cheques','handChequeSubmit',{off:!s.chequeList.length||!s.cheques.some(Boolean),chip:rs(chequeSum())}));
add('handPending',4,'4.4a','Waiting for desk','The request enters the collection desk queue. Confirmation is asynchronous in production.',()=>`
 ${outcome('Handover sent','The collection desk is verifying it.','clock','',rs(s.handoverKind==='cash'?s.handoverAmount:s.handSum))}
 ${facts(kv('Type',s.handoverKind==='cash'?'Cash':'Cheques'),kv('Status',tag('Pending desk verification','warn')))}
 ${demoHint('In production the desk responds. Use a demo button to see each result.')}`,()=>demoBtn('desk count matches','handMatch')+(s.handoverKind==='cash'?demoBtn('₹300 short','handShort'):'')+G('Back to home','home'),{noBack:true,demo:{handoverStatus:'Pending desk verification'}});
add('handConfirmed',4,'4.4','Handover confirmed','Declared and counted cash match. Linked collections are confirmed against retailers.',()=>`
 ${outcome('Handover confirmed','The collection desk has verified it.','check','good',rs(s.handoverKind==='cash'?s.counted:s.handSum),'safe')}
 ${s.handoverKind==='cash'?facts(kv('Declared',rs(s.handoverAmount)),kv('Counted',rs(s.counted)),kv('Shortage','₹0','total')):facts(kv('Cheques handed over',s.handCount),kv('Status',tag('Desk verified','good')))}
 ${notice('Retailer collection records are confirmed. Cheques still need bank clearance.')}`,()=>G('Back to handover','handover'),{noBack:true});
add('handShortage',4,'4.4b','Shortage recorded','The shortage stays against the agent, never the retailer. Disputes go to the owner.',()=>`
 ${outcome('Shortage recorded','The desk counted less than you declared.','alert','warn',`<span class="neg">−${rs(s.shortage)}</span>`)}
 ${facts(kv('Declared',rs(s.handoverAmount)),kv('Counted',rs(s.counted)),kv('Reason from desk','Cash counting difference'),kv('Shortage this month',`<span class="neg">−${rs(300+s.shortage)}</span>`,'total'))}
 ${notice('Recorded against you, not the retailer. To dispute it, call the owner.','warn')}`,()=>S('Call owner','call',{icon:'phone'})+G('Acknowledge','handover'),{noBack:true,demo:{shortage:300,counted:22400}});

/* 5. Expenses */
const EXP={Fuel:'fuel',Parking:'square-parking',Porter:'package',Other:'ellipsis'};
add('expenses',5,'5.0','Expenses','Entry and approval tracking. Expense amounts never net off cash.',()=>`
 ${hero({pic:'receipt',cap:'Submitted today',right:tag(date,'aqua','calendar'),big:rs(spent()),cta:go('Record expense','expense','aqua',{icon:'plus'})})}
 ${sec('Recent expenses')}
 ${s.expenses.length?card(s.expenses.map(e=>line(esc(e.type),date,EXP[e.type]||'receipt',`<b>${rs(e.amount)}</b>${tag(e.status,'warn')}`)).join(''),'flush'):card(outcomeSm('No expenses yet','Record one to send it to your owner for approval.','receipt',''))}
 ${notice('Your owner approves expenses. They never change your cash handover.')}`,()=>'',{root:true,demo:{expenses:[{type:'Fuel',amount:800,status:'Pending approval'},{type:'Parking',amount:60,status:'Pending approval'}]}});
add('expense',5,'5.1','New expense','Four expense types, amount, optional bill photo, submitted for owner approval.',()=>`
 ${amountField('Amount spent','expenseAmount')}
 ${sec('Expense type')}${radios('expenseType',['Fuel','Parking','Porter','Other'])}
 ${card(row('Bill photo','Optional','camera','go:expenseCamera',s.expensePhoto?tag('Attached','good'):''),'flush')}
 ${notice('This is not subtracted from your cash handover.')}`,()=>P('Submit expense','expenseSubmit'));
add('expenseCamera',5,'5.1a','Bill photo','Optional proof capture. This is a simulated camera.',()=>finder(`<div class="mock ${s.expensePhoto?'on':''}">${sym('receipt')}<b>Bill or receipt</b><div class="line"></div><div class="line"></div><div class="line" style="width:60%"></div></div>`,'Optional. You can submit without a photo.'),()=>SG('Skip photo','expense')+btn('Attach sample photo','expenseCapture','primary',{icon:'camera'}),{dark:true});
add('expenseDone',5,'5.1b','Expense submitted','Pending owner approval. Not a cash adjustment.',()=>`
 ${outcome('Expense submitted','Sent to your owner for approval.','check','good',rs(s.expenseAmount),s.expenseType==='Fuel'?'fuel':'receipt')}
 ${facts(kv('Type',esc(s.expenseType)),kv('Bill photo',s.expensePhoto?'Attached':'Not attached'),kv('Status',tag(s.offline?'Saved on this phone':'Pending approval','warn')),kv('Cash in hand, unchanged',rs(s.cash)))}`,()=>S('Add another expense','newExpense',{icon:'plus'})+G('Back to expenses','expenses'),{noBack:true});

/* 6. End of day */
add('end',6,'6.1','End of day','Collections by method, handover status, owner-approved carry when allowed, and the end-day action.',()=>{const c=s.cashToday,u=10200+(s.upiTotal||0),q=2500+(s.chequeTotal||0);return `
 ${hero({pic:'cash',cap:'Total collected today',right:tag(date,'aqua','calendar'),big:rs(s.collected),below:`<div class="gap-top">${bar([[c,'#fff'],[u,'var(--aqua)'],[q,'#8FA8FF']],'Split by method')}</div><div class="splitlist"><div style="--c:#fff">Cash<b>${rs(c)}</b></div><div style="--c:var(--aqua)">UPI, confirmed<b>${rs(u)}</b></div><div style="--c:#8FA8FF">Cheques, subject to clearance<b>${rs(q)}</b></div></div>`})}
 ${sec('Before you close')}
 ${card(line('Cash handed over',s.cash?`${rs(s.cash)} still in hand`:'Nothing in hand','cash',s.cash?tag('No','warn'):tag('Yes','good'),s.cash?'warn':'good')+line('Items synced',s.queue?`${s.queue} waiting to send`:'Everything is sent','sync',s.queue?tag('Waiting','warn'):tag('Done','good'),s.queue?'warn':'good')+line('Expenses submitted','','receipt',`<b>${rs(spent())}</b>`)+line('UPI pending confirmation','','clock',`<b>${rs(s.pendingUPI||0)}</b>`),'flush')}
 ${s.cash>0&&s.allowCarry?toggle('carrySelected','Carry cash overnight','Your owner allows this.'):''}
 ${s.cash>0&&!s.allowCarry?notice('Hand over your cash before you end the day.','warn','lock'):''}
 ${notice('At cut-off, your owner is alerted if you still hold cash.','','bell')}`},()=>(s.cash>0?SG('Go to handover','handover'):'')+P('End day','endCheck',{off:s.closed}));
add('endBlocked',6,'6.1a','Day not closed','Cash held without owner authorisation cannot close the day.',()=>`
 ${outcome('Hand over cash first','You cannot close the day while you hold cash.','lock','bad',rs(s.cash),'safe')}
 ${facts(kv('Overnight permission',tag('Not allowed','bad','lock')))}
 ${notice('At cut-off, your owner is alerted about cash you still hold.','warn','bell')}`,()=>SG('Back to end of day','end')+G('Go to handover','handover'));
add('endCarry',6,'6.1b','Overnight cash','Shown only when the owner permits overnight carry.',()=>`
 ${outcome('Carry cash overnight','Your owner has allowed this.','moon','',rs(s.cash))}
 ${facts(kv('Permission',tag('Owner allowed','good')))}
 ${notice('This amount appears when you start your next day.','warn')}`,()=>SG('Back to review','end')+P('Confirm and end day','closeDay'),{demo:{allowCarry:true,carrySelected:true}});
add('endDone',6,'6.1c','Day closed','Confirmed closure or approved overnight carry. Handover status is never overstated.',()=>`
 ${outcome('Day closed','Your activity has been recorded.','check','good',rs(s.collected))}
 ${facts(kv('Date',date),kv('Cash still held',rs(s.cash)),kv('Cash handed over',s.cash===0?tag('Yes','good'):tag('No, approved carry','warn')),kv('Expenses',rs(spent())))}`,()=>G('Back to home','home'),{noBack:true,demo:{cash:0,queue:0,closed:true}});
