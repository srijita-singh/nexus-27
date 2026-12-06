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
 b=evidencedBudget(b);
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
extDefine('cashExtras',ccValid,{application:extNum('Additional application charges'),permit:extNum('Additional residence-permit charges'),books:extNum('Total additional study materials'),mobile:extNum('Additional monthly internet and mobile'),transfer:extNum('Amount to remit'),transferPercent:extNum('Conversion charge (%)',100),transferFlat:extNum('Flat remittance charges'),delay:extNum('Stipend delay in months',120),opp:extNum('Total foregone net earnings during study')});
A.moreCosts=id=>extForm('cashExtras',id,ct(id)+' · costs and timing',small('All fields use '+get('countries',id).currency+'. Include only expenses omitted from your current plan. Use 0 for costs already included in your living envelope. Model delayed payments as eventual arrears.'));
function extendedCash(b){
 if(b.evidencePolicy==='reviewed')return box('Whole-programme stress test',small('Personal financing, remittance and future-income assumptions are excluded from this reviewed-cost scenario. Select Include planning estimates to view the stress test.'));
 const x=extValues('cashExtras',b.country),l=extValues('loan',b.country),v=calc(b),debt=repayment(l),fmt=n=>money(n,b.currency);
 const inputs=['application','permit','books','mobile','transfer','transferPercent','transferFlat'];
 const extras=filled(x,inputs)?+x.application+Number(x.permit)+Number(x.books)+x.mobile*b.months+x.transfer*x.transferPercent/100+Number(x.transferFlat):null;
 const growth=filled(l,['inflation'])?Array.from({length:b.months},(_,i)=>v.mo*(Math.pow(1+l.inflation/100,Math.floor(i/12))-1)).reduce((a,b)=>a+b,0):null;
 const total=extras!=null&&growth!=null&&!v.missing.length?v.gross+extras+growth:null;
 const bridge=filled(x,['delay'])&&b.stipend!=null&&b.fundMonths!=null?Math.max(0,b.stipend*Math.min(b.fundMonths,+x.delay)-Number(b.awardNow||0)):null;
 const gain=filled(l,['net','living','alternative'])?l.net-l.living-l.alternative:null;
 const investment=total!=null&&debt&&filled(x,['opp'])&&filled(l,['idle','living','alternative'])?Math.max(0,total-v.waiver-v.stip)+debt.interest+Number(x.opp)+l.idle*(Number(l.living)+Number(l.alternative)):null;
 const breakeven=investment==null||gain==null?'Unknown':investment===0?'No investment to recover':gain<=0?'No break-even at the entered earnings difference':Math.ceil(investment/gain)+' earning months after the employment gap';
 return box('Whole-programme stress test',buttons(btn('moreCosts',b.country,'Edit costs and timing'))+fields([['Additional charges across the programme',fmt(extras)],['Gross expenditure with inflation and additional charges',fmt(total)],['Temporary bridge for delayed stipend',fmt(bridge)],['Economic investment including financing interest and opportunity cost',fmt(investment)],['Estimated break-even',breakeven]])+small('The bridge is a timing need and sits outside expenditure. Break-even uses study expenses after awards, total loan interest, foregone earnings and the assumed post-study employment gap. Principal is already represented by the study costs. This is an undiscounted scenario with constant earnings.'));
}
extAfter('finance',()=>extendedCash(budget()));
// Corrections are shown adjacent to the original evidence and in planning workflows.
const oldJobs=views.jobs;views.jobs=()=>{const record=D.employment_evidence.find(x=>x.country===(W.country||'JP'));return oldJobs().replace('</div><div class="g2">','</div>'+call('<strong>Current permission review</strong> · '+e(record.summary)+' '+rec('employment_evidence',record.id,'Open source'))+'<div class="g2">')};
const oldCountry=countryProfile;countryProfile=function(c){return oldCountry(c)+sec('Expanded destination evidence')+rows(['country_cost_breakdowns','city_profiles','housing_evidence','employment_evidence','graduate_routes','salary_benchmarks'].flatMap(k=>(D[k]||[]).filter(x=>x.country===c.id).map(x=>rec(k,x.id,x.title))))};
const oldSkills=skillProfile;skillProfile=function(s){return oldSkills(s)+fields([['Practice exercise',s.exercise||'Use the linked project to produce a reproducible submission.'],['Assessment',s.assessment||'Document one accepted test, one failure and how you diagnosed it.']])+buttons(go('academy','Find and schedule a course'))};
const oldFunding=fundMatch;fundMatch=function(s){const original=oldFunding(s);
 if(s.id!=='award-j-n-tata-endowment-loan-scholarship')return original;
 const nationality=(W.profile.nationality||'').trim().toLowerCase(),pct=W.profile.percentage;
 return original+table(['2026 published criterion','Entered evidence','Result'],[['Indian citizenship',e(nationality)||'Unknown',!nationality?'Insufficient evidence':['indian','india','in'].includes(nationality)?'Recorded as Indian':'Check citizenship against call'],['At least 60% undergraduate average',e(pct)||'Unknown',pct==null||pct===''?'Insufficient evidence':+pct>=60?'Meets recorded threshold':'Below recorded threshold']])+source(s);
};
const originalValidateExtension=validateExtension;validateExtension=function(ext){
 originalValidateExtension(ext);
 for(const x of Object.values(ext.updates||{}))checkUpdate(x);
 for(const x of Object.values(ext.rooms||{}))if(x.url&&!safeCitation(x.url))throw Error('Use an HTTPS provider URL without credentials.');
 for(const x of Object.values(ext.loan||{}))if((filled(x,['term'])&&(!Number.isInteger(+x.term)||+x.term<1))||(filled(x,['grace'])&&!Number.isInteger(+x.grace)))throw Error('Repayment term must be at least one whole month and grace must use whole months.');
 for(const x of Object.values(ext.pathways||{}))if(filled(x,['experience','delay'])&&+x.experience>+x.delay)throw Error('Qualifying work cannot exceed the months before applying.');
};
extDefine('cohorts',id=>hasRecord('programmes',id),{source:{type:'url',label:'Comparable published cohort or programme source (HTTPS)'},year:extNum('Cohort year',2100),scale:extNum('Published maximum grading scale',100),lower:extNum('Published lower quartile or range boundary',100),upper:extNum('Published upper quartile or range boundary',100),prereqs:extOptions('Have you verified all formal entry prerequisites?',['Confirmed against programme source','Unresolved','Requirement missing']),evidence:extText('How the grades, intake and programme are comparable',4000)});
function cohortAssessment(id){
 const a=extValues('cohorts',id),profile=extValues('applicant','settings');
 if(a.prereqs==='Requirement missing')return 'A formal prerequisite is missing';
 if(!filled(a,['source','year','scale','lower','upper','evidence'])||!safeCitation(a.source)||a.scale<=0||+a.lower>+a.upper||+a.upper>+a.scale||a.prereqs!=='Confirmed against programme source'||!filled(profile,['scale'])||+profile.scale!==+a.scale||!filled(W.profile,['cgpa'])||!Number.isFinite(+W.profile.cgpa)||+W.profile.cgpa<0||+W.profile.cgpa>+a.scale)return 'Insufficient evidence';
 const g=+W.profile.cgpa;return g<+a.lower?'Reach · below the comparable cited grade range':g<=+a.upper?'Target · within the comparable cited grade range':'Relatively accessible on the entered grade criterion';
}
A.cohort=id=>extForm('cohorts',id,'Comparable admissions evidence',small('Use the same grading scale, degree, cycle population and programme. Enter the source defining the band. These private comparisons do not measure acceptance probability.'));
const baseMatch=A.matchReview;A.matchReview=id=>{baseMatch(id);$('#mb').insertAdjacentHTML('afterbegin',box('Academic positioning',badge(cohortAssessment(id))+small('Only comparable published grade evidence and a completed prerequisite review can yield a grade-based category. Selection still depends on the rest of the application.')+btn('cohort',id,'Record cohort evidence')))};
extDefine('projectTasks',id=>/^[a-zA-Z0-9-]+:[a-zA-Z0-9-]+$/.test(id),{title:extText('Task'),date:extDate('Due date'),state:extOptions('Status',['To do','In progress','Done']),note:extText('Result or blocker',4000)});
A.projectTask=id=>{const key=id.includes(':')?id:id+':'+uid();extForm('projectTasks',key,'Project task')};
A.clearProjectTask=id=>{if(!confirm('Remove this task from the project?'))return;delete W.extension.projectTasks[id];finish('Task removed.')};
const previousProject=projectProfile;projectProfile=function(p){const tasks=Object.entries(W.extension.projectTasks||{}).filter(([id])=>id.slice(0,id.indexOf(':'))===p.id);return previousProject(p)+sec('Personal tasks',btn('projectTask',p.id,'Add task'))+table(['Task','Due','Status',''],tasks.map(([id,t])=>[btn('projectTask',id,e(t.title||'Untitled task'),'link'),df(t.date),e(t.state||'Unspecified'),btn('clearProjectTask',id,'Remove')]))};
const originalSBudget=A.sbudget;A.sbudget=id=>{const award=get('scholarships',id);if(award.country)return originalSBudget(id);detail='';modal(award.title,small('This funding record has no single country assignment. Confirm destination eligibility in the call.')+form('jointbudget',sel('country','Proposed study destination',countriesOpts(),W.country),'Open funding model',id),'Funding scenario')};
const currentCountryFacts=countryFacts;countryFacts=function(c){const facts=currentCountryFacts(c),route=(D.graduate_routes||[]).find(x=>x.country===c.id),visa=D.research_revisions.find(x=>x.linked_records.includes('student_visa_rules|visa-'+c.id));if(route&&c.id!=='GB')facts.find(f=>f[0]==='Post-study route')[1]=route.route_scope;if(visa)facts.find(f=>f[0]==='Visa proof')[1]=visa.finding;return facts};
extAfter('finance',()=>{const b=budget(),city=D.city_profiles?.find(c=>c.country===b.country),revisions=D.research_revisions.filter(x=>x.linked_records.includes('student_visa_rules|visa-'+b.country));return sec('Destination evidence')+(city?rec('city_profiles',city.id,city.title)+fields([['Price observation',money(city.low,city.currency)+(city.high!=null&&city.high!==city.low?' – '+money(city.high,city.currency):'')+' / '+city.unit],['Scope',city.scope]]):small('No priced city observation is available.'))+rows(revisions.map(x=>rec('research_revisions',x.id,x.title)+' '+e(x.finding)))});
const domains={Universities:['countries','universities','programmes','admission_requirements','application_deadlines'],Scholarships:['scholarships','research_revisions'],Finance:['country_cost_breakdowns','city_profiles','housing_evidence','accommodation','tuition_fees','living_costs','student_visa_rules','finance_evidence'],Careers:['career_prospects','part_time_jobs','employment_evidence','graduate_routes','salary_benchmarks','job_market_evidence'],Learning:['technical_skills','learning_resources','language_requirements','language_resources','language_examinations','country_language_matrix','portfolio_projects']};
A.domainExport=name=>{const data=Object.fromEntries(domains[name].map(k=>[k,D[k]])),ids=new Set(Object.values(data).flatMap(rows=>rows.flatMap(x=>x.source_ids)));download('NEXUS_27_'+name.toUpperCase()+'.json',JSON.stringify({edition:'2.0.0',review_date:R.metadata.latest_review,data,sources:D.sources.filter(s=>ids.has(s.id)),...(name==='Finance'?{fx:R.fx,fx_date:R.date}:{})},null,2))};
extAfter('method',()=>sec('Download research by subject')+buttons(...Object.keys(domains).map(k=>btn('domainExport',k,e(k+' JSON'))))+go('maintenance','Open research maintenance'));
extAfter('countries',()=>{if(F.ctab!=='Decision weights')return '';const entries=D.countries.filter(c=>!W.country||c.id===W.country).map(c=>{const ps=D.programmes.filter(p=>p.country===c.id),criteria=[ps.length>0,ps.some(p=>p.tuition),ps.some(p=>p.deadline),D.housing_evidence.some(h=>h.country===c.id&&h.monthly_min!=null),D.graduate_routes.some(x=>x.country===c.id)];return {c,criteria,score:criteria.filter(Boolean).length}}).sort((a,b)=>b.score-a.score||a.c.title.localeCompare(b.c.title));return sec('Evidence available for a decision')+small('One point each for a listed programme, a programme tuition field, a dated deadline, priced monthly housing evidence and a graduate-route review. The five-point count measures research coverage. Personal affordability still depends on your budget.')+table(['Destination','Documented criteria','Evidence still needed'],entries.map(({c,criteria,score})=>[rec('countries',c.id,c.title),score+' / 5',e(['programme','tuition','deadline','monthly housing','graduate route'].filter((_,i)=>!criteria[i]).join(', ')||'Inspect the scope and date of each source')]))});
const feeProgramme=A.pbudget;A.pbudget=id=>{feeProgramme(id);const p=get('programmes',id),b=budget();if(!b.tuition&&p.tuition_amount&&p.tuition_period==='year'&&p.tuition_currency===b.currency&&confirm('Use the published fee of '+money(p.tuition_amount,b.currency)+' per year in this draft? Check your fee category.')){b.tuition=p.tuition_amount;b.feeEvidenceId=p.id;W.drafts[b.country]=b;save();render()}};

// Field-level evidence augments the frozen public records and is embedded for offline use.
const evidenceBook=JSON.parse(document.querySelector('#field-evidence').textContent);
const officialTypes=new Set(['university','government','official_body']);
const evidenceLabels={
 VERIFIED:'An official source supports this field.',
 PARTIAL:'The evidence is secondary, provisional or incomplete.',
 UNVERIFIED:'Needs verification.',
 STALE:'The official field review has expired.',
 CONFLICT:'Cited values disagree. Inspect both before using either.'
};
function evidenceBadge(status){
 const tone={VERIFIED:'good',PARTIAL:'warn',UNVERIFIED:'warn',STALE:'warn',CONFLICT:'bad'}[status];
 return '<span class="badge '+tone+'" title="'+e(evidenceLabels[status])+'">'+e(status)+'</span>';
}
function evidenceExpiry(day,months){
 const [year,month,date]=day.split('-').map(Number);
 const last=new Date(Date.UTC(year,month-1+months+1,0));
 last.setUTCDate(Math.min(date,last.getUTCDate()));
 return last.toISOString().slice(0,10);
}
function fieldEvidence(dataset,record,key,asOf=today()){
 const base={value:null,status:'UNVERIFIED',source_url:null,retrieved_on:null,last_reviewed_on:null,ai_summarised:false,observations:[]};
 const supplied=evidenceBook.fields[dataset]?.[record.id]?.[key]||[];
 const community=dataset==='reddit_insights';
 if(!supplied.length){
  // A citation attached to a whole report does not establish a field-level review.
  if(community){
   const citation=(record.source_ids||[]).map(id=>get('sources',id)).find(s=>s&&s.url);
   return {...base,value:record[key]??null,source_url:record.url||citation?.url||null,retrieved_on:citation?.accessed||null,ai_summarised:record.ai_summarised===true};
  }
  return base;
 }
 const observations=supplied.map(o=>{
  let status=o.status;
  if(community||o.source_type==='community')status='UNVERIFIED';
  else if(status==='VERIFIED'&&(o.ai_summarised||!officialTypes.has(o.source_type)))status='PARTIAL';
  if(status==='VERIFIED'){
   const shortReview=['student_visa_rules','post_study_work','graduate_routes','tuition_fees'].includes(dataset)||/fee|tuition|visa|proof_amount/i.test(key);
   if(asOf>evidenceExpiry(o.last_reviewed_on,shortReview?6:12))status='STALE';
  }
  return {...o,status};
 });
 const first=observations[0], values=new Set(observations.map(o=>JSON.stringify(o.value)));
 if(!community&&values.size>1)return {...base,status:'CONFLICT',observations,ai_summarised:observations.some(o=>o.ai_summarised)};
 const order=['VERIFIED','PARTIAL','STALE','UNVERIFIED'];
 const best=observations.reduce((a,b)=>order.indexOf(a.status)<=order.indexOf(b.status)?a:b,first);
 return {...best,observations};
}
function evidenceCitation(o){
 return (o.source_url?link(o.source_url,'Source'):'Source unknown')+
  ' · retrieved '+e(o.retrieved_on||'unknown')+' · reviewed '+e(o.last_reviewed_on||'unknown')+
  (o.ai_summarised?' · AI-summarised':'');
}
function evidenceMark(dataset,record,key){
 return record?evidenceBadge(fieldEvidence(dataset,record,key).status):evidenceBadge('UNVERIFIED');
}
function evidenceInspector(dataset,record){
 const listed=Object.keys(record).filter(k=>!omit.includes(k)||k==='title');
 return table(['Field','Recorded value','Field evidence'],listed.map(key=>{
  const fact=fieldEvidence(dataset,record,key);
  let notes=fact.observations.length?fact.observations.map(o=>e(show(o.value))+' · '+evidenceCitation(o)).join('<br>'):evidenceCitation(fact);
  if(fact.status==='UNVERIFIED'&&!fact.source_url)notes+=' · Needs verification';
  return [e(nice(key)),e(show(record[key])),evidenceBadge(fact.status)+'<br>'+notes];
 }));
}
const previousRecordInspector=openRecord;
openRecord=function(dataset,id,remember=true){
 previousRecordInspector(dataset,id,remember);
 const r=get(dataset,id);if(!r)return;
 const reviewed=evidenceBook.fields[dataset]?.[id]||{};
 const conflicts=Object.keys(reviewed).filter(k=>fieldEvidence(dataset,r,k).status==='CONFLICT');
 const notice=conflicts.map(k=>call(evidenceBadge('CONFLICT')+' '+e(nice(k))+': '+fieldEvidence(dataset,r,k).observations.map(o=>e(show(o.value))+' · '+evidenceCitation(o)).join('<br>'))).join('');
 $('#mb').insertAdjacentHTML('afterbegin',notice+'<details data-evidence="'+e(dataset+'|'+id)+'"><summary>Field evidence and sources</summary></details>');
};
document.addEventListener('toggle',ev=>{
 const el=ev.target;
 if(!el.open||!el.dataset?.evidence||el.childElementCount>1)return;
 const [k,id]=el.dataset.evidence.split('|');
 el.insertAdjacentHTML('beforeend',evidenceInspector(k,get(k,id)));
},true);
extAfter('method',()=>{
 if((F.mtab||'Methodology')!=='Methodology')return '';
 return sec('How field evidence is assessed')+rows(Object.entries(evidenceLabels).map(([status,label])=>evidenceBadge(status)+' '+e(label)))+
  small('Fees and visa rules expire after six calendar months from field review. Other official fields expire after twelve. Open Field evidence and sources on any research record to inspect retrieval dates and disagreements. Original record labels describe the original research. A missing field review is shown as Needs verification.')+
  small('Community observations stay unverified. Independent official evidence must support the particular field. AI-summarised observations are labelled and cannot establish VERIFIED. Planning estimates and outstanding source conflicts are excluded in reviewed-cost mode.');
});
const containsSamples=Object.values(D).some(records=>records.some(r=>r.is_sample===true));
if(containsSamples)$('#main').insertAdjacentHTML('beforebegin',call('Sample data is present in this catalogue.'));
function programmeFactBadge(p,label){
 const entry=get('admission_requirements','entry-'+p.id),u=get('universities',p.university);
 const own={Programme:'title',Duration:p.months?'months':'duration_note','Teaching language':'language',Tuition:'tuition',Deadline:'deadline','Research difficulty':'difficulty','Programme-linked funding':'associated_funding',Country:'country'};
 const admissions={'Academic requirements':'academic','Mathematics credits':'math_credits','Programming credits':'programming_credits',English:'ielts',GRE:'gre'};
 if(own[label])return evidenceMark('programmes',p,own[label]);
 if(admissions[label])return evidenceMark('admission_requirements',entry,admissions[label]);
 if(label==='Institution'||label==='City')return evidenceMark('universities',u,label==='City'?'city':'title');
 return evidenceBadge('UNVERIFIED');
}
function programmeEvidenceFacts(p){
 return '<dl class="fields">'+pFacts(p).map(([label,value])=>'<div><dt>'+e(label)+'</dt><dd>'+e(show(value))+' '+programmeFactBadge(p,label)+'</dd></div>').join('')+'</dl>';
}
const evidenceCosts=['tuition','envelope',...living,...once,...liq,'tuitionNow','waiver','stipend','awardNow'];
function validBudgetEvidence(b){
 if(b.evidencePolicy!==undefined&&!['planning','reviewed'].includes(b.evidencePolicy))return false;
 if(b.feeEvidenceId===undefined)return true;
 const p=typeof b.feeEvidenceId==='string'&&get('programmes',b.feeEvidenceId);
 return !!p&&p.country===b.country&&p.id===b.programme&&p.tuition_period==='year'&&p.tuition_currency===b.currency&&p.tuition_amount===b.tuition;
}
function budgetCostFact(b,k){
 if(k==='tuition'&&b.feeEvidenceId&&validBudgetEvidence(b)){
  const p=get('programmes',b.feeEvidenceId);
  // The numeric amount, currency and billing period must all support this annual cost.
  const facts=['tuition_amount','tuition_currency','tuition_period'].map(key=>fieldEvidence('programmes',p,key));
  return facts.find(o=>o.status!=='VERIFIED')||facts[0];
 }
 return {status:'UNVERIFIED',source_url:null,retrieved_on:null,last_reviewed_on:null};
}
function budgetPolicyLabel(b){return b.evidencePolicy==='reviewed'?'Current verified costs only':'Includes planning assumptions';}
function activeCosts(b){
 const inactive=new Set(b.mode==='aggregate'?living:['envelope']);
 return evidenceCosts.filter(k=>!inactive.has(k)&&b[k]!=null);
}
function excludedCosts(b){
 return b.evidencePolicy==='reviewed'?activeCosts(b).filter(k=>budgetCostFact(b,k).status!=='VERIFIED'):[];
}
function evidencedBudget(b){
 if(b.evidencePolicy!=='reviewed')return b;
 const result={...b};for(const key of excludedCosts(b))result[key]=null;
 return result;
}
function budgetEvidenceNote(b){
 const keys=activeCosts(b),excluded=excludedCosts(b);
 const hasVerified=keys.some(k=>budgetCostFact(b,k).status==='VERIFIED');
 const message=b.evidencePolicy==='reviewed'?
  (excluded.length?'Excluded from expenditure, funding and arrival calculations: '+excluded.map(k=>amt[k]).join(', ')+'. ':'')+
  (hasVerified?'Unknown inputs leave a partial subtotal.':'No verified cost inputs. A zero subtotal represents no counted costs. The full cost is unknown.'):
  'Unverified entries, including personal amounts and legacy estimates, are included when entered. Choose “Only current verified costs” to exclude them.';
 return call('<strong>'+e(budgetPolicyLabel(b))+'</strong> · '+e(message)+
  '<details><summary>Evidence for cost inputs</summary>'+table(['Input','Entered amount','Evidence'],keys.map(k=>{
   const fact=budgetCostFact(b,k);
   return [e(amt[k]),e(money(b[k],b.currency)),evidenceBadge(fact.status)+' '+(fact.source_url?evidenceCitation(fact):'No field citation')];
  }))+'</details>')+small('Duration, available cash and dated FX are scenario assumptions. Visa proof is a separate liquidity reference. Loan illustrations use personal assumptions.');
}
function countryFactBadge(c,label){
 const revision=D.research_revisions.find(r=>r.linked_records.includes('student_visa_rules|visa-'+c.id));
 if(label==='Visa proof'&&revision)return evidenceMark('research_revisions',revision,'finding');
 if(label==='Visa proof')return evidenceMark('student_visa_rules',get('student_visa_rules','visa-'+c.id),'proof_amount');
 if(label==='Post-study route'){
  const route=c.id==='GB'?get('research_revisions','uk-graduate-duration'):D.graduate_routes.find(r=>r.country===c.id);
  return route?evidenceMark(c.id==='GB'?'research_revisions':'graduate_routes',route,c.id==='GB'?'finding':'route_scope'):evidenceBadge('UNVERIFIED');
 }
 return evidenceBadge('UNVERIFIED');
}
function countryEvidenceFacts(c){
 return '<dl class="fields">'+countryFacts(c).map(([label,value])=>'<div><dt>'+e(label)+'</dt><dd>'+e(show(value))+' '+countryFactBadge(c,label)+'</dd></div>').join('')+'</dl>';
}
