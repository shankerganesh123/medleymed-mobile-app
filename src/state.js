/* Sample data and flow rules, carried over from PharmaOS_Interactive_Prototype.html, with the ledger fixes noted below. */
let current='splash', history=[], timer, toastTimer;
const date='Fri, 25 Dec 2026';
const initial=()=>({phone:'9876543221',language:'English',otpAttempts:0,started:false,offline:false,queue:3,cash:22700,collected:31200,cashToday:18500,carry:4200,cashLimit:50000,retailer:0,orders:[true,true,false,false],credit:false,mode:'order',amount:20000,method:'Cash',tds:0,deduction:'',discount:0,splitReason:'',gateway:false,proof:false,chequeProof:false,utr:'426318720945',paymentStatus:'',paymentAmount:0,paid:0,bulkPaid:0,promiseAmount:20000,promiseDate:'2026-12-28',loaded:[false,false,false,false,false],departed:false,delivered:false,failed:'',batch:'',manufacturer:'Sun Pharma',returnType:'Fresh',quantity:5,returns:[],handoverAmount:22700,cheques:[true,true],handoverKind:'cash',handoverStatus:'',counted:22700,shortage:0,expenseType:'Fuel',expenseAmount:800,expensePhoto:false,expenses:[],allowCarry:false,carrySelected:false,closed:false,filter:'All',textSize:'Standard',collectedBy:{},stopStatus:{},settled:{},viaCheque:{},cleared:{},creditUsed:{},covered:[],receiptNo:4812,issued:0,chequeList:[['000452','HDFC Bank',30000],['000453','ICICI Bank',12000]],handSum:0,handCount:0});
const retailers=[{n:'Sri Lakshmi Medicals',a:'Hanamkonda, Warangal',id:'ORD-1101',due:50000,kind:'Collection'},{n:'Sai Pharmacy',a:'Kazipet, Warangal',id:'INV-8725',due:124500,kind:'Delivery'},{n:'Vasavi Medical Hall',a:'Warangal',id:'ORD-1116',due:36000,kind:'Collection'},{n:'Apollo Pharma',a:'Subedari, Warangal',id:'INV-8727',due:38000,kind:'Delivery'}];const retailer=()=>retailers[s.retailer];
/* Each retailer has its own bills, and they add up to the total due. The last one is disputed. */
const LEDGER=[
 [['ORD-1101',12000,12,19,'6 days overdue'],['ORD-1123',8000,15,22,'3 days overdue'],['ORD-1148',20000,20,27,'Due in 2 days'],['ORD-1154',10000,22,29,'Disputed']],
 [['ORD-1087',42000,10,17,'8 days overdue'],['ORD-1109',31500,14,21,'4 days overdue'],['ORD-1139',36000,19,26,'Due tomorrow'],['ORD-1157',15000,22,29,'Disputed']],
 [['ORD-1116',9000,13,20,'5 days overdue'],['ORD-1127',7000,16,23,'2 days overdue'],['ORD-1145',14000,20,27,'Due in 2 days'],['ORD-1160',6000,22,29,'Disputed']],
 [['ORD-1112',10000,13,20,'5 days overdue'],['ORD-1131',8500,17,24,'1 day overdue'],['ORD-1150',12500,21,28,'Due in 3 days'],['ORD-1162',7000,22,29,'Disputed']],
].map(l=>l.map(([id,amt,d,due,late])=>({id,amt,date:d+' Dec 2026',due:due+' Dec 2026',late})));
const ordersOf=r=>LEDGER[r]||LEDGER[0], ords=()=>ordersOf(s.retailer);
/* settled: money already recorded against a bill, so it can never be collected twice. */
const key=i=>s.retailer+':'+i, settled=i=>s.settled[key(i)]||0, open=i=>ords()[i].amt-settled(i);
const dueNow=(r=s.retailer)=>Math.max(0,retailers[r].due-(s.cleared[r]||0)), routeDue=()=>retailers.reduce((n,_,r)=>n+dueNow(r),0);
const creditLeft=()=>s.creditUsed[s.retailer]?0:500;
const firstOpen=()=>[0,1,2].map(open).find(Boolean)||0;
const selected=()=>[0,1,2].reduce((n,i)=>n+(s.orders[i]?open(i):0),0);const net=()=>Math.max(0,selected()-(s.credit?creditLeft():0));const payable=()=>Math.max(0,Number(s.amount)-Number(s.tds)-Number(s.discount));
function words(n){n=Math.round(Number(n));if(!Number.isFinite(n)||n<0||n>99999999)return 'Demo amount';const a=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],b=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];function w(x){if(x<20)return a[x];if(x<100)return b[Math.floor(x/10)]+(x%10?' '+w(x%10):'');if(x<1000)return w(Math.floor(x/100))+' hundred'+(x%100?' '+w(x%100):'');for(const [v,t] of [[10000000,'crore'],[100000,'lakh'],[1000,'thousand']])if(x>=v)return w(Math.floor(x/v))+' '+t+(x%v?' '+w(x%v):'');return ''}return 'Rupees '+(w(n)||'zero')+' only'}
const invoices=[['INV-8724','Sri Lakshmi Medicals',24],['INV-8725','Sai Pharmacy',12],['INV-8726','Vasavi Medical Hall',18],['INV-8727','Apollo Pharma',16],['INV-8728','Ramesh Medicos',10]];const reasons=['Shop closed','Owner absent','Refused','Address not found','Payment not ready','Vehicle problem'];
const stop=()=>invoices[s.stopIndex||0];

let s=initial();
function defaults(){Object.assign(s,{bank:'HDFC Bank',chequeNo:'000452',chequeAmount:s.amount,chequeDate:'2026-12-28',proofAmount:s.amount,proofDate:'2026-12-25',proofTime:'11:24',tdsSection:'Pending legal approval',stopIndex:0,usedUTRs:[]})}defaults();
function positive(n){return Number.isFinite(Number(n))&&Number(n)>0}
function queued(){if(s.offline)s.queue++}
function record(method,amount){
  const cleared=Number(amount)+Number(s.tds)+Number(s.discount)+(s.mode==='order'&&s.credit?creditLeft():0);
  s.receiptNo=4812+s.issued;s.issued++;
  if(s.mode==='order'){let left=cleared;s.covered=[];[0,1,2].forEach(i=>{if(!s.orders[i]||left<=0||!open(i))return;const x=Math.min(open(i),left);s.settled[key(i)]=settled(i)+x;left-=x;s.covered.push(ords()[i].id);if(method==='Cheque')s.viaCheque[key(i)]=true});if(s.credit)s.creditUsed[s.retailer]=true;s.credit=false}
  if(method!=='Cheque')s.cleared[s.retailer]=(s.cleared[s.retailer]||0)+cleared;
  else{s.chequeList.push([s.chequeNo,s.bank,Number(amount)]);s.cheques.push(true)}
  s.collectedBy[s.retailer]=(s.collectedBy[s.retailer]||0)+Number(amount);s.paymentAmount=Number(amount);s.paymentStatus=method==='Cheque'?'Subject to clearance':method==='UPI'?'Bank confirmed':'Cash received';s.method=method;if(s.mode==='bulk')s.bulkPaid+=s.paymentAmount;else s.paid+=s.paymentAmount;s.collected+=s.paymentAmount;if(method==='Cash'){s.cash+=s.paymentAmount;s.cashToday+=s.paymentAmount}else if(method==='UPI')s.upiTotal=(s.upiTotal||0)+s.paymentAmount;else s.chequeTotal=(s.chequeTotal||0)+s.paymentAmount;queued()}
/* Start from the two oldest open bills. */
function pickOldest(){let n=0;s.orders=[0,1,2,3].map(i=>i<3&&open(i)>0&&n++<2);s.credit=false;s.splitReason=''}
/* Appearance belongs to the device, not to the day's data, so a demo reset keeps it. */
let theme='light';try{if(localStorage.getItem('pharmaos-look')==='dark')theme='dark'}catch{}
function setTheme(t,at){theme=t==='toggle'?(theme==='dark'?'light':'dark'):t;try{localStorage.setItem('pharmaos-look',theme)}catch{}
  const paint=()=>{document.body.classList.toggle('night-ui',theme==='dark');document.querySelectorAll('.stage .phone:not(.dark),.mini .phone:not(.dark)').forEach(p=>p.classList.toggle('night',theme==='dark'));render();const b=$('#lookbtn');if(b)b.textContent=theme==='dark'?'Light mode':'Dark mode'};
  if(!at||!document.startViewTransition||calm()){paint();return}
  const [x,y]=at,r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
  document.startViewTransition(paint).ready.then(()=>document.documentElement.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${r}px at ${x}px ${y}px)`]},{duration:520,easing:'cubic-bezier(.3,0,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{})}
function action(a,at){if(a.startsWith('theme:')){setTheme(a.slice(6),at);return}if(a.startsWith('jump:')){jump(a.slice(5));return}if(a.startsWith('view:')){setView(a.slice(5));return}if(a.startsWith('size:')){s.textSize=a.slice(5);render();return}if(a.startsWith('go:')){let id=a.slice(3);if(id==='handCash')s.handoverAmount=s.cash;if(id==='orders'&&!selected())pickOldest();if(id==='expense'){/* retain input when returning from optional photo */}nav(id);return}if(a.startsWith('retailer:')){s.retailer=Number(a.split(':')[1]);pickOldest();if(current==='home'&&retailer().kind==='Delivery'){s.stopIndex=Math.min(s.retailer,4);s.failed='';nav(s.departed?'stop':'loading')}else nav('retailer');return}if(a.startsWith('deliveryStop:')){s.stopIndex=Number(a.split(':')[1]);s.failed='';nav(s.departed?'stop':'loading');return}if(a.startsWith('lang:')){s.language=a.slice(5);render();return}if(a.startsWith('method:')){s.method=a.slice(7);render();return}if(a.startsWith('removeReturn:')){s.returns.splice(Number(a.split(':')[1]),1);render();return}
switch(a){case'reset':s=initial();defaults();history=[];current='splash';shown='';setView('prototype');msg('Demo reset.');break;
  case'scene':sceneStill=!sceneStill;render();break;
  case'back':move='back';current=history.pop()||(s.started?'home':'login');render();break;
  case'menu':openMenu();break;
  case'closeMenu':closeMenu();break;
case'login':if(s.otpAttempts>=5){nav('locked');break}if(!/^\d{10}$/.test(s.phone)){msg('Enter a valid 10-digit number.');break}if(s.phone!=='9876543221'){msg('This number is not registered as an agent.');break}nav('otp');break;
case'verifyLogin':case'verifyDelivery':checkCode(a);break;
  case'codeWrong:verifyLogin':case'codeWrong:verifyDelivery':case'codeRight:verifyLogin':case'codeRight:verifyDelivery':{const wrong=a.startsWith('codeWrong');a=a.split(':')[1];if(wrong){if(a==='verifyLogin'){s.otpAttempts++;if(s.otpAttempts>=5){nav('locked');break}render()}else render();otpMood('wrong');$('.stage [data-otp-say]').textContent=a==='verifyLogin'?'That code is not right. Try again.':'That code is not right. The delivery stays open.';break}if(a==='verifyLogin'){s.otpAttempts=0;const first=!s.started;s.started=true;nav('home');if(first)msg('Day started at 9:41 AM. Time and place recorded.')}else{s.delivered=true;s.stopStatus[s.stopIndex]='Delivered';queued();if(s.stopIndex<3){s.retailer=s.stopIndex;pickOldest();nav('retailer');history=['delivery'];msg('Delivery verified. Collection opened for this retailer.')}else nav('deliveryDone')}break}
case'resend':otpUntil=0;startTimer();msg('Demo code resent: 123456');break;
  
case'sync':if(s.offline){msg('No connection. Items remain saved.');break}s.queue=0;render();msg('Queue sent once. No duplicate records in demo.');break;
  case'logout':if(s.queue&&s.offline){msg('Reconnect and sync before logging out.');break}s.queue=0;nav('login');msg('Signed out.');break;
case'orderContinue':s.mode='order';s.amount=net();s.tds=0;s.discount=0;s.deduction='';nav('payment');break;
  case'bulkContinue':if(!positive(s.amount)){msg('Enter a valid amount.');break}s.mode='bulk';s.tds=0;s.discount=0;s.deduction='';nav('payment');break;
  case'saveSplit':if(!s.splitReason.trim()){msg('A reason is required.');break}nav('orders');break;
  case'tdsSave':if(Number(s.tds)<0||Number(s.tds)>=Number(s.amount)){msg('TDS must be less than the payment amount.');break}nav('payment');break;
  case'deductionSave':nav('payment');break;
  case'discountSave':s.discount=Math.round(Number(s.amount)*.01);nav('payment');break;
case'paymentNext':if(!positive(s.amount)||!positive(payable())){msg('Enter a positive payment amount.');break}if(s.mode==='order'&&Number(s.amount)>net()){msg('Amount exceeds selected order balance.');break}s.proofAmount=payable();s.chequeAmount=payable();s.proof=false;s.chequeProof=false;nav(s.method==='Cash'?'cashConfirm':s.method==='UPI'?(s.gateway?'upiGateway':'upiStatic'):'chequeStart');break;
case'cashConfirm':if(payable()>=200000){nav('cashTax');break}if(s.cash+payable()>s.cashLimit){nav('cashLimit');break}record('Cash',payable());nav('cashReceipt');break;
case'copyUPI':navigator.clipboard?.writeText('demo-distributor@invalid').then(()=>msg('Demo UPI ID copied.')).catch(()=>msg('Demo UPI ID: demo-distributor@invalid'));break;
  case'shareLink':msg('Demo only. No real payment link is generated.');break;
  case'upiCapture':s.proof=true;s.utr=String(426318720945+s.usedUTRs.length);render();break;
  case'utrConfirm':if(!s.proof){msg('Capture mandatory proof first.');break}if(!s.utr.trim()||!positive(s.proofAmount)||!s.proofDate||!s.proofTime){msg('Complete all payment proof fields.');break}if(s.usedUTRs.includes(s.utr)){msg('This payment has already been recorded.');break}if(s.mode==='order'&&Number(s.proofAmount)>net()){msg('Amount exceeds selected order balance.');break}s.usedUTRs.push(s.utr);s.paymentAmount=Number(s.proofAmount);s.pendingUPI=(s.pendingUPI||0)+s.paymentAmount;s.paymentStatus='UPI pending';queued();nav('upiPending');break;
  case'gatewaySuccess':record('UPI',payable());nav('upiReceipt');break;
  case'gatewayTimeout':nav('upiCamera');break;
case'chequeCapture':s.chequeProof=true;render();break;
  case'chequeConfirm':if(!s.chequeProof||!s.bank.trim()||!s.chequeNo.trim()||!positive(s.chequeAmount)||!s.chequeDate){msg('Complete cheque details and mandatory photo.');break}if(s.mode==='order'&&Number(s.chequeAmount)>net()){msg('Amount exceeds selected order balance.');break}record('Cheque',s.chequeAmount);nav('chequeReceipt');break;
  case'print':window.print();break;
  case'promiseSave':if(!positive(s.promiseAmount)||s.promiseDate<'2026-12-25'){msg('Enter a valid amount and future or today’s date.');break}queued();nav('promiseSaved');break;
case'depart':if(!s.loaded.every(Boolean)){msg('Load every invoice first.');break}s.departed=true;nav('delivery');msg('Departure time recorded (demo).');break;
  case'failSave':if(s.failed){s.stopStatus[s.stopIndex]='Failed';queued();nav('failedSaved')}break;
  case'findBatch':{s.batch=s.batch.trim().toUpperCase();if(!['AMC7845','FRESH01','OLD01','EXP01'].includes(s.batch)){msg('No matching batch found. Check batch number.');break}s.returnType=s.batch==='OLD01'||s.batch==='AMC7845'?'Older':s.batch==='EXP01'?'Expiry':'Fresh';nav(s.batch==='AMC7845'?'manufacturer':'returnProduct');break}
  case'addReturn':if(!positive(s.quantity)||!Number.isInteger(Number(s.quantity))){msg('Enter a positive whole quantity.');break}s.returns.push({name:s.returnType==='Expiry'?'Paracetamol 500mg':'Amoxicillin 500mg',batch:s.batch,type:s.returnType,qty:Number(s.quantity)});queued();nav('returns');break;
case'handCashSubmit':if(!positive(s.handoverAmount)||Number(s.handoverAmount)>s.cash){msg('Enter cash amount up to the cash currently held.');break}s.handoverKind='cash';s.handoverStatus='Pending desk verification';queued();nav('handPending');break;
  case'handChequeSubmit':if(!s.cheques.some(Boolean)){msg('Select at least one cheque.');break}s.handoverKind='cheque';s.handSum=s.chequeList.reduce((n,c,i)=>n+(s.cheques[i]?c[2]:0),0);s.handCount=s.cheques.filter(Boolean).length;s.handoverStatus='Pending desk verification';queued();nav('handPending');break;
  case'handMatch':case'handShort':if(s.handoverStatus!=='Pending desk verification'){msg('No new request pending.');break}s.handoverStatus='Confirmed';if(s.handoverKind==='cash'){s.shortage=a==='handShort'?Math.min(300,Number(s.handoverAmount)):0;s.counted=Number(s.handoverAmount)-s.shortage;s.cash=Math.max(0,s.cash-Number(s.handoverAmount))}else{s.shortage=0;s.chequeList=s.chequeList.filter((c,i)=>!s.cheques[i]);s.cheques=s.chequeList.map(()=>true)}nav(a==='handShort'?'handShortage':'handConfirmed');break;
case'expenseCapture':s.expensePhoto=true;nav('expense');break;
  case'expenseSubmit':if(!positive(s.expenseAmount)){msg('Enter a valid expense amount.');break}s.expenses.push({type:s.expenseType,amount:Number(s.expenseAmount),status:s.offline?'Saved locally':'Pending approval'});queued();nav('expenseDone');break;
  case'newExpense':s.expenseType='Fuel';s.expenseAmount='';s.expensePhoto=false;nav('expense');break;
case'endCheck':if(s.cash>0){if(!s.allowCarry){nav('endBlocked');break}if(!s.carrySelected){msg('Select approved carry cash overnight, or hand over cash.');break}nav('endCarry');break}action('closeDay');break;
  case'closeDay':if(s.cash>0&&(!s.allowCarry||!s.carrySelected)){nav('endBlocked');break}s.closed=true;s.carry=s.cash;queued();nav('endDone');break;
  case'lowRange':msg('Warning: only 49 receipt numbers left. Ask owner for a new range.');break;
  case'call':msg('Demo call action. No call placed.');break;
  case'map':msg('Demo navigation action. No real address opened.');break;
  case'noop':break;}}
