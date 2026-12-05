// Development extension. Embedded in the standalone HTML before the initial workspace restore.
const extSchemas = {};
const extText = (label, max=1000) => ({label, type:'text',max});
const extNum = (label,max=1e9) => ({label,type:'number',max});
const extOptions = (label, options) => ({label,type:'select',options});
const extDate = label => ({label,type:'date'});
function extDefine(name, keyCheck, fields){extSchemas[name]={keyCheck,fields}}
function extValues(name,id){return W.extension[name]?.[id]||{}}
function validateExtension(extension){
 if(!plain(extension))throw Error('Invalid extension workspace');
 for(const [name,records] of Object.entries(extension)){
  const schema=extSchemas[name];
  if(!schema||!plain(records)||Object.keys(records).length>3000)throw Error('Unknown or oversized workspace collection');
  for(const [id,entry] of Object.entries(records)){
   if(!schema.keyCheck(id)||!plain(entry))throw Error('Invalid local record reference');
   for(const [k,v] of Object.entries(entry)){
    const f=schema.fields[k];
    if(!f||typeof v!=='string'||v.length>(f.max&&f.type==='text'?f.max:30000))throw Error('Invalid local field');
    if(v==='')continue;
    if(f.type==='number'&&(!Number.isFinite(+v)||+v<0||+v>f.max))throw Error('Numeric value outside range');
    if(f.type==='date'&&!isDate(v))throw Error('Invalid calendar date');
    if(f.type==='select'&&!f.options.includes(v))throw Error('Unknown option');
    if(f.type==='url'&&!/^https:\/\//i.test(v))throw Error('A public HTTPS link is required');
   }
  }
 }
}
function extSave(name,id,values){
 const next={...W.extension,[name]:{...W.extension[name],[id]:values}};
 validateExtension(next);W.extension=next;finish();
}
function extForm(name,id,heading,context=''){
 const record=extValues(name,id);detail='';
 const controls=Object.entries(extSchemas[name].fields).map(([key,s])=>{
  const v=record[key]??'';
  if(s.type==='select')return sel(key,s.label,[['','Unspecified'],...s.options],v);
  if(s.type==='text'&&s.max>1000)return area(key,s.label,v);
  return inp(key,s.label,v,s.type,s.type==='number'?'min="0" max="'+s.max+'" step="any"':s.type==='text'?'maxlength="'+s.max+'"':'');
 });
 modal(heading,context+form('extRecord',grid(controls),'Save changes',name+'|'+id),'Local workspace');
}
S.extRecord=(data,key)=>{const [name,id]=key.split('|');extSave(name,id,data)};
function extAfter(view,content){const original=views[view];views[view]=()=>original()+content()}
function extModule(id,title,iconName,section,view){const item=[id,title,iconName];groups[section][1].push(item);nav.push(item);views[id]=view}
const hasRecord=(k,id)=>!!get(k,id), singleton=id=>id==='settings';
extDefine('courses',id=>hasRecord('learning_resources',id),{state:extOptions('Course status',['Planned','Learning','Completed','Paused']),week:extDate('Week starting'),minutes:extNum('Your planned minutes',10080),evidence:extText('What you built or tested',4000)});
extDefine('schedule',singleton,{hours:extNum('Available study hours per week',168)});
extDefine('practice',id=>hasRecord('language_requirements',id),Object.fromEntries(['Reading','Writing','Listening','Speaking'].map(x=>[x.toLowerCase(),extOptions(x+' · independent practice',['Needs support','Guided practice','Independent','Work-ready'])])));
A.schedule=()=>extForm('schedule','settings','Weekly capacity',small('Enter the hours available outside work. Each scheduled course uses your own time estimate or its published duration.'));
A.course=id=>{const c=get('learning_resources',id);extForm('courses',id,c.title,fields([['Publisher',c.provider],['Published duration',c.minutes?c.minutes+' minutes':null],['Access',c.price_note],['Credential',c.credential],['Syllabus',c.syllabus]])+link(c.url,'Official resource')+source(c))};
A.practice=id=>extForm('practice',id,get('language_requirements',id).title+' · practice review',small('These ratings are personal observations. They do not establish an examination result.'));
function academy(){
 const plan=W.extension.courses||{},capacity=extValues('schedule','settings').hours;
 const weeks=new Map();
 for(const [id,c] of Object.entries(plan)){if(!c.week||c.state==='Completed'||c.state==='Paused')continue;const entry=weeks.get(c.week)||{minutes:0,unknown:0,titles:[]};const course=get('learning_resources',id);const mins=c.minutes!==''&&c.minutes!=null?Number(c.minutes):course.minutes;if(mins==null)entry.unknown++;else entry.minutes+=mins;entry.titles.push(course.title);weeks.set(c.week,entry)}
 const courses=D.learning_resources.filter(x=>search(x.title+' '+(x.provider||''),F.courseQuery)&&(!F.courseStatus||plan[x.id]?.state===F.courseStatus));
 return head('Learning planner','Choose a course, reserve time and keep evidence of what you can do.',false)+box('Weekly workload',small(capacity?capacity+' hours available per week.':'Weekly capacity has not been entered.')+buttons(btn('schedule','','Set weekly hours'),btn('print','','Print plan'))+table(['Week starting','Scheduled courses','Planned hours','Capacity check'],[...weeks].sort().map(([week,w])=>[df(week),e(w.titles.join(' · ')),num(w.minutes/60,2)+(w.unknown?' + unknown':''),w.unknown?'Incomplete estimate':capacity==null||capacity===''?'Set capacity':w.minutes>60*capacity?'Over capacity':'Within capacity'])))+sec('Course catalogue')+'<div class="toolbar">'+find('courseQuery','Search courses')+filter('courseStatus','Progress',[['','All courses'],'Planned','Learning','Completed','Paused'])+'</div>'+table(['Course','Provider','Duration','Your progress'],courses.map(c=>[btn('course',c.id,e(c.title),'link'),e(c.provider||'See source'),c.minutes?c.minutes+' min':'Unspecified',e(plan[c.id]?.state||'Unplanned')]));
}
extModule('academy','Learning planner','layers',2,academy);
extAfter('skills',()=>buttons(go('academy','Plan courses and weekly workload')));
extAfter('languages',()=>sec('Practice by skill')+rows(D.language_requirements.filter(l=>!W.country||l.countries.includes(W.country)).map(l=>btn('practice',l.id,e(l.title),'link')+' '+e(Object.values(extValues('practice',l.id)).filter(Boolean).join(' · ')||'Unassessed')))+sec('Exam registration and score interpretation')+rows(D.language_resources.map(x=>rec('language_resources',x.id,x.title))));
const pathOptions=['Apply immediately','Work one additional year','Work two additional years','Fully funded study','Partially funded study','Self-funded low-cost programme','Education loan'];
extDefine('applicant',singleton,{scale:extNum('Maximum on your grading scale',100),intake:extText('Intended intake'),research:extText('Research experience',5000),portfolio:extText('Portfolio evidence',5000),language:extText('Preferred teaching languages'),coursework:extText('Relevant coursework and credit system',5000)});
extDefine('pathways',id=>/^[0-6]$/.test(id),{delay:extNum('Months before applying',120),prep:extNum('Preparation hours each month',744),cost:extNum('Programme expenditure in INR'),funds:extNum('Own funds available now in INR'),saving:extNum('Monthly savings while waiting in INR'),award:extNum('Award to model in INR'),credit:extNum('Proposed loan principal in INR'),foregone:extNum('Monthly net earnings foregone during study in INR'),duration:extNum('Study duration in months',120),experience:extNum('Months of qualifying work during delay',120),notes:extText('Conditions, award evidence and risks',4000)});
A.extraApplicant=()=>extForm('applicant','settings','Applicant evidence',small('These entries stay in your browser. Programme admission and award decisions belong to the respective institutions.'));
A.pathEdit=id=>extForm('pathways',id,pathOptions[+id],small('Enter 0 for a confirmed zero. Empty amounts leave the result unknown. Awards and loans are hypothetical until confirmed.'));
const filled=(o,keys)=>keys.every(k=>o[k]!=null&&o[k]!==''),nval=(o,k)=>Number(o[k]);
function pathwayTable(){return table(['Pathway','Apply after','Scenario gap · INR','Opportunity cost · INR','Work evidence','Preparation'],pathOptions.map((name,i)=>{
 const a=extValues('pathways',String(i)),delay=a.delay!==undefined&&a.delay!==''?+a.delay:[0,12,24,0,0,0,0][i];
 const gap=filled(a,['cost','funds','saving','award','credit'])?Math.max(0,+a.cost-a.funds-delay*a.saving-a.award-a.credit):null;
 return [btn('pathEdit',String(i),e(name),'link'),num(delay)+' months'+(a.delay==null||a.delay===''?' · starting assumption':''),money(gap,'INR'),money(filled(a,['duration','foregone'])?a.duration*a.foregone:null,'INR'),filled(a,['experience'])&&W.profile.work_months?num(+W.profile.work_months+Number(a.experience))+' months if qualifying':'Unassessed',filled(a,['prep'])?num(delay*a.prep)+' hours':'Unknown'];
}))}
function academicReview(p){
 const a=get('admission_requirements','entry-'+p.id),evidence=extValues('applicant','settings');
 const formal=[['Mathematics credits',a.math_credits,W.profile.math_credits],['Programming credits',a.programming_credits,W.profile.programming_credits],['Minimum grade',a.cgpa,W.profile.cgpa],['English route',a.ielts?'IELTS '+a.ielts:a.english_alternatives,W.profile.ielts],['Coursework',a.academic,evidence.coursework]];
 return table(['Criterion','Published requirement','Your evidence'],formal.map(([t,req,entry])=>[e(t),e(req??'Insufficient evidence'),e(entry||'Unentered')]))+small('A reach or target classification needs comparable cohort and entry evidence. The catalogue currently cannot support a personal admission probability.')+source(a);
}
A.matchReview=id=>{const p=get('programmes',id);detail='';modal(p.title,matchP(p)+academicReview(p)+buttons(btn('editprofile','','Edit academic inputs'),btn('extraApplicant','','Edit additional evidence')),'Applicant assessment')};
function decisionView(){let rs=D.programmes.filter(p=>inScope(p)&&(!F.matchSaved||W.saved.includes(p.id))&&search(inst(p)+' '+p.title,F.matchQ));
return head('Decision studio','Compare the timing and cost of seven pathways alongside your evidence for individual programmes.')+box('Pathway comparison',small('All amounts use INR. A loan closes a funding gap by adding debt. The opportunity-cost column measures income given up during study. No wage growth or future award is assumed.')+pathwayTable())+sec('Programme fit',buttons(btn('extraApplicant','','Edit applicant evidence'),go('funding','Scholarship eligibility')))+'<div class="toolbar">'+find('matchQ','Find programme or institution')+filter('matchSaved','Shortlist',[['','All programmes'],['1','Saved only']])+'</div>'+table(['Programme','Destination','Evidence available'],rs.map(p=>[btn('matchReview',p.id,e(inst(p)+' · '+p.title),'link'),e(ct(p.country)),e(p.verification_scope||p.status)]))}
extModule('decisions','Decision studio','route',1,decisionView);
extAfter('workspace',()=>buttons(btn('extraApplicant','','Additional applicant evidence'),go('decisions','Compare pathways')));
const baseProgramme=pProfile;pProfile=function(p){return baseProgramme(p)+buttons(btn('matchReview',p.id,'Review applicant evidence'))+fields([['Intake',p.intake],['Application opens',p.opening_date],['Priority date',p.priority_deadline],['Evidence scope',p.verification_scope]])};
const keyLike=id=>typeof id==='string'&&id.length>0&&id.length<=180&&!['__proto__','constructor','prototype'].includes(id);
extDefine('applicationPacks',keyLike,{fee:extNum('Application fee'),currency:extOptions('Currency',['INR',...new Set(D.countries.map(c=>c.currency))]),sop:extText('Statement of purpose draft',25000),cv:extText('CV revisions and evidence',8000),letters:extText('References, submission method and deadlines',6000),interview:extText('Interview questions and practice notes',8000),transcripts:extText('Transcript, passport and visa checklist notes',6000),offerTuition:extNum('Total offer tuition in the selected currency'),guaranteed:extNum('Confirmed total tuition waiver'),condition:extText('Offer conditions and funding terms',5000),acceptBy:extDate('Offer reply deadline')});
A.appPack=id=>{if(W.apps[id])extForm('applicationPacks',id,W.apps[id].title,small('Save preparation notes locally. Keep identity documents and scans outside this workspace. All offer amounts cover the full programme.'))};
extAfter('applications',()=>sec('Preparation and offer comparison')+table(['Application','Stage','Application fee','Tuition after confirmed waiver','Reply by'],Object.entries(W.apps).filter(([,a])=>inScope(a)).map(([id,a])=>{const t=extValues('applicationPacks',id);return [btn('appPack',id,e(a.title),'link'),e(a.stage),t.currency&&filled(t,['fee'])?money(+t.fee,t.currency):'Unknown',t.currency&&filled(t,['offerTuition','guaranteed'])?money(Math.max(0,t.offerTuition-t.guaranteed),t.currency):'Unknown',df(t.acceptBy)]}))+small('Compare amounts only after checking the currency, study duration and conditions on both offers.'));
const baselineDates=allDates;allDates=function(){const offerDates=Object.entries(W.extension.applicationPacks||{}).filter(([id,t])=>W.apps[id]&&t.acceptBy).map(([id,t])=>({id:'offer-'+id,linked_record:id,title:'Reply to '+W.apps[id].title,date:t.acceptBy,category:'Application',priority:'Personal',status:'Personal date'}));return baselineDates().concat(offerDates).sort((a,b)=>a.date.localeCompare(b.date))};
function calendarFile(records,now=new Date()){
 const escapeText=v=>String(v??'').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
 const compact=d=>d.replaceAll('-','');const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//NEXUS 27//Education planner//EN','CALSCALE:GREGORIAN'];
 for(const r of records){const d=new Date(r.date+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+1);
 lines.push('BEGIN:VEVENT','UID:'+encodeURIComponent(r.id)+'@nexus27.local','DTSTAMP:'+now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),'DTSTART;VALUE=DATE:'+compact(r.date),'DTEND;VALUE=DATE:'+compact(d.toISOString().slice(0,10)),'SUMMARY:'+escapeText(r.title),'DESCRIPTION:'+escapeText([r.status,r.notes].filter(Boolean).join(' · ')),'END:VEVENT')}
 lines.push('END:VCALENDAR');return lines.map(line=>{let out='',length=0;for(const char of line){const bytes=new TextEncoder().encode(char).length;if(bytes+length>75){out+='\r\n ';length=1}out+=char;length+=bytes}return out}).join('\r\n')+'\r\n';
}
A.ics=id=>download('NEXUS_27_deadlines.ics',calendarFile(id?allDates().filter(x=>x.id===id):allDates()),'text/calendar;charset=utf-8');
extAfter('calendar',()=>buttons(btn('ics','','Export calendar (.ics)'))+small('Import the file into your calendar app for reminders when NEXUS is closed. Your calendar app controls notification delivery.'));
const showEvent=A.event;A.event=id=>{showEvent(id);if(allDates().some(x=>x.id===id))document.querySelector('#mb').insertAdjacentHTML('beforeend',buttons(btn('ics',id,'Download this event')))};
const ccValid=id=>hasRecord('countries',id);
extDefine('loan',ccValid,{principal:extNum('Principal disbursed at study start'),rate:extNum('Annual interest rate (%)',50),grace:extNum('Months before repayment including study',180),term:extNum('Number of monthly instalments',600),treatment:extOptions('Interest before repayment',['Paid monthly','Simple interest capitalised','Compounded monthly']),inflation:extNum('Annual living-cost increase (%)',50),net:extNum('Monthly take-home pay after graduation'),living:extNum('Post-study monthly expenses'),alternative:extNum('Alternative monthly disposable earnings'),idle:extNum('Unemployed months after graduation',120)});
function repayment(x){
 if(!filled(x,['principal','rate','grace','term','treatment'])||+x.term<1||!Number.isInteger(+x.term)||!Number.isInteger(+x.grace))return null;
 const p=+x.principal,r=+x.rate/1200,n=+x.term,g=+x.grace;
 const opening=x.treatment==='Paid monthly'?p:x.treatment==='Simple interest capitalised'?p*(1+r*g):p*Math.exp(g*Math.log1p(r));
 const payment=r===0?opening/n:opening*r/-Math.expm1(-n*Math.log1p(r));
 const paidEarly=x.treatment==='Paid monthly'?p*r*g:0;
 return {opening,payment,paidEarly,interest:n*payment+paidEarly-p};
}
function loanReview(b){
 const x=extValues('loan',b.country),v=calc(b),m=t=>money(t,b.currency),debt=repayment(x);
 const haveLiving=b.mode==='aggregate'?b.envelope!=null:living.every(k=>b[k]!=null);
 const inflation=haveLiving&&filled(x,['inflation'])?Array.from({length:b.months},(_,i)=>v.mo*Math.pow(1+Number(x.inflation)/100,Math.floor(i/12))).reduce((a,b)=>a+b,0):null;
 const disposable=debt&&filled(x,['net','living'])?x.net-x.living-debt.payment:null;
 const idle=debt&&filled(x,['idle','living'])?x.idle*(+x.living+debt.payment):null;
 return box('Loan and graduate cash flow',small('One disbursement at the start, a constant rate and monthly payments in '+b.currency+'. Actual lenders may disburse tuition in stages. Enter a zero principal for a debt-free scenario.')+buttons(btn('loanEdit',b.country,'Edit loan and career assumptions'))+fields([['Balance entering repayment',m(debt?.opening)],['Monthly repayment',m(debt?.payment)],['Interest paid before repayment',m(debt?.paidEarly)],['Total financing interest',m(debt?.interest)],['Living cost over study with annual increases',m(inflation)],['Monthly cash after expenses and repayment',m(disposable)],['Monthly difference vs alternative',m(disposable!=null&&filled(x,['alternative'])?disposable-x.alternative:null)],['Cash required through unemployment if repayment has begun',m(idle)]]));
}
A.loanEdit=id=>extForm('loan',id,ct(id)+' · loan and career assumptions',small('Use '+get('countries',id).currency+' for all amounts. Interest and cash flows are estimates. Enter net pay after tax. An instalment requires a positive integer repayment term.'));
extAfter('finance',()=>loanReview(budget()));
extDefine('rooms',id=>/^[A-Z]{2}:[\w-]{1,80}$/.test(id)&&ccValid(id.slice(0,2)),{name:extText('Room or residence'),type:extOptions('Accommodation type',housingTypes),rent:extNum('Monthly rent'),utilities:extNum('Monthly utilities paid separately'),deposit:extNum('Refundable deposit'),setup:extNum('Nonrefundable move-in fee'),url:{type:'url',label:'Provider HTTPS URL'},terms:extText('Contract, prearrival and availability notes',5000)});
A.room=id=>{const key=id.includes(':')?id:id+':'+uid();extForm('rooms',key,'Accommodation shortlist',small('Enter amounts in '+get('countries',key.slice(0,2)).currency+'. Enter 0 for utilities included in rent.'))};
A.removeRoom=id=>{if(!confirm('Remove this room from your shortlist?'))return;delete W.extension.rooms[id];finish('Room removed.')};
A.useRoom=id=>{const x=extValues('rooms',id),cc=id.slice(0,2);
 if(!filled(x,['rent','utilities','deposit','setup','type'])){toast('Complete rent, utilities, deposit, setup and accommodation type first.');return}
 if(!confirm('Transfer this room to the itemised budget? Your other monthly cost entries and temporary nights are kept.'))return;
 const b={...(W.drafts[cc]||newBudget(cc)),mode:'itemised',rent:+x.rent,utilities:+x.utilities,deposit:+x.deposit,setup:+x.setup,housingType:x.type};W.drafts[cc]=b;openBudget(cc);
};
extAfter('housing',()=>{const cc=W.country||'IT',cur=get('countries',cc).currency;return sec('Local housing evidence')+rows(D.housing_evidence.filter(x=>x.country===cc).map(x=>rec('housing_evidence',x.id,x.title)+' '+e(x.terms)))+sec('Accommodation shortlist',btn('room',cc,'Add a room'))+table(['Room','Monthly total','Refundable deposit','Actions'],Object.entries(W.extension.rooms||{}).filter(([id])=>id.startsWith(cc+':')).map(([id,t])=>[btn('room',id,e(t.name||'Unnamed room'),'link'),money(filled(t,['rent','utilities'])?+t.rent+Number(t.utilities):null,cur),money(filled(t,['deposit'])?+t.deposit:null,cur),buttons(btn('useRoom',id,'Use in budget'),btn('removeRoom',id,'Remove'))]))});
extAfter('careers',()=>sec('Occupational pay evidence')+table(['Location','Occupation','Basis','Evidence'],D.salary_benchmarks.filter(inScope).map(x=>[e(ct(x.country)),e(x.title),e(x.unit),rec('salary_benchmarks',x.id,'Inspect amounts')]))+sec('Representative job advertisements')+rows(D.job_market_evidence.map(x=>rec('job_market_evidence',x.id,x.title)))+small('A historical advertisement documents one employer’s requirements at the time. Salary observations describe their own units, dates and experience populations.'));
extAfter('jobs',()=>{const x=D.employment_evidence.find(x=>x.country===(W.country||'JP'));return box('Latest permission review',e(x.summary)+source(x))});
extAfter('community',()=>box('Things Nobody Tells You Before Studying Abroad',rows([['Housing','A rent quote can leave out utilities and move-in charges. Check the contract and refundable deposit.', 'housing'],['Employment','Permitted work hours do not establish the availability of work. Test the budget with zero employment income.','jobs'],['Funding','The date a stipend arrives can matter as much as the total award. Compare arrival cash with funds you can access.','finance']].map(([t,n,id])=>'<strong>'+t+'</strong> '+e(n)+' '+go(id,'See evidence')))));
const previousAnswer=localAnswer;localAnswer=function(q){
 const low=q.toLowerCase(),cs=D.countries.filter(c=>low.includes(c.title.toLowerCase()));
 if(/compare/.test(low)&&cs.length>=2)return table(['Measure',...cs.slice(0,2).map(c=>e(c.title))],countryFacts(cs[0]).map(([t],i)=>[e(t),...cs.slice(0,2).map(c=>e(show(countryFacts(c)[i][1])))]))+rows(cs.slice(0,2).map(c=>rec('countries',c.id,c.title)));
 if(/deadline|approaching/.test(low))return dateRows(allDates().filter(x=>x.date>=today()&&!x.done).slice(0,8))+go('calendar');
 if(/work experience|professional experience/.test(low))return rows(['epos','chev'].map(id=>{const x=get('scholarships',id);return rec('scholarships',id,x.title)+small(x.criteria)+source(x)}));
 if(/six months|next six|what should i learn/.test(low))return rows(D.learning_roadmap.map(x=>rec('learning_roadmap',x.id,x.title)+' '+e(x.plan)))+go('academy','Schedule weekly study');
 if(/match|academic background/.test(low))return small('Compare your transcript and English scores against the programme’s published requirements. An unrecorded threshold leaves eligibility unresolved.')+go('decisions');
 if(/funded programme|funded study/.test(low))return rows(D.programmes.filter(p=>p.associated_funding?.length).slice(0,12).map(p=>rec('programmes',p.id,inst(p)+' · '+p.title)+' '+p.associated_funding.map(id=>rec('scholarships',id,get('scholarships',id).title)).join(' ')));
 if(/financial risk/.test(low))return small('Inspect unknown tuition, unconfirmed awards, delayed disbursement and the no-work case in your active plan.')+loanReview(budget())+go('finance');
 if(cs.length===1&&/cost/.test(low))return fields(countryFacts(cs[0]))+rec('country_cost_breakdowns','cost-'+cs[0].id,'Inspect cost coverage');
 return previousAnswer(q);
};
prompts.push('Which funded programmes can I investigate?','Which scholarships require professional experience?','What should I learn over the next six months?','Which deadlines are approaching?','Compare Germany and Italy');
let updateReady=null,installPrompt=null;
function updateNotice(){let box=document.getElementById('versionNotice');if(!box){box=document.createElement('div');box.id='versionNotice';box.className='notice';box.setAttribute('role','status');document.querySelector('main').before(box)}box.innerHTML='A new offline edition is available. Save open forms before reloading. '+btn('applyUpdate','','Update and reload')}
A.applyUpdate=()=>{if(!updateReady)return;navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});updateReady.postMessage('APPLY_UPDATE')};
window.addEventListener('beforeinstallprompt',ev=>{ev.preventDefault();installPrompt=ev;if(page==='workspace')render()});
A.installApp=async()=>{if(installPrompt){await installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;render()}};
if(['https:','http:'].includes(location.protocol)&&'serviceWorker' in navigator){
 window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(reg=>{
 const detect=()=>{if(reg.waiting&&navigator.serviceWorker.controller){updateReady=reg.waiting;updateNotice()}};
 detect();reg.addEventListener('updatefound',()=>{const worker=reg.installing;if(worker)worker.addEventListener('statechange',detect)});
 }).catch(()=>{warn('Offline installation is unavailable here. The downloadable standalone HTML can be used offline.')}));
}
extAfter('workspace',()=>box('Offline access',small(location.protocol==='file:'?'You are using the standalone edition. Keep a workspace backup when moving this file.':'After one successful cache installation, the application can reopen offline at this address. Browser storage can be cleared by the browser or device.')+(installPrompt?btn('installApp','','Install NEXUS / 27'):small('On compatible browsers, use the browser menu to install or add to Home Screen.'))));
function safeCitation(url){try{const u=new URL(url);return u.protocol==='https:'&&!u.username&&!u.password&&Boolean(u.hostname)}catch{return false}}
extDefine('updates',id=>/^[A-Za-z][A-Za-z0-9._-]{0,95}$/.test(id),{dataset:extOptions('Dataset',Object.keys(D)),target:extText('Target ID',180),date:extDate('Review date'),url:{type:'url',label:'Source URL'},finding:extText('Finding',4000),status:extOptions('Classification',['Official guidance','Historical','Estimate','Community anecdote','Conflict','Review needed'])});
function checkUpdate(x){if(!x||!D[x.dataset]||!get(x.dataset,x.target)||!isDate(x.date)||!safeCitation(x.url)||!x.finding?.trim()||!extSchemas.updates.fields.status.options.includes(x.status))throw Error('Each update needs a known target, date, classification, finding and public HTTPS source.')}
function readUpdates(payload){
 if(!plain(payload)||payload.format!=='nexus-research-update'||payload.version!==1||!Array.isArray(payload.records)||payload.records.length<1||payload.records.length>500)throw Error('Expected a version 1 NEXUS research-update package containing 1–500 records.');
 const merged={...W.extension.updates},seen=new Set();
 for(const record of payload.records){
  if(!plain(record))throw Error('Invalid update record');
  const {id,...fields}=record;
  if(typeof id!=='string'||!extSchemas.updates.keyCheck(id)||seen.has(id)||['constructor','prototype','__proto__'].includes(id))throw Error('Invalid or duplicate update ID');
  seen.add(id);checkUpdate(fields);
  if(merged[id]&&Object.keys({...merged[id],...fields}).some(k=>merged[id][k]!==fields[k]))throw Error('Conflicting update ID '+id+'. Give a revised finding its own ID.');
  merged[id]=fields;
 }
 const result={...W.extension,updates:merged};validateExtension(result);return result;
}
A.updateTemplate=()=>{const x=get('research_revisions','de-proof-scope');download('NEXUS_27_research_update.json',JSON.stringify({format:'nexus-research-update',version:1,records:[{id:x.id,dataset:'student_visa_rules',target:'visa-DE',date:x.snapshot_date,url:get('sources',x.source_ids[0]).url,finding:x.finding,status:'Official guidance'}]},null,2))};
A.importEvidence=()=>{const selector=document.createElement('input');selector.type='file';selector.accept='.json,application/json';selector.onchange=async()=>{const f=selector.files[0];if(!f)return;try{if(f.size>2000000)throw Error('The update package exceeds 2 MB.');const pkg=JSON.parse(await f.text()),next=readUpdates(pkg);if(!confirm('Add '+pkg.records.length+' reviewed research record(s) to this local workspace?'))return;W.extension=next;finish('Research update applied.')}catch(err){modal('Research update declined',small(err.message),'Research maintenance')}};selector.click()};
function relatedRevisions(k,id){const target=k+'|'+id;const rs=D.research_revisions.filter(x=>x.linked_records.includes(target));const personal=Object.values(W.extension.updates||{}).filter(x=>x.dataset===k&&x.target===id);return rs.length||personal.length?sec('Dated amendments')+rows(rs.map(x=>rec('research_revisions',x.id,x.title)+' '+e(x.finding)).concat(personal.map(x=>badge(x.status)+' '+e(x.date)+' · '+e(x.finding)+' '+link(x.url,'Local citation')))):''}
const oldInspector=openRecord;openRecord=function(k,id,remember=true){oldInspector(k,id,remember);const body=$('#mb');if(get(k,id)&&body)body.insertAdjacentHTML('afterbegin',relatedRevisions(k,id))};
function maintenance(){
 const tab=F.auditTab||'Coverage';let body='';
 if(tab==='Coverage'){const countries=D.countries.filter(c=>!W.country||c.id===W.country);body=table(['Destination','Programmes','With tuition field','With deadline','With city housing estimate'],countries.map(c=>{const ps=D.programmes.filter(p=>p.country===c.id);return [rec('countries',c.id,c.title),ps.length,ps.filter(p=>p.tuition).length,ps.filter(p=>p.deadline).length,D.housing_evidence.filter(h=>h.country===c.id&&h.monthly_min!=null).length]}))+'<div class="toolbar">'+find('auditProg','Find a programme')+'</div>'+table(['Programme','Evidence date','Fields requiring verification'],D.programmes.filter(p=>inScope(p)&&search(inst(p)+' '+p.title,F.auditProg)).map(p=>[rec('programmes',p.id,inst(p)+' · '+p.title),e(p.snapshot_date),e(['tuition','deadline','language','months'].filter(k=>p[k]==null).join(', ')||'See programme dossier')]));}
 if(tab==='Sources'){body='<div class="toolbar">'+find('auditSource','Find a source')+'</div>'+table(['Source','Access date','Publication date','Linked records'],D.sources.filter(s=>search(s.title+' '+s.id,F.auditSource)).map(s=>[rec('sources',s.id,s.title),e(s.accessed||'Unknown'),e(s.publication_date||'Unknown'),(R.metadata.source_backlinks[s.id]||[]).length]))}
 if(tab==='Cycles'){body=table(['Cycle or date','Date','Position today'],D.application_deadlines.map(x=>[rec('application_deadlines',x.id,x.title),df(x.date),x.date<today()?'Past date':'Upcoming']))+sec('Historical award evidence')+rows(D.scholarships.filter(s=>/historical|closed/i.test([s.status,s.funding_type,s.criteria].join(' '))).map(s=>rec('scholarships',s.id,s.title)))}
 if(tab==='Changes'){body=rows(D.research_revisions.map(x=>rec('research_revisions',x.id,x.title)+' '+e(x.finding)))+sec('Local research updates')+small('Import dated annotations for existing records. Each package is checked in full before it is saved. A revision appears on its target record. Values used in the published financial models require a reviewed application release.')+buttons(btn('updateTemplate','','Download example JSON'),btn('importEvidence','','Import research JSON'))+rows(Object.entries(W.extension.updates||{}).map(([id,x])=>rec(x.dataset,x.target,x.target)+' '+badge(x.status)+' '+e(x.finding)+' '+link(x.url,'Source')))}
 return head('Research maintenance','Inspect dated evidence, missing fields and amendments before acting on a finding.')+tabs('auditTab',['Coverage','Sources','Cycles','Changes'],tab)+body;
}
extModule('maintenance','Research maintenance','book',3,maintenance);
