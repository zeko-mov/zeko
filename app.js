const KEY='zezo_sweets_v1';
const today=()=>new Date().toISOString().slice(0,10);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const money=n=>(Number(n)||0).toLocaleString('en-US',{maximumFractionDigits:2})+' ج.م';
const num=n=>Number(n)||0;
let db=load();
function blank(){return {customers:[],distributions:[],stock:[],payments:[],expenses:[],settings:{businessName:'ZEZO SWEETS'}}}
function load(){try{return {...blank(),...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return blank()}}
function save(){localStorage.setItem(KEY,JSON.stringify(db));renderAll()}
function toast(s){let t=document.getElementById('toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2500)}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function sum(a,fn){return a.reduce((s,x)=>s+fn(x),0)}
function customer(id){return db.customers.find(c=>c.id===id)}
function distGross(d){return num(d.qty)*num(d.price)}
function returnedQty(d){return num(d.returnQty)}
function distNet(d){return Math.max(0,num(d.qty)-returnedQty(d))*num(d.price)}
function customerSales(id){return sum(db.distributions.filter(d=>d.customerId===id),distNet)}
function customerPaid(id){return sum(db.payments.filter(p=>p.customerId===id),p=>num(p.amount))}
function customerDebt(id){return customerSales(id)-customerPaid(id)}
function stockIn(){return sum(db.stock,x=>num(x.qty))}
function stockOut(){return sum(db.distributions,d=>num(d.qty)-returnedQty(d))}
function stockAvailable(){return stockIn()-stockOut()}
function dailyDistributions(date){return db.distributions.filter(d=>d.date===date)}
function dailyPayments(date){return db.payments.filter(p=>p.date===date)}
function dailyExpenses(date){return db.expenses.filter(e=>e.date===date)}
function nav(page){document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id===page));document.querySelectorAll('.nav').forEach(x=>x.classList.toggle('active',x.dataset.page===page));window.scrollTo(0,0)}
document.querySelectorAll('.nav').forEach(b=>b.addEventListener('click',()=>nav(b.dataset.page)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>nav(b.dataset.go)));
document.getElementById('todayLabel').textContent=new Date().toLocaleDateString('ar-EG',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
['distDate','stockDate','payDate','expDate'].forEach(id=>document.getElementById(id).value=today());
document.getElementById('themeBtn').onclick=()=>{document.body.classList.toggle('dark');localStorage.setItem('zs_dark',document.body.classList.contains('dark'))};
if(localStorage.getItem('zs_dark')==='true')document.body.classList.add('dark');
document.getElementById('offlineBadge').textContent=navigator.onLine?'● جاهز':'● بدون إنترنت';
window.addEventListener('online',()=>document.getElementById('offlineBadge').textContent='● جاهز');
window.addEventListener('offline',()=>document.getElementById('offlineBadge').textContent='● بدون إنترنت');

const customerDialog=document.getElementById('customerDialog');
document.getElementById('addCustomerBtn').onclick=()=>openCustomer();
function openCustomer(c=null){
 document.getElementById('customerForm').reset();document.getElementById('editCustomerId').value=c?.id||'';
 document.getElementById('customerDialogTitle').textContent=c?'تعديل بيانات العميل':'عميل جديد';
 if(c){cName.value=c.name;cPhone.value=c.phone||'';cAddress.value=c.address||'';cSweetType.value=c.sweetType||'';cPrice.value=c.price??''}
 customerDialog.showModal();
}
document.getElementById('customerForm').addEventListener('submit',e=>{
 e.preventDefault();let id=editCustomerId.value;
 let obj={id:id||uid(),name:cName.value.trim(),phone:cPhone.value.trim(),address:cAddress.value.trim(),sweetType:cSweetType.value.trim(),price:cPrice.value===''?null:num(cPrice.value)};
 if(!obj.name)return toast('اكتب اسم العميل');
 if(id)db.customers=db.customers.map(c=>c.id===id?obj:c);else db.customers.push(obj);
 customerDialog.close();save();toast(id?'تم تعديل العميل':'تم إضافة العميل');
});
document.getElementById('customerSearch').addEventListener('input',renderCustomers);
function renderCustomers(){
 let q=customerSearch.value.trim().toLowerCase(),list=db.customers.filter(c=>(c.name+' '+c.phone+' '+c.address).toLowerCase().includes(q));
 customerCount.textContent=list.length+' عميل';
 customersTable.innerHTML=list.length?table(['الاسم','رقم الهاتف','العنوان','سعر الصاج','إجمالي الحساب','المتبقي','إجراءات'],list.map(c=>[esc(c.name),esc(c.phone||'—'),esc(c.address||'—'),c.price==null?'حسب التوزيع':money(c.price),money(customerSales(c.id)),money(customerDebt(c.id)),`<button class="actionbtn" data-edit="${c.id}">تعديل</button><button class="actionbtn del" data-del-c="${c.id}">حذف</button>`])):'<div class="empty">لا يوجد عملاء بعد. أضف أول عميل للبدء.</div>';
 customersTable.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>openCustomer(customer(b.dataset.edit)));
 customersTable.querySelectorAll('[data-del-c]').forEach(b=>b.onclick=()=>{let id=b.dataset.delC;if(db.distributions.some(d=>d.customerId===id)||db.payments.some(p=>p.customerId===id))return toast('لا يمكن حذف عميل لديه حركات مالية');if(confirm('حذف العميل؟')){db.customers=db.customers.filter(c=>c.id!==id);save()}});
}
function table(headers,rows){return `<table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`}
function fillCustomerSelects(){
 ['distCustomer','payCustomer'].forEach(id=>{let el=document.getElementById(id),v=el.value;el.innerHTML='<option value="">اختر العميل</option>'+db.customers.map(c=>`<option value="${c.id}">${esc(c.name)}${c.phone?' - '+esc(c.phone):''}</option>`).join('');el.value=v});
}
distCustomer.addEventListener('change',()=>{let c=customer(distCustomer.value);if(c){distPrice.value=c.price??'';if(c.sweetType)distType.value=c.sweetType;calcDist()}});
function calcDist(){distTotal.textContent=money(num(distQty.value)*num(distPrice.value))}
['distQty','distPrice'].forEach(id=>document.getElementById(id).addEventListener('input',calcDist));
distributionForm.addEventListener('submit',e=>{
 e.preventDefault();let qty=num(distQty.value),price=num(distPrice.value),cid=distCustomer.value;
 if(!cid||!distType.value.trim()||qty<=0||price<0)return toast('راجع بيانات التوزيع');
 if(qty>stockAvailable())return toast('الكمية أكبر من المخزون المتاح ('+stockAvailable()+' صاج)');
 db.distributions.unshift({id:uid(),date:distDate.value,customerId:cid,type:distType.value.trim(),qty,price,note:distNote.value.trim(),returnQty:0});
 distributionForm.reset();distDate.value=today();calcDist();save();toast('تم حفظ التوزيع وتحديث المخزون');
});
function renderDistributions(){
 distributionTable.innerHTML=db.distributions.length?table(['التاريخ','العميل','النوع','الكمية','المرتجع','الصافي','السعر','الإجمالي','إجراء'],db.distributions.map(d=>[d.date,esc(customer(d.customerId)?.name||'عميل محذوف'),esc(d.type),d.qty,returnedQty(d),d.qty-returnedQty(d),money(d.price),money(distNet(d)),`<button class="actionbtn return" data-return="${d.id}">مرتجع</button><button class="actionbtn del" data-del-d="${d.id}">حذف</button>`])):'<div class="empty">لا توجد عمليات توزيع مسجلة.</div>';
 distributionTable.querySelectorAll('[data-return]').forEach(b=>b.onclick=()=>{let d=db.distributions.find(x=>x.id===b.dataset.return),left=d.qty-returnedQty(d);if(left<=0)return toast('تم إرجاع كامل الكمية');let q=prompt('عدد الصاج المرتجع؟ المتاح للإرجاع: '+left,'1');if(q===null)return;q=num(q);if(q<=0||q>left)return toast('كمية المرتجع غير صحيحة');d.returnQty=returnedQty(d)+q;d.returnDate=today();save();toast('تم تسجيل المرتجع وإرجاعه للمخزون')});
 distributionTable.querySelectorAll('[data-del-d]').forEach(b=>b.onclick=()=>{if(confirm('حذف عملية التوزيع؟ سيتم تعديل المخزون والحسابات.')){db.distributions=db.distributions.filter(d=>d.id!==b.dataset.delD);save()}});
}
stockForm.addEventListener('submit',e=>{e.preventDefault();let q=num(stockQty.value);if(q<=0)return toast('أدخل كمية صحيحة');db.stock.unshift({id:uid(),date:stockDate.value,qty:q,note:stockNote.value.trim()});stockForm.reset();stockDate.value=today();save();toast('تمت إضافة الصاج للمخزون')});
function renderStock(){sIn.textContent=stockIn();sOut.textContent=stockOut();sAvailable.textContent=stockAvailable();stockTable.innerHTML=db.stock.length?table(['التاريخ','الكمية الداخلة','ملاحظة','إجراء'],db.stock.map(s=>[s.date,s.qty,esc(s.note||'—'),`<button class="actionbtn del" data-del-s="${s.id}">حذف</button>`])):'<div class="empty">لم يتم تسجيل دخول مخزون.</div>';stockTable.querySelectorAll('[data-del-s]').forEach(b=>b.onclick=()=>{let s=db.stock.find(x=>x.id===b.dataset.delS);if(stockAvailable()-s.qty<0)return toast('لا يمكن حذف هذه الحركة؛ المخزون سيصبح بالسالب');if(confirm('حذف حركة المخزون؟')){db.stock=db.stock.filter(x=>x.id!==s.id);save()}})}
paymentForm.addEventListener('submit',e=>{e.preventDefault();let id=payCustomer.value,amount=num(payAmount.value);if(!id||amount<=0)return toast('راجع بيانات التحصيل');db.payments.unshift({id:uid(),date:payDate.value,customerId:id,amount,method:payMethod.value,note:payNote.value.trim()});paymentForm.reset();payDate.value=today();save();toast('تم تسجيل التحصيل')});
function renderPayments(){
 let sales=sum(db.distributions,distNet),paid=sum(db.payments,p=>num(p.amount)),debt=sum(db.customers,c=>Math.max(0,customerDebt(c.id)));
 pSales.textContent=money(sales);pPaid.textContent=money(paid);pDebt.textContent=money(debt);
 let active=db.customers.filter(c=>customerSales(c.id)>0||customerPaid(c.id)>0);
 balancesTable.innerHTML=active.length?table(['العميل','إجمالي المبيعات','المدفوع','المتبقي'],active.map(c=>[esc(c.name),money(customerSales(c.id)),money(customerPaid(c.id)),`<strong>${money(customerDebt(c.id))}</strong>`])):'<div class="empty">لا توجد حسابات بعد.</div>';
 paymentsTable.innerHTML=db.payments.length?table(['التاريخ','العميل','المبلغ','الطريقة','ملاحظة'],db.payments.map(p=>[p.date,esc(customer(p.customerId)?.name||'عميل'),money(p.amount),esc(p.method),esc(p.note||'—')])):'<div class="empty">لا توجد تحصيلات مسجلة.</div>';
}
expenseForm.addEventListener('submit',e=>{e.preventDefault();let amount=num(expAmount.value);if(amount<=0)return toast('أدخل مبلغًا صحيحًا');db.expenses.unshift({id:uid(),date:expDate.value,type:expType.value,amount,note:expNote.value.trim()});expenseForm.reset();expDate.value=today();save();toast('تم حفظ المصروف')});
function renderExpenses(){expensesTable.innerHTML=db.expenses.length?table(['التاريخ','النوع','المبلغ','ملاحظة','إجراء'],db.expenses.map(x=>[x.date,esc(x.type),money(x.amount),esc(x.note||'—'),`<button class="actionbtn del" data-del-e="${x.id}">حذف</button>`])):'<div class="empty">لا توجد مصروفات.</div>';expensesTable.querySelectorAll('[data-del-e]').forEach(b=>b.onclick=()=>{if(confirm('حذف المصروف؟')){db.expenses=db.expenses.filter(x=>x.id!==b.dataset.delE);save()}})}
function renderDashboard(){
 let t=today(),ds=dailyDistributions(t),ps=dailyPayments(t),es=dailyExpenses(t),out=sum(ds,d=>num(d.qty)),ret=sum(ds,returnedQty),sales=sum(ds,distNet),paid=sum(ps,p=>num(p.amount)),expenses=sum(es,e=>num(e.amount));
 dSales.textContent=money(sales);dPaid.textContent=money(paid);dDebt.textContent=money(sum(db.customers,c=>Math.max(0,customerDebt(c.id))));dCash.textContent=money(paid-expenses);dOut.textContent=out;dReturns.textContent=ret;dStock.textContent=stockAvailable();dCustomers.textContent=db.customers.length;dAllDebt.textContent=money(sum(db.customers,c=>Math.max(0,customerDebt(c.id))));dExpenses.textContent=money(expenses);dCashBalance.textContent=money(sum(db.payments,p=>num(p.amount))-sum(db.expenses,e=>num(e.amount)));dNetTrays.textContent=out-ret;
 let last=db.distributions.slice(0,6);recentDistributions.innerHTML=last.length?table(['التاريخ','العميل','الصاج','القيمة'],last.map(d=>[d.date,esc(customer(d.customerId)?.name||'—'),d.qty-returnedQty(d),money(distNet(d))])):'<div class="empty">لا توجد عمليات بعد.</div>';
}
function runReport(){
 let from=reportFrom.value||'0000-01-01',to=reportTo.value||'9999-12-31',ds=db.distributions.filter(x=>x.date>=from&&x.date<=to),ps=db.payments.filter(x=>x.date>=from&&x.date<=to),es=db.expenses.filter(x=>x.date>=from&&x.date<=to);
 let sales=sum(ds,distNet),paid=sum(ps,p=>num(p.amount)),qty=sum(ds,d=>num(d.qty)-returnedQty(d)),returns=sum(ds,returnedQty),expenses=sum(es,e=>num(e.amount));
 reportResults.innerHTML=[['عدد العملاء',new Set(ds.map(x=>x.customerId)).size],['الصاج الصافي',qty],['المبيعات بعد المرتجعات',money(sales)],['التحصيلات في الفترة',money(paid)],['المرتجعات',returns+' صاج'],['المصروفات',money(expenses)],['صافي حركة النقدية',money(paid-expenses)],['ديون العملاء الحالية',money(sum(db.customers,c=>Math.max(0,customerDebt(c.id))))]].map(x=>`<div class="report-box"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('');
 let ids=[...new Set(ds.map(x=>x.customerId))];reportCustomers.innerHTML=ids.length?table(['العميل','الصاج الصافي','المبيعات خلال الفترة'],ids.map(id=>{let a=ds.filter(d=>d.customerId===id);return [esc(customer(id)?.name||'—'),sum(a,d=>d.qty-returnedQty(d)),money(sum(a,distNet))]})):'<div class="empty">لا توجد مبيعات في الفترة المحددة.</div>';
}
runReport.onclick=runReport;reportFrom.value=today().slice(0,8)+'01';reportTo.value=today();
function renderAll(){fillCustomerSelects();renderCustomers();renderDistributions();renderStock();renderPayments();renderExpenses();renderDashboard();runReport();businessName.value=db.settings.businessName||'ZEZO SWEETS'}
exportBtn.onclick=()=>{let blob=new Blob([JSON.stringify({...db,exportedAt:new Date().toISOString(),app:'ZEZO SWEETS'},null,2)],{type:'application/json'});let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='zezo-sweets-backup-'+today()+'.json';a.click();URL.revokeObjectURL(a.href);toast('تم تجهيز النسخة الاحتياطية')};
importBtn.onclick=()=>{let f=importFile.files[0];if(!f)return toast('اختر ملف النسخة الاحتياطية');let r=new FileReader();r.onload=()=>{try{let x=JSON.parse(r.result);if(!x||!Array.isArray(x.customers)||!Array.isArray(x.distributions))throw Error();if(!confirm('سيتم استبدال البيانات الحالية. هل تريد المتابعة؟'))return;db={...blank(),...x};delete db.exportedAt;save();toast('تمت استعادة البيانات بنجاح')}catch{toast('ملف النسخة الاحتياطية غير صالح')}};r.readAsText(f)};
saveSettings.onclick=()=>{db.settings.businessName=businessName.value.trim()||'ZEZO SWEETS';save();toast('تم حفظ الإعدادات')};
renderAll();
if('serviceWorker' in navigator && location.protocol.startsWith('http')){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
