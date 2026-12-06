// Additive research workspace. Personal filters, annotations and approvals use the v2 backup.
const weightsList={cost:'Cost',fund:'Funding',work:'Post-study work',due:'Deadline proximity',mood:'Community sentiment'};
const queryFields={country:'Destination',region:'Region',degree:'Degree',field:'Field',cap:'Annual tuition ceiling',unit:'Comparison currency',living:'Monthly living ceiling',funding:'Funding route',ielts:'IELTS score',toefl:'TOEFL score',gre:'GRE evidence contains',intake:'Intake contains',days:'Closing within days',visa:'Minimum post-study months',status:'Field evidence',hide:'Hide unverified',term:'Title contains',rank:'Weighted ranking'};
const degreeTerms={Masters:/\b(master|masters|msc|m\.sc|m\.s\b|meng|ma\b|ms\b)/i,Doctorate:/\b(phd|doctoral|doctorate|ph\.d)/i};
const fieldTerms={'Data science':/data scien|data analyt/i,'Computer science':/computer scien|computing|informatik/i,'Artificial intelligence':/artificial intelligence|machine learning|\bai\b/i,Engineering:/engineer/i,Business:/business|management/i};
const optAll=(items)=>[['','Any'],...items];
const fundingTypes=[...new Set(D.scholarships.map(s=>s.funding_type).filter(Boolean))].sort();
const unitList=[...new Set(['EUR','INR',...D.countries.map(c=>c.currency)])].sort();
const rankDefaults={cost:35,fund:25,work:20,due:15,mood:5};
const discoveryLimits={cap:1e9,living:1e8,ielts:9,toefl:120,days:3660,visa:240,...Object.fromEntries(Object.keys(weightsList).map(k=>[k,100]))};
const presetSpec={name:extText('Name',90)};
for(const [k,label] of Object.entries({...queryFields,...weightsList}))presetSpec[k]=k in discoveryLimits?extNum(label,discoveryLimits[k]):extText(label,160);
extDefine('filterPresets',id=>/^[\w-]{1,80}$/.test(id),presetSpec);
let facets={},showFacets=false,reasons=new Map();
const weight=k=>Number(facets[k]??rankDefaults[k]);
function parseFilters(input){
 let text=input.toLowerCase().trim().replace(/[’']/g,''),out={};
 function take(regex,k,val){const m=text.match(regex);if(!m)return;out[k]=typeof val==='function'?val(m):val;text=text.replace(m[0],' ');}
 for(const c of D.countries)if(text.includes(c.title.toLowerCase())){out.country=c.id;text=text.replace(c.title.toLowerCase(),' ');break}
 take(/\b(uk|britain)\b/,'country','GB');take(/\b(usa|us)\b/,'country','US');
 for(const r of new Set(D.countries.map(c=>c.region)))if(text.includes(r.toLowerCase())){out.region=r;text=text.replace(r.toLowerCase(),' ');break}
 take(/\b(masters?|msc|m\.sc|ms)\b/,'degree','Masters');take(/\b(phd|doctorate|doctoral)\b/,'degree','Doctorate');
 for(const [k,re] of Object.entries(fieldTerms)){if(re.test(text)){out.field=k;text=text.replace(k.toLowerCase(),' ').replace(/machine learning|data analytics|\bai\b/,' ');break}}
 take(/\b(full scholarship|fully funded|full funding)\b/,'funding','Full package');take(/\b(funding|funded|scholarships?)\b/,'funding',out.funding||'Documented route');
 take(/\b(cheap|affordable|budget|inexpensive)\b/,'rank','yes');if(out.rank)out.cost='80';
 take(/\b(under|below|up to|less than)\s*([€₹$]?)\s*(\d[\d,]*(?:\.\d+)?)\s*(k\b)?/,'cap',m=>{out.unit=({'€':'EUR','₹':'INR','$':'USD'})[m[2]]||'EUR';return String(Number(m[3].replace(/,/g,''))*(m[4]?1000:1))});
 take(/\b(eur|inr|usd|gbp|cad|aud)\b/,'unit',m=>m[1].toUpperCase());
 take(/\b(ielts|toefl)\s*(\d+(?:\.\d+)?)/,'_score',m=>{out[m[1]]=m[2];return ''});delete out._score;
 take(/\b(closing soon|due soon)\b/,'days','30');take(/\b(verified only|hide unverified)\b/,'hide','yes');
 const rest=text.replace(/\b(in|with|for|and|the|a|of|programmes?|programs?|degrees?)\b/g,' ').trim().replace(/\s+/g,' ');
 if(rest)out.term=rest;return out;
}
function rateINR(currency){return currency==='INR'?1:W.fx[currency]?.rate||R.fx[currency]||null}
function convertCost(v,from,to){if(v==null||!from||!to)return null;if(from===to)return v;const a=rateINR(from),b=rateINR(to);return a&&b?v*a/b:null}
function discoveryFacts(p){
 const country=get('countries',p.country),entry=get('admission_requirements','entry-'+p.id)||{},route=get('graduate_routes','graduate-'+p.country);
 const unit=facets.unit||'EUR',l=D.living_costs.find(x=>x.country===p.country);
 const tuition=p.tuition_period==='year'?convertCost(p.tuition_amount,p.tuition_currency,unit):null;
 const annualSource=p.tuition_period==='year'?fieldEvidence('programmes',p,'tuition_amount'):null;
 const statuses=['title','tuition_amount','deadline'].map(k=>fieldEvidence('programmes',p,k).status);
 if(Object.keys(evidenceBook.fields.programmes?.[p.id]||{}).some(k=>fieldEvidence('programmes',p,k).status==='CONFLICT'))statuses.push('CONFLICT');
 const funds=D.scholarships.filter(s=>(p.associated_funding.includes(s.id)||s.country===p.country)&&!/(closed|historical|verification required)/i.test(s.funding_type||''));
 const linked=funds.filter(s=>p.associated_funding.includes(s.id));
 const days=p.deadline?(Date.parse(p.deadline)-Date.parse(today()))/86400000:null;
 const field=Object.keys(fieldTerms).filter(k=>fieldTerms[k].test(p.title));
 const degree=Object.keys(degreeTerms).find(k=>degreeTerms[k].test(p.title+' '+(p.official_url||'').replace(/[-/]/g,' ')))||'';
 return {country,entry,degree,field,tuition,annualSource,living:convertCost(l?.average,country.currency,unit),funds,linked,days,work:route?.maximum_months_for_described_route??null,statuses};
}
function discoveryResults(rs){
 reasons=new Map();if(!Object.keys(facets).length)return rs;
 const f=facets,results=[];
 for(const p of rs){
  const a=discoveryFacts(p),has=(v,t)=>String(v||'').toLowerCase().includes(t.toLowerCase());
  if(f.country&&f.country!==p.country||f.region&&f.region!==a.country.region||f.degree&&f.degree!==a.degree||f.field&&!a.field.includes(f.field))continue;
  if(f.term&&!has(inst(p)+' '+p.title,f.term)||f.cap&&(a.tuition==null||a.tuition>Number(f.cap))||f.living&&(a.living==null||a.living>Number(f.living)))continue;
  if(f.ielts&&(a.entry.ielts==null||+a.entry.ielts>+f.ielts)||f.toefl&&(a.entry.toefl==null||+a.entry.toefl>+f.toefl)||f.gre&&!has(a.entry.gre,f.gre)||f.intake&&!has(p.intake,f.intake))continue;
  if(f.days&&(a.days==null||a.days<0||a.days>+f.days)||f.visa&&(a.work==null||a.work<+f.visa)||f.funding&&!a.funds.some(s=>f.funding==='Documented route'||s.funding_type===f.funding))continue;
  if(f.status&&!a.statuses.includes(f.status)||f.hide&&(!a.statuses.includes('VERIFIED')||a.statuses.includes('CONFLICT')||f.cap&&a.annualSource?.status!=='VERIFIED'||f.living||f.ielts||f.toefl||f.gre||f.funding||f.visa||f.intake||f.days&&fieldEvidence('programmes',p,'deadline').status!=='VERIFIED'))continue;
  const unit=f.unit||'EUR',euro=convertCost(a.tuition,unit,'EUR'),mood=typeof programmeMood==='function'?programmeMood(p):null;
  const scores={cost:euro==null?null:1/(1+euro/10000),fund:a.linked.length?1:a.funds.length?0.5:null,work:a.work==null?null:Math.min(a.work/36,1),due:a.days==null||a.days<0?null:1/(1+a.days/30),mood};
  const total=Object.keys(scores).reduce((sum,k)=>sum+weight(k),0);
  const score=total?Object.entries(scores).reduce((sum,[k,v])=>sum+weight(k)*(v??0),0)/total:null;
  const why=[...Object.keys(queryFields).filter(k=>f[k]&&!['unit','rank'].includes(k)).map(k=>queryFields[k]+' '+f[k])];
  if(f.rank){why.push('Score '+(score==null?'unweighted':Math.round(score*100)+'/100'),...Object.entries(scores).filter(([k])=>weight(k)>0).map(([k,v])=>weightsList[k]+' '+(v==null?'unknown':Math.round(v*100)+'%')))}
  if(a.funds.length&&f.funding)why.push(a.linked.length?'programme-linked route':'country-level route; eligibility needs review');
  reasons.set(p.id,why.join(' · '));results.push({p,score});
 }
 if(f.rank)results.sort((a,b)=>(b.score??-1)-(a.score??-1));return results.map(r=>r.p);
}
function matchReason(p){
 const flagged=Object.entries(evidenceBook.fields.programmes?.[p.id]||{}).some(([key,observations])=>observations.length>1&&fieldEvidence('programmes',p,key).status==='CONFLICT');
 return (flagged?evidenceBadge('CONFLICT'):'')+(reasons.get(p.id)?small('Why this matched · '+reasons.get(p.id)):'');
}
function advancedDiscovery(){
 const id='advanced-search',f=facets,unit=f.unit||'EUR',regions=[...new Set(D.countries.map(c=>c.region))];
 const chips=Object.keys({...queryFields,...weightsList}).filter(k=>f[k]!=null&&f[k]!=='').map(k=>btn('removeFacet',k,e((queryFields[k]||weightsList[k])+' · '+f[k]+' ×')));
 const control=(k,items)=>sel(k,queryFields[k],optAll(items),f[k]);
 return '<details id="'+id+'" '+(showFacets?'open':'')+'><summary>Advanced search and ranking</summary>'+
 form('interpret',inp('query','Describe your search','','text','required maxlength="240" placeholder="Cheap masters in Europe with funding for data science under 15k"'),'Interpret search')+
 buttons(...chips,btn('closeSoon','','Closing soon · 30 days'),btn('clearFacets','','Clear advanced filters'))+
 form('applyFacets',grid([sel('country','Destination',[['','Any'],...countriesOpts()],f.country),control('region',regions),control('degree',Object.keys(degreeTerms)),control('field',Object.keys(fieldTerms)),sel('unit','Budget currency',unitList,unit),...['cap','living','ielts','toefl','visa','days'].map(k=>inp(k,queryFields[k],f[k],'number','min="0" step="any" max="'+discoveryLimits[k]+'"')),control('funding',['Documented route',...fundingTypes]),...['gre','intake','term'].map(k=>inp(k,queryFields[k],f[k],'text','maxlength="160"')),control('status',Object.keys(evidenceLabels)),check('hide','Hide unverified matches',!!f.hide),check('rank','Use weighted ranking',!!f.rank),...Object.entries(weightsList).map(([k,label])=>inp(k,label+' weight ('+weight(k)+')',weight(k),'range','min="0" max="100"'))]),'Apply filters and weights')+
 small('Limits compare annual tuition and monthly living estimates in the selected currency. Unqualified amounts use EUR. Unknown amounts fail numeric limits. Field and degree labels use listing text. Ranking gives no points for missing evidence; funding routes do not confirm eligibility. Sentiment uses programme-linked community observations only.')+
 buttons(btn('savePreset','','Save current filters'),...Object.entries(W.extension.filterPresets||{}).flatMap(([id,x])=>[btn('loadPreset',id,e(x.name)),btn('dropPreset',id,'Remove '+e(x.name))]))+'</details>';
}
document.addEventListener('toggle',ev=>{if(ev.target.id==='advanced-search')showFacets=ev.target.open},true);
S.interpret=f=>{facets=parseFilters(f.query);showFacets=true;render()};
S.applyFacets=f=>{facets=Object.fromEntries(Object.entries(f).filter(([k,v])=>v!==''&&(Object.hasOwn(queryFields,k)||Object.hasOwn(weightsList,k))));showFacets=true;render()};
A.removeFacet=k=>{delete facets[k];showFacets=true;render()};A.closeSoon=()=>{facets.days='30';showFacets=true;render()};A.clearFacets=()=>{facets={};showFacets=true;render()};
A.savePreset=()=>modal('Save search',form('presetName',inp('name','Search name','','text','required maxlength="90"'),'Save search'),'Personal workspace');
S.presetName=f=>extSave('filterPresets',uid(),{...facets,name:f.name.trim()});
A.loadPreset=id=>{const {name,...values}=extValues('filterPresets',id);facets={...values};showFacets=true;render()};
A.dropPreset=id=>{delete W.extension.filterPresets[id];save();render()};
const admissionsHistory=JSON.parse($('#research-history').textContent);
function historicRecords(k,id){
 if(!k)return admissionsHistory;
 return admissionsHistory.filter(x=>{
  const [kind,rid]=x.target.split('|'),record=get(kind,rid);
  if(x.target===k+'|'+id)return true;
  if(k==='countries')return record?.country===id;
  if(k==='programmes')return kind==='universities'&&get(k,id).university===rid;
  return false;
 });
}
function historicWindow(records){
 const groups=new Map();
 for(const x of records){
  if(!['Application closes','Scholarship closes'].includes(x.kind)||!x.date||x.date>=today())continue;
  const key=x.target+'|'+x.scope+'|'+x.kind;
  if(!groups.has(key))groups.set(key,new Map());
  groups.get(key).set(x.cycle,x.date.slice(5));
 }
 return [...groups].filter(([,years])=>years.size>=2).map(([key,years])=>{
  // Cut the year at the largest gap so a Dec–Jan window stays short.
  const days=[...years.values()].map(md=>(Date.parse('2000-'+md)-Date.UTC(2000,0,1))/86400000).sort((a,b)=>a-b);
  let largest=-1,end=0;days.forEach((d,i)=>{const gap=i+1===days.length?366+days[0]-d:days[i+1]-d;if(gap>largest){largest=gap;end=i}});
  const label=d=>new Date(Date.UTC(2000,0,1)+86400000*d).toLocaleDateString('en-GB',{month:'short',day:'numeric',timeZone:'UTC'});
  return key.split('|')[2]+' · '+label(days[(end+1)%days.length])+' – '+label(days[end])+' · Estimate based on '+years.size+' years';
 });
}
function historyPanel(k='',id=''){
 const rs=historicRecords(k,id).filter(x=>k||!W.country||historicRecords('countries',W.country).includes(x));
 const ordered=[...rs].sort((a,b)=>b.cycle-a.cycle||(a.date||'9999').localeCompare(b.date||'9999'));
 return '<details><summary>Admission, fee and policy timeline ('+rs.length+')</summary>'+
 (rs.length?table(['Cycle','Date','Event and scope','Evidence'],ordered.map(x=>{
 const [kind,rid]=x.target.split('|');return [e(x.cycle),x.date?df(x.date):'Day unreported',rec(kind,rid,get(kind,rid).title)+small(x.kind+' · '+x.scope)+e(x.detail),evidenceBadge(x.status)+' '+link(x.source_url,'Official record')+small('Retrieved '+x.retrieved_on)];
 })):small('No archived cycles have been documented for this selection.'))+
 rows(historicWindow(rs).map(e))+small('Windows use distinct past cycles for the same target, round and scope. University-wide figures are labelled separately. Unpublished dates and offer counts remain unknown.')+'</details>';
}
const historyInspector=openRecord;
openRecord=function(k,id,remember=true){historyInspector(k,id,remember);if(['countries','programmes','universities','scholarships'].includes(k)&&get(k,id))$('#mb').insertAdjacentHTML('beforeend',historyPanel(k,id))};
extAfter('calendar',()=>historyPanel());
extAfter('maintenance',()=>F.auditTab==='Cycles'?historyPanel():'');

const communityTags=['Admissions','Visa timelines','Living costs','Funding','Interview experience','Language tests','Housing','Student work','Other'];
const sentiments=['Unclassified','Positive','Mixed','Neutral','Negative'];
const localKey=id=>/^[a-zA-Z0-9][\w.-]{0,95}$/.test(id);
const postFields={url:{type:'url',label:'Public post URL'},summary:extText('Own-words summary',520),posted:extDate('Publication date if known'),retrieved:extDate('Retrieved on'),subreddit:extText('Subreddit',40),topic:extOptions('Topic',communityTags),sentiment:extOptions('Sentiment',sentiments),country:extText('Destination',2),programme:extText('Programme',100),claim:extText('Shared finding',100),independent:extOptions('Independence reviewed',['yes','no']),ai:extOptions('Summary origin',['human','AI-summarised','metadata'])};
extDefine('communityPosts',localKey,postFields);
function publicPostUrl(value){
 if(!safeCitation(value))throw Error('Enter a public HTTPS post URL.');
 const u=new URL(value);u.searchParams.forEach((_,k)=>{if(k!=='id')u.searchParams.delete(k)});u.hash='';
 if(/(^|\.)reddit\.com$/.test(u.hostname)||u.hostname==='redd.it'){
  const id=u.hostname==='redd.it'?u.pathname.slice(1):u.pathname.match(/\/comments\/([a-z0-9]+)(?:\/|$)/i)?.[1];
  if(!id||!/^[a-z0-9]+$/i.test(id))throw Error('Use a Reddit post permalink.');
  return 'https://www.reddit.com/comments/'+id.toLowerCase()+'/';
 }
 if(/\/(?:user|profile|people)\//i.test(u.pathname)||u.pathname==='/')throw Error('Use a discussion link without a personal profile.');
 for(const k of [...u.searchParams.keys()])if(k!=='id')u.searchParams.delete(k);
 return u.href;
}
function validatePost(x){
 if(publicPostUrl(x.url)!==x.url||!x.summary?.trim()||!isDate(x.retrieved)||x.posted&&(!isDate(x.posted)||x.posted>x.retrieved)||x.subreddit&&!/^[a-z0-9_]{2,40}$/i.test(x.subreddit)||!communityTags.includes(x.topic)||!sentiments.includes(x.sentiment)||!['human','AI-summarised','metadata'].includes(x.ai)||!['yes','no'].includes(x.independent))throw Error('Invalid community metadata.');
 if(x.country&&!get('countries',x.country)||x.programme&&get('programmes',x.programme)?.country!==x.country)throw Error('Programme and destination must agree.');
 if(/(?:^|\s)(?:u\/|@[\w])/.test(x.summary))throw Error('Remove usernames from the summary.');
}
let remotePosts=[],communityChecked='';
function communitySources(){
 const local=Object.values(W.extension.communityPosts||{}),map=new Map();
 for(const x of [...remotePosts,...local])map.set(x.url,x);
 return [...map.values()];
}
function independentCount(x,all){
 if(!x.claim||x.independent!=='yes')return 1;
 return new Set(all.filter(t=>t.claim===x.claim&&t.topic===x.topic&&t.country===x.country&&t.programme===x.programme&&t.independent==='yes').map(t=>t.url)).size;
}
function programmeMood(p){
 const rows=communitySources().filter(x=>x.programme===p.id&&x.sentiment!=='Unclassified');
 return rows.length?rows.reduce((n,r)=>n+({Positive:1,Mixed:.5,Neutral:.5,Negative:0})[r.sentiment],0)/rows.length:null;
}
function signalPanel(k='',id=''){
 const all=communitySources(),match=x=>k==='programmes'?x.programme===id:k==='countries'?x.country===id:!W.country||x.country===W.country;
 const listed=all.filter(match),legacy=k==='countries'?D.reddit_insights.filter(x=>x.country===id):[];
 const tableRows=listed.map(x=>[link(x.url,x.subreddit?'r/'+x.subreddit:new URL(x.url).hostname)+small(x.posted||'Post date unknown'),e(x.topic)+' · '+e(x.sentiment),e(x.summary)+(x.ai==='AI-summarised'?small('AI-summarised'):''),independentCount(x,all),evidenceBadge('UNVERIFIED')+small('Retrieved '+x.retrieved)]);
 return '<details><summary>Community signals ('+(listed.length+legacy.length)+')</summary>'+buttons(btn('newSignal',[k,id].join('|'),'Add community source'),btn('refreshSignals','','Load latest public signals'))+
 small('Student accounts are unverified. Counts above one require distinct post links reviewed as independent reports of the same finding. A shared topic alone does not prove agreement.')+
 (communityChecked?small('Feed checked '+communityChecked):'')+
 (tableRows.length?table(['Post','Topic / sentiment','Own-words summary','Reports','Evidence'],tableRows):small('No individually linked signals for this selection.'))+
 rows(legacy.map(x=>rec('reddit_insights',x.id,x.title)+' '+evidenceBadge('UNVERIFIED')))+'</details>';
}
A.newSignal=key=>{
 const [k,id]=key.split('|'),programme=k==='programmes'?id:'',country=programme?get('programmes',id).country:k==='countries'?id:W.country;
 modal('Add community source',form('saveSignal',grid([inp('url','Public post link','','url','required'),inp('posted','Date posted if known','','date'),inp('retrieved','Date you read the source',today(),'date','required'),inp('subreddit','Subreddit without r/ (optional)','','text','maxlength="40"'),sel('topic','Topic',communityTags),sel('sentiment','Sentiment',sentiments),sel('country','Destination',[['','Unassigned'],...countriesOpts()],country),sel('programme','Programme',[['','Unassigned'],...D.programmes.map(p=>[p.id,inst(p)+' · '+p.title])],programme),area('summary','Short own-words summary · up to 520 characters',''),inp('claim','Shared finding label (optional)','','text','maxlength="100"'),check('independent','I checked this is an independent first-hand report',false),sel('ai','Summary origin',['human','AI-summarised'])]),'Save privately'),'Community intelligence');
};
S.saveSignal=f=>{
 const raw=new URL(f.url);const x={...f,url:publicPostUrl(f.url),summary:f.summary.trim(),claim:f.claim.trim().toLowerCase(),subreddit:f.subreddit||raw.pathname.match(/^\/r\/([\w]+)/i)?.[1]||'',independent:f.independent?'yes':'no'};
 if(x.programme&&!x.country)x.country=get('programmes',x.programme)?.country||'';
 validatePost(x);const existing=Object.entries(W.extension.communityPosts||{}).find(([,r])=>r.url===x.url);
 extSave('communityPosts',existing?.[0]||uid(),x);
};
const feedBase='https://raw.githubusercontent.com/srijita-singh/nexus-27/main/';
async function readPublicJson(url){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),18000);
 try{const resp=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:ctrl.signal});if(!resp.ok)throw Error('HTTP '+resp.status);const body=await resp.text();if(body.length>1500000)throw Error('Response too large');return JSON.parse(body)}finally{clearTimeout(timer)}
}
A.refreshSignals=async()=>{
 try{const feed=await readPublicJson(feedBase+'community-feed.json');if(feed.version!==1||!Array.isArray(feed.records)||feed.records.length>800)throw Error('Unexpected feed');
 const next=feed.records.map(r=>{if(!plain(r)||Object.keys(r).some(k=>!Object.hasOwn(postFields,k))||!Object.values(r).every(s=>typeof s==='string'&&s.length<=520))throw Error('Invalid feed entry');validatePost(r);return {...r}});
 remotePosts=next;communityChecked=feed.retrieved_on||'No API snapshot yet';rerender();toast('Loaded '+next.length+' public signals.');
 }catch(err){toast('Community feed unavailable. Saved sources remain available. '+err.message)}
};
extAfter('community',()=>signalPanel());
const communityInspector=openRecord;openRecord=function(k,id,remember=true){communityInspector(k,id,remember);if(['programmes','countries'].includes(k)&&get(k,id))$('#mb').insertAdjacentHTML('beforeend',signalPanel(k,id))};

const fxUrl=code=>'https://api.frankfurter.dev/v2/rates?base='+encodeURIComponent(code)+'&quotes=INR';
extDefine('fxQuotes',code=>unitList.includes(code),{rate:extNum('INR per unit',1e8),date:extDate('Published rate date'),retrieved:extText('Retrieved UTC',32),url:{type:'url',label:'Rate source'}});
function checkedQuote(code,q){
 if(q.url!==fxUrl(code)||!isDate(q.date)||!Number.isFinite(Date.parse(q.retrieved))||!(Number(q.rate)>0&&Number(q.rate)<=1e8))throw Error('Invalid rate or provenance.');
}
A.fetchFx=async()=>{
 const b=budget(),code=b.currency,url=fxUrl(code);
 try{
  const result=await readPublicJson(url),quotes=Array.isArray(result)?result:[];
  const row=quotes.find(r=>r.base===code&&r.quote==='INR');
  if(!row||typeof row.rate!=='number')throw Error('No published rate for '+code);
  const q={rate:String(row.rate),date:row.date,retrieved:new Date().toISOString(),url};
  checkedQuote(code,q);const ext={...W.extension,fxQuotes:{...W.extension.fxQuotes,[code]:q}};validateExtension(ext);W.extension=ext;save();if(page==='finance')render();toast('Reference quote cached. Use it when ready.');
 }catch(err){toast('Rate refresh failed. Your saved rate is available. '+err.message)}
};
A.useFx=()=>{
 if(!commit())return;
 const b=budget(),q=extValues('fxQuotes',b.currency);checkedQuote(b.currency,q);
 if(!confirm('Use the '+q.date+' reference quote of '+q.rate+' INR per '+b.currency+' in this draft?'))return;
 b.rate=+q.rate;b.rateDate=q.date;W.fx[b.currency]={rate:b.rate,date:b.rateDate};save();render();toast('Dated exchange rate applied.');
};
extAfter('finance',()=>{
 const b=budget(),q=extValues('fxQuotes',b.currency);
 return box('Exchange-rate reference',buttons(btn('fetchFx','','Refresh '+e(b.currency)+' → INR'),...(q.rate?[btn('useFx','','Use this quote')]:[]))+
 (q.rate?fields([['Reference rate',q.rate+' INR per '+b.currency],['Published',q.date],['Retrieved (UTC)',q.retrieved]])+link(q.url,'Frankfurter rate'):small('Refresh to fetch a public reference rate. Your manual rate remains active until you choose a quote.')));
});
const changeFields={programme:extText('Programme',100),field:extOptions('Field',['tuition_amount','deadline']),previous:extText('Original',96),proposed:extText('Proposed',96),source_url:{type:'url',label:'Publisher URL'},retrieved_on:extDate('Retrieved date'),context:extText('Fee basis or admission cycle',300),decision:extOptions('Review',['Pending','Approved','Dismissed']),decision_at:extText('Decision time',32)};
extDefine('changeQueue',localKey,changeFields);
function checkedChange(x){
 const p=get('programmes',x.programme);
 if(!p||!['deadline','tuition_amount'].includes(x.field)||!safeCitation(x.source_url)||!isDate(x.retrieved_on)||!x.context?.trim()||!['Approved','Pending','Dismissed'].includes(x.decision))throw Error('Incomplete proposal.');
 if(x.field==='deadline'?!isDate(x.proposed):!/^\d+(?:\.\d+)?$/.test(x.proposed)||Number(x.proposed)>1e9)throw Error('Enter a calendar date or numeric fee in the stated currency and billing period.');
 if(x.previous!==String(p[x.field]??''))throw Error('This proposal belongs to another baseline.');
 if(x.decision!=='Pending'&&!Number.isFinite(Date.parse(x.decision_at)))throw Error('Missing review timestamp.');
}
function normalChange(x){
 const record={programme:x.programme,field:x.field,previous:String(x.previous??''),proposed:String(x.proposed??''),context:x.context,source_url:x.source_url,retrieved_on:x.retrieved_on,decision:'Pending',decision_at:''};
 checkedChange(record);return record;
}
function addChanges(rows){
 const next={...W.extension.changeQueue};
 for(const x of rows){
  if(x.previous===x.proposed)continue;
  const seen=Object.values(next).some(y=>['programme','field','previous','proposed','source_url','context'].every(k=>y[k]===x[k]));
  if(!seen)next[uid()]=x;
 }
 const ext={...W.extension,changeQueue:next};validateExtension(ext);W.extension=ext;save();
}
const bundledProposals=JSON.parse($('#change-proposals').textContent);
A.checkChanges=async(mode)=>{
 try{const feed=mode==='bundled'?bundledProposals:await readPublicJson(feedBase+'research-proposals.json');
 if(feed.version!==1||!Array.isArray(feed.records)||feed.records.length>500)throw Error('Unsupported proposal feed');
 addChanges(feed.records.map(normalChange));render();toast(feed.records.length+' sourced difference(s) checked. Review pending items below.');
 }catch(err){toast('Change feed unavailable. '+err.message)}
};
A.proposeChange=()=>modal('Propose a research change',form('manualChange',grid([sel('programme','Programme',D.programmes.map(p=>[p.id,inst(p)+' · '+p.title])),sel('field','Field',[['deadline','Deadline'],['tuition_amount','Tuition amount']]),inp('proposed','New date (YYYY-MM-DD) or numeric fee','','text','required'),inp('context','Admission cycle or currency, billing period and fee category','','text','required maxlength="300"'),inp('source_url','Publisher URL','','url','required'),inp('retrieved_on','Retrieved on',today(),'date','required')]),'Queue for review'),'Research maintenance');
S.manualChange=f=>{const p=get('programmes',f.programme);addChanges([normalChange({...f,previous:p?.[f.field]})]);finish('Source observation queued for review.')};
A.decideChange=key=>{
 const [id,decision]=key.split('|'),old=extValues('changeQueue',id);
 if(!['Approved','Dismissed','Pending'].includes(decision))return;
 if(decision==='Approved'&&!confirm('Accept this cited observation into your personal workspace? The published research will remain available.'))return;
 const item={...old,decision,decision_at:decision==='Pending'?'':new Date().toISOString()};checkedChange(item);extSave('changeQueue',id,item);
};
function changeList(programme=''){
 const list=Object.entries(W.extension.changeQueue||{}).filter(([,x])=>!programme||x.programme===programme).sort(([,a],[,b])=>b.retrieved_on.localeCompare(a.retrieved_on));
 return list.length?table(['Programme / field','Published → proposed','Source','Review'],list.map(([id,x])=>[rec('programmes',x.programme,get('programmes',x.programme).title)+' · '+e(nice(x.field)),e(x.previous||'Unknown')+' → '+e(x.proposed)+small(x.context),link(x.source_url,'Source')+small('Retrieved '+x.retrieved_on),badge(x.decision)+(programme?'':buttons(...(x.decision==='Pending'?[btn('decideChange',id+'|Approved','Approve'),btn('decideChange',id+'|Dismissed','Dismiss')]:[btn('decideChange',id+'|Pending','Reopen')])))])):small('No sourced changes in this workspace.');
}
extAfter('maintenance',()=>F.auditTab==='Changes'?box('What changed recently',buttons(btn('checkChanges','bundled','Check offline snapshot'),btn('checkChanges','remote','Refresh monitored sources'),btn('proposeChange','','Propose a change'))+small('Monitoring covers the University of Helsinki Computer Science and Data Science fee and closing-date pages. Approvals are private annotations. Official records and calculated budgets retain their published values until a reviewed release.')+changeList()):'');
const currentInspector=openRecord;openRecord=function(k,id,remember=true){
 currentInspector(k,id,remember);if(k!=='programmes')return;
 if(Object.values(W.extension.changeQueue||{}).some(x=>x.programme===id))$('#mb').insertAdjacentHTML('beforeend',sec('Local change review')+changeList(id));
 const p=get(k,id),terms=Object.keys(fieldTerms).filter(t=>fieldTerms[t].test(p.title));
 const related=D.programmes.filter(other=>other.id!==id&&terms.some(t=>fieldTerms[t].test(other.title))).sort((a,b)=>Number(b.country===p.country)-Number(a.country===p.country)).slice(0,4);
 if(related.length)$('#mb').insertAdjacentHTML('beforeend','<details><summary>Similar programmes</summary>'+rows(related.map(x=>rec(k,x.id,inst(x)+' · '+x.title)))+'</details>');
};
const beforeResearchValidation=validateExtension;
validateExtension=function(ext){
 beforeResearchValidation(ext);
 for(const x of Object.values(ext.communityPosts||{}))validatePost(x);
 for(const [code,q] of Object.entries(ext.fxQuotes||{}))checkedQuote(code,q);
 for(const x of Object.values(ext.changeQueue||{}))checkedChange(x);
};
