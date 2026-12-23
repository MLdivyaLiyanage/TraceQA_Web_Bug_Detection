"use strict";
const SOURCE=["Application","Test script","Environment"], CAT=["UI/Usability","Crash/Runtime","Functional"], FLOWS=["Login/Registration","Search","Form","Navigation"];
const icons={grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',play:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m10 8 6 4-6 4z"/>',reports:'<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7"/>',diagnostic:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M7 10.5h7M10.5 7v7"/>',review:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M9 11l2 2 4-4M9 17h6"/>',plus:'<path d="M12 5v14M5 12h14"/>',"chevron-right":'<path d="m9 18 6-6-6-6"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',back:'<path d="M20 12H5m6-6-6 6 6 6"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',error:'<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/>',code:'<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 4l-4 16"/>',terminal:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m7 9 3 3-3 3m6 0h4"/>',network:'<circle cx="12" cy="5" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="m10 8-4 7m8-7 4 7M8 18h8"/>'};
const icon=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[n]||"")+'</svg>';
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pct=x=>Math.round(x*100)+"%", date=x=>new Date(x).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"});
const $=s=>document.querySelector(s);
const fixtures=[
[0,"Login redirect timeout",0,2,.61,.5,"Expected dashboard after submitting sign-in","<form id='login'><button>Sign in</button></form>","Warning: auth callback did not complete","POST /api/login → 200 OK","Dashboard was not reached within 5s.","The authentication callback may not complete the redirect.","Compare the sign-in callback and destination route."],
[1,"Search results unavailable",0,1,.94,1,"Expected rendered results","<main id='results'></main>","TypeError: Cannot read properties of undefined (reading items)","GET /api/search?q=sample → 200 OK","Result element did not appear.","The result component may access an unexpected response shape.","Inspect the response payload and rendering exception."],
[2,"Submit control obscured",0,0,.7,.75,"Expected submit control to be clickable","<button id='submit'>Send</button><div class='overlay'></div>","No runtime exceptions captured","GET /contact → 200 OK","Click intercepted by an overlay.","An overlay may block interaction with the submit button.","Inspect stacking order and reproduce the click."],
[3,"Outdated menu selector",1,-1,.86,1,"Expected account link to be present","<nav><a data-testid='account-menu'>Account</a></nav>","No exceptions captured","GET /account → 200 OK","Locator #accountNav did not resolve.","The configured locator may reference an outdated element ID.","Compare the locator with the rendered DOM."],
[3,"Connection reset",2,-1,.73,.5,"Expected successful navigation","DOM unavailable before document load","Console recording unavailable","GET /dashboard → ERR_CONNECTION_RESET","Browser navigation interrupted.","A connection issue may have prevented loading.","Check host reachability in the controlled environment."],
[2,"Validation feedback missing",0,0,.82,.75,"Expected visible validation message","<input required name='email'><div id='error'></div>","No exceptions captured","POST /api/contact → 400 Bad Request","Validation message remained empty.","Validation feedback may not be displayed.","Compare the response with rendered field messages."],
[1,"Stale results after query",0,2,.77,1,"Expected results to update","<div data-query='first'>First item</div>","No exceptions captured","GET /api/search?q=second → 200 OK","Original results remained.","The response may not update search state.","Inspect state updates and response ordering."],
[0,"Browser session unavailable",2,-1,.56,.25,"Expected browser context to start","DOM unavailable","Browser context closed during startup","Network evidence unavailable","Browser context could not start.","Browser resources may be unavailable.","Inspect startup logs and installation."],
[2,"Mismatched expected message",1,-1,.91,1,"Expected old confirmation message","<p role='status'>Request received.</p>","No exceptions captured","POST /api/contact → 201 Created","Expected confirmation text differs.","The configured assertion may be outdated.","Check the specification and observed result."],
[3,"Unhandled route exception",0,1,.67,.75,"Expected account page to display","<main><h1>Something went wrong</h1></main>","ReferenceError: pageState is not defined","GET /account → 200 OK","Fallback error view displayed.","A route component may reference undefined state.","Review the runtime exception and reproduce navigation."]
];
const passFixture=i=>[i,FLOWS[i]+" completed",-1,-1,null,1,"Expected workflow completion","<main><p role='status'>Workflow completed</p></main>","No runtime exceptions captured","GET /sample → 200 OK","All configured assertions passed.","",""];
// Replace this fixture-backed record creation with Flask API data when backend services are ready.
function buildRun(id,f,url,when,duration){
 const [flow,name,src,cat,confidence,completeness,assertion,dom,consoleLog,network,outcome,cause,step]=f;
 return {id,name,url,workflow:FLOWS[flow],date:when,duration,status:src<0?"Passed":"Failed",source:SOURCE[src]||null,category:CAT[cat]||null,confidence,completeness,assertion,outcome,cause,step,sample:true,evidence:[["DOM","DOM / HTML",dom],["LOG","Console / runtime",consoleLog],["NET","Network response and requests",network],["AST","Assertion result",outcome]].map(e=>({id:id+"-"+e[0],type:e[1],value:e[2],available:!e[2].toLowerCase().includes("unavailable")}))};
}
function initial(){const f=[...fixtures,...FLOWS.map((_,i)=>passFixture(i))];return {runs:[0,10,1,2,11,3,4,12,5,6,7,13,8,9].map((i,n)=>buildRun("TR-"+(1014-n),f[i],"https://demo.example.test",new Date(Date.UTC(2026,11,21,10,-n*29)).toISOString(),3+n*.53)),reviews:{},budget:20,strategy:"evidence",alpha:.5,seed:47};}
let state, storageKey;
function loadWorkspace(account){
 const key=account.id==="guest"?"traceqa-demo-v1":"traceqa-demo-v1:"+account.id;
 if(storageKey===key&&state)return;
 storageKey=key;try{state=JSON.parse(localStorage.getItem(key)||"null")||initial();}catch{state=initial();}
}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state));}catch{toast("Storage unavailable. Changes remain in this session.");}}
const failed=()=>state.runs.filter(r=>r.status==="Failed"), review=r=>state.reviews[r.id]?.decision||"Pending", pending=()=>failed().filter(r=>["Pending","Deferred"].includes(review(r))).length, score=r=>state.alpha*(1-r.confidence)+(1-state.alpha)*(1-r.completeness);
const stableRandom=id=>{let h=state.seed|0;for(const c of id)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
function queue(){let cases=failed();if(state.strategy==="confidence")cases.sort((a,b)=>a.confidence-b.confidence);else if(state.strategy==="random")cases.sort((a,b)=>stableRandom(a.id)-stableRandom(b.id));else cases.sort((a,b)=>score(b)-score(a));return cases.slice(0,Math.floor(cases.length*state.budget/100));}
let toastTimer;
function toast(m){clearTimeout(toastTimer);$("#toast").textContent=m;$("#toast").hidden=false;toastTimer=setTimeout(()=>$("#toast").hidden=true,3500);}
const a=(href,label,kind="button ghost",img="arrow")=>'<a class="'+kind+'" href="'+href+'">'+esc(label)+(img?icon(img):"")+'</a>';
const badge=(label,kind="neutral",dot=false)=>'<span class="badge '+kind+'">'+(dot?'<span class="status-dot"></span>':"")+esc(label)+'</span>';
const status=r=>badge(r.status,r.status==="Passed"?"pass":"fail",true), reviewBadge=r=>badge(review(r),review(r).toLowerCase());
const head=(title,desc,actions="",eyebrow="")=>'<header class="page-head"><div>'+(eyebrow?'<div class="eyebrow">'+esc(eyebrow)+'</div>':"")+'<h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p></div>'+(actions?'<div class="page-actions">'+actions+'</div>':"")+'</header>';
const panel=(title,desc,body,action="")=>'<section class="panel"><div class="panel-head"><div><h2>'+esc(title)+'</h2><p>'+esc(desc)+'</p></div>'+action+'</div>'+body+'</section>';
const notice=m=>'<div class="demo-notice">'+icon("info")+'<span>'+esc(m)+'</span></div>';
const body=h=>'<div class="panel-body">'+h+'</div>';
const opts=(v,selected="",first="")=>(first?'<option value="">'+esc(first)+'</option>':"")+v.map(x=>'<option'+(x===selected?" selected":"")+'>'+esc(x)+'</option>').join("");
const exports=(mode,id="")=>["json","csv"].map(f=>'<button class="button" data-export="'+f+'" data-mode="'+mode+'" data-id="'+id+'">'+icon("download")+f.toUpperCase()+'</button>').join(" ");
function table(rows,mode="runs"){
 if(!rows.length)return '<div class="empty"><strong>No matching cases</strong>Adjust your filters to see more results.</div>';
 const headers=mode==="review"?["Case","Predicted source","Confidence","Evidence","Priority","Review",""]:mode==="diagnosis"?["Case","Predicted source","Bug category","Confidence","Review",""]:["Run","Workflow","Outcome","Date","Duration",""];
 return '<div class="table-wrap"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>{
 const p=mode==="runs"?"run":"diagnosis", id='<a class="table-id" href="#'+p+'/'+r.id+'">'+r.id+'</a><span class="table-sub">'+esc(r.name)+'</span>';
 const action='<div class="cell-actions"><a aria-label="View '+r.id+'" href="#'+p+'/'+r.id+'">'+(mode==="review"?"Review":"View")+icon("chevron-right")+'</a></div>';
 let cells=[id];
 if(mode==="runs")cells.push('<span class="table-main">'+esc(r.workflow)+'</span><span class="table-sub">'+esc(r.url)+'</span>',status(r),date(r.date),r.duration.toFixed(1)+" s");
 else if(mode==="diagnosis")cells.push(esc(r.source),esc(r.category||"—"),pct(r.confidence),reviewBadge(r));
 else cells.push(esc(r.source),pct(r.confidence),pct(r.completeness),'<span class="priority-pill'+(score(r)<.55?" low":"")+'">'+score(r).toFixed(2)+'</span>',reviewBadge(r));
 return '<tr>'+[...cells,action].map(c=>'<td>'+c+'</td>').join("")+'</tr>';
 }).join("")+'</tbody></table></div>';
}
const metric=(l,v,n,img,theme="")=>'<article class="metric-card"><div class="metric-top">'+l+'<span class="metric-icon '+theme+'">'+icon(img)+'</span></div><div class="metric-value">'+v+'</div><div class="metric-note">'+n+'</div></article>';
function bar(label,val,max,tint,text=val){return '<div class="bar-row"><div class="bar-label"><span>'+esc(label)+'</span><strong>'+esc(text)+'</strong></div><div class="bar-track"><div class="bar-fill" style="width:'+(max?100*val/max:0)+'%;background:'+tint+'"></div></div></div>';}
function overview(){
 const all=state.runs.length,n=failed().length,pass=all-n,colors=["#298673","#6284b2","#a394c4"],counts=SOURCE.map(s=>failed().filter(r=>r.source===s).length),cats=CAT.map(c=>failed().filter(r=>r.category===c).length),app=cats.reduce((x,y)=>x+y,0);
 let offset=0;const seg=counts.map((v,i)=>{const start=offset;offset+=n?v*100/n:0;return colors[i]+" "+start+"% "+offset+"%";});
 const donut='<div class="chart-layout"><div class="donut" style="background:'+(n?"conic-gradient("+seg.join(",")+")":"#e2e8e2")+'" role="img" aria-label="'+esc(SOURCE.map((s,i)=>s+": "+counts[i]).join(", "))+'"><div class="donut-center"><strong>'+n+'</strong><small>Failed tests</small></div></div><div class="legend">'+SOURCE.map((s,i)=>'<div class="legend-item"><span class="legend-dot" style="background:'+colors[i]+'"></span>'+s+'<strong>'+counts[i]+'</strong></div>').join("")+'</div></div>';
 return head("Testing overview","Monitor test execution, failure evidence and cases requiring review.",a("#test-reports","View all reports","button"),"Testing workspace")+notice("Demo workspace · All test results, diagnostic explanations and confidence scores use simulated data.")+'<div class="metrics-grid">'+metric("Total test runs",all,"Across 4 workflows","reports","blue")+metric("Passed tests",pass,pct(pass/all)+" pass rate","check")+metric("Failed tests",n,pct(n/all)+" of all executions","error","red")+metric("Awaiting review",pending(),"Pending or deferred diagnoses","review","amber")+'</div><div class="dashboard-grid">'+panel("Failure source distribution","BERT source predictions · sample results",body(donut))+panel("Application bug categories","Conditional bug-category predictions",body('<div class="distribution">'+CAT.map((c,i)=>bar(c,cats[i],app,["#298673","#a394c4","#6284b2"][i])).join("")+'</div><span class="categories-caption">'+app+' cases predicted as application bugs</span>'))+'</div>'+panel("Recent test runs","Execution history and diagnostic status",table(state.runs.slice(0,6)),a("#test-reports","All reports","","arrow"));
}
function reportList(diag){
 const rows=diag?failed():state.runs, mode=diag?"diagnosis":"runs";
 return head(diag?"Diagnostic reports":"Test reports",diag?"Inspect original failure predictions, confidence and evidence-linked explanations.":"Explore test executions, assertions and captured browser evidence.",exports(mode))+notice(diag?"Demo classifications and confidence scores are illustrative. Verify diagnoses against evidence.":"Reports contain fixture evidence; no live URL has been tested.")+'<div class="panel"><div class="toolbar"><div class="search-wrap">'+icon("search")+'<input id="report-search" type="search" aria-label="Search reports" placeholder="Search ID, workflow or URL"></div><select class="filter-select" id="report-filter" aria-label="Filter reports">'+opts(diag?SOURCE:["Passed","Failed"],"",diag?"All failure sources":"All outcomes")+'</select><select class="filter-select" id="secondary-filter" aria-label="Secondary filter">'+opts(diag?CAT:FLOWS,"",diag?"All bug categories":"All workflows")+'</select><span class="result-count" id="result-count">'+rows.length+' results</span></div><div id="report-table">'+table(rows,mode)+'</div></div>';
}
function filterReports(diag){
 const q=$("#report-search").value.toLowerCase().trim(),f=$("#report-filter").value,s=$("#secondary-filter").value;
 const rows=(diag?failed():state.runs).filter(r=>[r.id,r.name,r.workflow,r.url,r.source,r.category].join(" ").toLowerCase().includes(q)&&(!f||(diag?r.source:r.status)===f)&&(!s||(diag?r.category:r.workflow)===s));
 $("#report-table").innerHTML=table(rows,diag?"diagnosis":"runs");$("#result-count").textContent=rows.length+" results";
}
function newTest(){
 const steps=[["play","Authorized workflow","Choose a predefined path and authorized application."],["code","Capture evidence","Illustrative DOM, console, network and assertions."],["diagnostic","Classify the failure","Demo BERT and LLaMA diagnostic outputs."],["review","Inspect the report","Verify evidence and review the diagnosis."]];
 return head("Configure a new test","Set the authorized application and select a predefined workflow.","","Test configuration")+notice("Demo mode simulates execution from a local fixture. No live browser automation or AI inference takes place.")+'<div class="form-grid">'+panel("Test configuration","Required fields are marked with an asterisk.",'<form id="test-form" class="form-body"><div class="field"><label for="target-url">Target application URL *</label><input id="target-url" type="url" required value="https://demo.example.test"><p class="hint">Use an authorized HTTP or HTTPS URL.</p></div><div class="field"><label for="workflow">Predefined workflow *</label><select id="workflow">'+opts(FLOWS,FLOWS[0])+'</select><p class="hint">Select a controlled test path.</p></div><div class="field"><label for="scenario">Demo scenario *</label><select id="scenario"></select><p class="hint">Choose a sample passing or failing fixture.</p></div><label class="check-line"><input id="authorized" type="checkbox" required><span>I own this application or have explicit permission to test it.<span class="hint" style="display:block">Authorization is required before continuing.</span></span></label><p id="test-error" class="form-message" role="alert" hidden></p><div id="progress" class="run-progress" hidden><div class="progress-top"><span id="progress-label">Preparing simulation</span><span id="progress-number">0%</span></div><div class="progress-track"><div id="progress-fill" style="width:0%"></div></div></div><div class="form-actions"><button class="button primary" type="submit">'+icon("play")+' Simulate test</button>'+a("#overview","Cancel","button","")+'</div></form>')+panel("Execution workflow","How the proposed system processes a test.",body('<ol class="steps-list">'+steps.map(s=>'<li><span class="step-dot">'+icon(s[0])+'</span><div><h3>'+s[1]+'</h3><p>'+s[2]+'</p></div></li>').join("")+'</ol>'))+'</div>';
}
function setScenarios(){
 const flow=FLOWS.indexOf($("#workflow").value);
 $("#scenario").innerHTML='<option value="pass">Successful workflow</option>'+fixtures.map((s,i)=>s[0]===flow?'<option value="'+i+'">'+esc(s[1])+' (failure)</option>':"").join("");
}
function startTest(event){
 event.preventDefault();const form=event.currentTarget;let url;
 try{url=new URL($("#target-url").value);if(!["http:","https:"].includes(url.protocol)||url.username||url.password)throw Error();}
 catch{$("#test-error").textContent="Enter an HTTP or HTTPS URL without embedded credentials.";$("#test-error").hidden=false;return;}
 const f=$("#scenario").value,fixture=f==="pass"?passFixture(FLOWS.indexOf($("#workflow").value)):fixtures[Number(f)];
 const id="TR-"+(Math.max(1014,...state.runs.map(r=>Number(r.id.split("-")[1])))+1);
 // Backend integration point: POST authorized URL and workflow to Flask and retrieve execution results.
 const run=buildRun(id,fixture,url.href,new Date().toISOString(),0);
 form.querySelectorAll("button,input,select").forEach(e=>e.disabled=true);
 $("#test-error").hidden=true;$("#progress").hidden=false;
 let step=0;const start=performance.now(),stages=["Preparing simulation","Simulating browser workflow","Preparing sample evidence","Building demo report"];
 const timer=setInterval(()=>{
 if(!document.contains(form)){clearInterval(timer);return;}
 step++;$("#progress-label").textContent=stages[step-1];$("#progress-number").textContent=step*25+"%";$("#progress-fill").style.width=step*25+"%";
 if(step===4){clearInterval(timer);run.duration=(performance.now()-start)/1000;state.runs.unshift(run);save();setTimeout(()=>{if(document.contains(form)){TracePages.go("run/"+id);toast("Sample test report generated.");}},260);}
 },420);
}
const meta=items=>'<div class="detail-meta">'+items.map(([label,value])=>'<div><small>'+esc(label)+'</small><strong>'+value+'</strong></div>').join("")+'</div>';
function evidence(r){
 return '<div class="evidence-list">'+r.evidence.map((e,i)=>'<details class="evidence-item" id="ev-'+e.id+'"><summary>'+icon(["code","terminal","network","check"][i])+'<span>'+esc(e.type)+'</span>'+(!e.available?badge("Unavailable","pending"):"")+'<span class="evidence-id mono">'+e.id+'</span>'+icon("chevron-right")+'</summary><div class="evidence-content">'+(e.available?"Captured illustrative evidence":"Evidence unavailable in this sample")+'<pre>'+esc(e.value)+'</pre></div></details>').join("")+'</div>';
}
function runDetail(r){
 if(!r)return missing();
 return head("Test report "+r.id,r.name+" · "+r.url,exports("run",r.id),"Execution report")+'<div style="margin:-10px 0 18px">'+a("#test-reports","Back to test reports","button ghost","back")+'</div>'+notice("Sample execution report. Evidence reflects the selected fixture, with no active website access.")+meta([["Workflow",esc(r.workflow)],["Outcome",status(r)],["Date",date(r.date)],["Duration",r.duration.toFixed(1)+" s"]])+'<div class="detail-grid"><div class="stacked">'+panel("Workflow assertions","Structured pytest-style execution outcomes",body('<ul class="assertion-list"><li><span>Load configured application</span>'+badge(r.source==="Environment"?"Interrupted":"Passed",r.source==="Environment"?"pending":"pass")+'</li><li><span>'+esc(r.assertion)+'</span>'+status(r)+'</li></ul><p class="hint">'+esc(r.outcome)+'</p>'))+panel("Execution evidence","Open a record to inspect its contents.",body(evidence(r)))+'</div><div class="stacked">'+panel("Execution summary","Test outcome and next action",body('<h3>'+ (r.status==="Failed"?"Failure detected":"Workflow completed")+'</h3><p class="hint">'+esc(r.outcome)+'</p><div style="margin-top:18px">'+(r.status==="Failed"?a("#diagnosis/"+r.id,"View diagnostic report","button primary"):badge("No failure diagnosis required","pass"))+'</div>'))+'</div></div>';
}
function refs(r,indices){return '<div class="references">'+indices.map(i=>'<a class="evidence-link" href="#diagnosis/'+r.id+'?evidence='+r.evidence[i].id+'">'+r.evidence[i].id+'</a>').join(" ")+'</div>';}
function reviewForm(r){
 const v=state.reviews[r.id],decision=v?.decision||"Confirmed",source=v?.correctedSource||r.source;
 return '<form class="form-review" id="review-form">'+(v?'<div class="review-summary">Saved decision: '+esc(v.decision)+(v.correctedSource?" · "+esc(v.correctedSource):"")+(v.correctedCategory?" / "+esc(v.correctedCategory):"")+(v.note?'<br>'+esc(v.note):"")+'</div>':"")+'<p class="hint">Store a review decision separately from the original model prediction.</p><fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:650;font-size:13px;margin-bottom:9px">Review decision</legend><div class="radio-set">'+["Confirmed","Corrected","Deferred"].map(d=>'<label><input type="radio" name="decision" value="'+d+'"'+(decision===d?" checked":"")+'> '+d+'</label>').join("")+'</div></fieldset><div id="correction-fields" class="field"'+(decision==="Corrected"?"":" hidden")+'><label for="corrected-source">Corrected failure source</label><select id="corrected-source">'+opts(SOURCE,source)+'</select><div id="corrected-category-wrap" class="field"'+(source==="Application"?"":" hidden")+'><label for="corrected-category">Corrected bug category</label><select id="corrected-category">'+opts(CAT,v?.correctedCategory||r.category||CAT[0])+'</select></div></div><div class="field"><label for="review-note">Reviewer notes (optional)</label><textarea id="review-note" placeholder="Summarize your reasoning or missing evidence…">'+esc(v?.note||"")+'</textarea></div><button class="button primary" type="submit">'+icon("check")+' Save review decision</button></form>';
}
function diagnosis(r){
 if(!r||r.status!=="Failed")return missing();
 const scores='<div class="score-card">'+bar("BERT calibrated confidence (sample)",r.confidence,1,"#298673",pct(r.confidence))+bar("Relevant evidence completeness",r.completeness,1,"#6284b2",pct(r.completeness))+bar("Manual review priority",score(r),1,"#c18c42",score(r).toFixed(2))+'<p class="hint">Priority R = α(1 − confidence) + (1 − α)(1 − evidence), with α = '+state.alpha.toFixed(2)+'.</p></div>';
 const causes='<div class="cause-block"><h3>Possible cause</h3><p>'+esc(r.cause)+'</p>'+refs(r,[3,r.evidence[1].available?1:2])+'</div><div class="cause-block"><h3>Suggested investigation</h3><p>'+esc(r.step)+'</p>'+refs(r,[0,2])+'</div><div class="cause-block"><h3>Evidence limitations</h3><p>'+ (r.completeness<1?"The sample indicates missing or incomplete relevant evidence. Investigate the gaps before accepting a cause.":"All expected sample evidence types are available. Additional investigation may still be needed.")+'</p></div>';
 return head("Diagnosis "+r.id,r.name+" · "+r.workflow,exports("run",r.id),"Evidence-based diagnosis")+'<div style="display:flex;gap:8px;margin:-10px 0 18px;flex-wrap:wrap">'+a("#diagnostic-reports","Back to diagnostics","button ghost","back")+a("#run/"+r.id,"Execution report","button","reports")+a("#manual-review","Review queue","button","review")+'</div>'+notice("Illustrative BERT prediction and LLaMA-style explanation. Possible causes require human verification.")+meta([["Original failure source",esc(r.source)],["Original bug category",esc(r.category||"Not applicable")],["Classification confidence",pct(r.confidence)],["Review status",reviewBadge(r)]])+'<div class="detail-grid"><div class="stacked">'+panel("Evidence-linked possible causes","Sample LLaMA diagnostic report",body(causes))+panel("Supporting evidence","Records referenced by the explanation",body(evidence(r)))+'</div><div class="stacked">'+panel("Confidence and priority","Sample scores used for review selection",body(scores))+panel("Human review","Confirm, correct or defer this case",body(reviewForm(r)))+'</div></div>';
}
function initReview(r){
 const form=$("#review-form");if(!form)return;
 form.addEventListener("change",()=>{$("#correction-fields").hidden=form.querySelector('input[name="decision"]:checked').value!=="Corrected";$("#corrected-category-wrap").hidden=$("#corrected-source").value!=="Application";});
 form.addEventListener("submit",event=>{
 event.preventDefault();const decision=form.querySelector('input[name="decision"]:checked').value,source=$("#corrected-source").value;
 state.reviews[r.id]={decision,correctedSource:decision==="Corrected"?source:null,correctedCategory:decision==="Corrected"&&source==="Application"?$("#corrected-category").value:null,note:$("#review-note").value.trim(),timestamp:new Date().toISOString()};save();render(false);toast("Review decision saved. Original prediction retained.");
 });
}
function manualReview(){
 const rows=queue(),labels={evidence:"Confidence + evidence",confidence:"Lowest confidence",random:"Random selection"};
 return head("Confidence-guided review","Prioritize uncertain failures within a limited review budget.",exports("review"))+notice("Demonstration of review-selection strategies. Confidence, evidence and outcomes are illustrative.")+
 panel("Review selection","Configure the strategy and the fraction of failed cases to review.",'<div class="queue-config"><div class="field"><label for="strategy">Selection strategy</label><select id="strategy">'+Object.entries(labels).map(([v,l])=>'<option value="'+v+'"'+(v===state.strategy?" selected":"")+'>'+l+'</option>').join("")+'</select><p class="hint">Rank cases by the selected strategy.</p></div><div class="field"><label for="budget">Review budget</label><select id="budget">'+[10,20,30].map(v=>'<option value="'+v+'"'+(v===state.budget?" selected":"")+'>'+v+'% of failed cases</option>').join("")+'</select><p class="hint">Selected count = floor(N × budget).</p></div><div class="field"><label for="alpha">Confidence weight (α)</label><div class="range-row"><input id="alpha" type="range" min="0" max="1" step=".05" value="'+state.alpha+'"'+(state.strategy==="evidence"?"":" disabled")+'><strong class="mono" id="alpha-value">'+state.alpha.toFixed(2)+'</strong></div><span class="formula">R = α(1−C) + (1−α)(1−E)</span></div></div>')+'<div style="height:18px"></div><div class="review-banner"><div><h3>'+labels[state.strategy]+'</h3><p>'+rows.length+' of '+failed().length+' failed cases fall within the '+state.budget+'% review budget. Original predictions remain visible after review.</p></div><strong>'+rows.length+' / '+failed().length+'</strong></div>'+panel("Selected review queue",state.strategy==="evidence"?"Highest priority score first":state.strategy==="confidence"?"Lowest calibrated confidence first":"Seeded random selection",table(rows,"review"),state.strategy==="random"?'<button class="button compact" id="rerandomize">Randomize again</button>':"");
}
const missing=()=>head("Report unavailable","This case could not be found in local demo data.")+a("#overview","Return to overview","button primary","back");
function exportData(format,mode,id){
 const rows=mode==="run"?state.runs.filter(r=>r.id===id):mode==="review"?queue():mode==="diagnosis"?failed():state.runs;
 const records=rows.map(r=>({...r,review:state.reviews[r.id]||null,reviewPriority:r.status==="Failed"?Number(score(r).toFixed(4)):null}));
 const fields=["id","name","url","workflow","date","duration","status","source","category","confidence","completeness","assertion","outcome","evidence","cause","step","sample","reviewPriority","review"];
 function cell(v){let t=v===null||v===undefined?"":typeof v==="object"?JSON.stringify(v):String(v);if(/^[=+\-@\t\r]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"';}
 const data=format==="json"?JSON.stringify({demo:true,exportedAt:new Date().toISOString(),reviewConfiguration:{strategy:state.strategy,budget:state.budget,alpha:state.alpha},reports:records},null,2):[fields.join(","),...records.map(r=>fields.map(f=>cell(r[f])).join(","))].join("\r\n");
 const url=URL.createObjectURL(new Blob([data],{type:format==="json"?"application/json":"text/csv;charset=utf-8"}));const anchor=document.createElement("a");anchor.href=url;anchor.download="traceqa-"+(id||mode)+"."+format;document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast(format.toUpperCase()+" report exported.");
}
function render(scroll=true){
 const {route,id,query}=TracePages.current();
 const account=TraceAuth.current(),authRoute=route==="login"||route==="register";
 if(!account){storageKey=null;state=null;TraceAuth.show(route==="register"?"register":"login");if(!authRoute)TracePages.go("login", true);return;}
 if(authRoute){TracePages.go("overview", true);return;}
 TraceAuth.showWorkspace(account);loadWorkspace(account);
 const titles={overview:"Overview","new-test":"New test","test-reports":"Test reports","diagnostic-reports":"Diagnostic reports","manual-review":"Manual review",run:"Test reports",diagnosis:"Diagnostic reports"};
 const page=titles[route]?route:"overview",nav=page==="run"?"test-reports":page==="diagnosis"?"diagnostic-reports":page,r=state.runs.find(x=>x.id===id);
 document.querySelectorAll("[data-nav]").forEach(el=>{const active=el.dataset.nav===nav;el.classList.toggle("active",active);if(active)el.setAttribute("aria-current","page");else el.removeAttribute("aria-current");});
 $("#breadcrumb").textContent=titles[page];document.title=titles[page]+" | TraceQA";$("#nav-review-count").textContent=pending();
 const views={overview,"new-test":newTest,"test-reports":()=>reportList(false),"diagnostic-reports":()=>reportList(true),"manual-review":manualReview,run:()=>runDetail(r),diagnosis:()=>diagnosis(r)};
 $("#main").innerHTML="<section>"+views[page]()+"</section>";
 if(page==="new-test"){setScenarios();$("#workflow").addEventListener("change",setScenarios);$("#test-form").addEventListener("submit",startTest);}
 if(["test-reports","diagnostic-reports"].includes(page)){const diag=page==="diagnostic-reports";$("#report-search").addEventListener("input",()=>filterReports(diag));document.querySelectorAll(".filter-select").forEach(e=>e.addEventListener("change",()=>filterReports(diag)));}
 if(page==="manual-review"){
 $("#strategy").addEventListener("change",e=>{state.strategy=e.target.value;save();render(false);});$("#budget").addEventListener("change",e=>{state.budget=Number(e.target.value);save();render(false);});$("#alpha").addEventListener("input",e=>$("#alpha-value").textContent=Number(e.target.value).toFixed(2));$("#alpha").addEventListener("change",e=>{state.alpha=Number(e.target.value);save();render(false);});$("#rerandomize")?.addEventListener("click",()=>{state.seed=Math.floor(Math.random()*2147483647);save();render(false);});
 }
 if(page==="diagnosis"&&r)initReview(r);
 document.querySelectorAll("[data-export]").forEach(b=>b.addEventListener("click",()=>exportData(b.dataset.export,b.dataset.mode,b.dataset.id)));
 if(scroll)window.scrollTo(0,0);
 const ev=new URLSearchParams(query||"").get("evidence");if(ev){const target=document.getElementById("ev-"+ev);if(target){target.open=true;target.classList.add("highlight");target.scrollIntoView({block:"center"});}}
}
document.querySelectorAll("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon));
const sidebar=$("#sidebar"),menu=$(".menu-toggle");
menu.addEventListener("click",()=>{const open=sidebar.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});
window.addEventListener("hashchange",()=>{sidebar.classList.remove("open");menu.setAttribute("aria-expanded","false");render();});
document.querySelector("#skip-link").addEventListener("click",e=>{e.preventDefault();document.querySelector(e.currentTarget.getAttribute("href"))?.focus();});
render();

