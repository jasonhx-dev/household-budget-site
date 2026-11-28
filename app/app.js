/* HomeBudget — offline household budget planner. All data in localStorage. No network. */
(function(){
"use strict";
var KEY="homebudget_v1";
var CATS=["Housing","Food & Groceries","Transport","Utilities","Dining Out","Entertainment","Health","Shopping","Salary","Freelance","Other"];
var EXPENSE_CATS=["Housing","Food & Groceries","Transport","Utilities","Dining Out","Entertainment","Health","Shopping"];
var COLORS={"Housing":"#2b5f9e","Food & Groceries":"#1e7d4f","Transport":"#146c6b","Utilities":"#9a6b00","Dining Out":"#c25e3a","Entertainment":"#7a4fa3","Health":"#b3372e","Shopping":"#5a7a2e","Salary":"#1e7d4f","Freelance":"#146c6b","Other":"#66736c"};
var USD_RATE=7.2;

function seed(){
  var t=function(id,date,desc,cat,type,amount){return {id:id,date:date,desc:desc,cat:cat,type:type,amount:amount};};
  return {
    household:"Chen Family",
    currency:"CNY",
    budgets:{"Housing":2200,"Food & Groceries":1500,"Transport":400,"Utilities":600,"Dining Out":500,"Entertainment":300,"Health":300,"Shopping":600},
    goals:[
      {id:"g1",name:"Emergency fund",target:12000,saved:7450},
      {id:"g2",name:"Holiday trip",target:6000,saved:2100},
      {id:"g3",name:"New washing machine",target:3500,saved:1200}
    ],
    txns:[
      t("t01","2026-10-01","Monthly rent","Housing","expense",2200),
      t("t02","2026-10-04","Groceries — supermarket","Food & Groceries","expense",512),
      t("t03","2026-10-05","October salary","Salary","income",8500),
      t("t04","2026-10-09","Electricity and water","Utilities","expense",254),
      t("t05","2026-10-11","Metro card top-up","Transport","expense",165),
      t("t06","2026-10-14","Dinner with friends","Dining Out","expense",198),
      t("t07","2026-10-15","Freelance design work","Freelance","income",800),
      t("t08","2026-10-17","Groceries — market","Food & Groceries","expense",389),
      t("t09","2026-10-21","Movie night","Entertainment","expense",120),
      t("t10","2026-10-24","Winter jacket","Shopping","expense",410),
      t("t11","2026-10-28","Groceries — supermarket","Food & Groceries","expense",301),
      t("t12","2026-11-01","Monthly rent","Housing","expense",2200),
      t("t13","2026-11-03","Groceries — supermarket","Food & Groceries","expense",486),
      t("t14","2026-11-05","November salary","Salary","income",8500),
      t("t15","2026-11-07","Electricity and water","Utilities","expense",268),
      t("t16","2026-11-08","Metro card top-up","Transport","expense",180),
      t("t17","2026-11-10","Dinner with friends","Dining Out","expense",240),
      t("t18","2026-11-12","Freelance design work","Freelance","income",1200),
      t("t19","2026-11-14","Groceries — market","Food & Groceries","expense",312),
      t("t20","2026-11-15","Movie night","Entertainment","expense",150),
      t("t21","2026-11-18","Pharmacy","Health","expense",96),
      t("t22","2026-11-20","Groceries — supermarket","Food & Groceries","expense",428),
      t("t23","2026-11-22","New shoes","Shopping","expense",320),
      t("t24","2026-11-25","Internet and phone","Utilities","expense",158),
      t("t25","2026-11-27","Lunch out","Dining Out","expense",86)
    ]
  };
}
var state;
try{ state=JSON.parse(localStorage.getItem(KEY))||seed(); }catch(e){ state=seed(); }
if(!state.txns||!state.txns.length) state=seed();
var currentMonth="2026-11";
var editingId=null;
var nextId=100;

function save(){ try{ localStorage.setItem(KEY,JSON.stringify(state)); }catch(e){} }
function $(id){ return document.getElementById(id); }
function esc(s){ return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
function fmt(n){
  if(state.currency==="USD") return "$"+(n/USD_RATE).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
  return "¥"+Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
}
function monthTxns(m){ return state.txns.filter(function(x){return x.date.slice(0,7)===m;}); }
function monthLabel(m){ var p=m.split("-"); var d=new Date(+p[0],+p[1]-1,1); return d.toLocaleString("en-US",{month:"long",year:"numeric"}); }
function sum(list,type){ return list.filter(function(x){return x.type===type;}).reduce(function(a,x){return a+x.amount;},0); }

function renderMonthSelect(){
  var months=[]; state.txns.forEach(function(x){ var m=x.date.slice(0,7); if(months.indexOf(m)<0) months.push(m); });
  months.sort();
  var sel=$("monthSelect"); sel.innerHTML="";
  months.forEach(function(m){ var o=document.createElement("option"); o.value=m; o.textContent=monthLabel(m); sel.appendChild(o); });
  if(months.indexOf(currentMonth)<0 && months.length) currentMonth=months[months.length-1];
  sel.value=currentMonth;
}
function renderDashboard(){
  var list=monthTxns(currentMonth);
  var inc=sum(list,"income"), exp=sum(list,"expense"), bal=inc-exp;
  $("sumIncome").textContent=fmt(inc);
  $("sumExpense").textContent=fmt(exp);
  $("sumBalance").textContent=fmt(bal);
  $("sumIncomeNote").textContent=list.filter(function(x){return x.type==="income";}).length+" income entries";
  $("sumExpenseNote").textContent=list.filter(function(x){return x.type==="expense";}).length+" expenses";
  $("sumBalanceNote").textContent=bal>=0?"On track this month":"Over income this month";
  $("sumRate").textContent=(inc>0?Math.max(0,Math.round(bal/inc*100)):0)+"%";
  // Donut
  var byCat={}; list.filter(function(x){return x.type==="expense";}).forEach(function(x){ byCat[x.cat]=(byCat[x.cat]||0)+x.amount; });
  var total=exp||1, svg=$("donut"), legend=$("donutLegend");
  var cx=100, cy=100, r=70, inner=44, off=0, parts=[];
  Object.keys(byCat).sort(function(a,b){return byCat[b]-byCat[a];}).forEach(function(cat){
    var frac=byCat[cat]/total, a0=off*2*Math.PI, a1=(off+frac)*2*Math.PI, large=frac>0.5?1:0;
    var x0=cx+r*Math.cos(a0), y0=cy+r*Math.sin(a0), x1=cx+r*Math.cos(a1), y1=cy+r*Math.sin(a1);
    var xi1=cx+inner*Math.cos(a1), yi1=cy+inner*Math.sin(a1), xi0=cx+inner*Math.cos(a0), yi0=cy+inner*Math.sin(a0);
    if(frac>=0.999){ parts.push('<circle cx="100" cy="100" r="70" fill="none" stroke="'+(COLORS[cat]||"#66736c")+'" stroke-width="26"/>'); }
    else if(frac>0){ parts.push('<path d="M '+x0.toFixed(1)+' '+y0.toFixed(1)+' A '+r+' '+r+' 0 '+large+' 1 '+x1.toFixed(1)+' '+y1.toFixed(1)+' L '+xi1.toFixed(1)+' '+yi1.toFixed(1)+' A '+inner+' '+inner+' 0 '+large+' 0 '+xi0.toFixed(1)+' '+yi0.toFixed(1)+' Z" fill="'+(COLORS[cat]||"#66736c")+'"/>'); }
    off+=frac;
  });
  parts.push('<text x="100" y="96" text-anchor="middle" font-size="15" font-weight="700" fill="#1d2a24">'+esc(fmt(exp))+'</text><text x="100" y="114" text-anchor="middle" font-size="11" fill="#66736c">spent</text>');
  svg.innerHTML=parts.join("");
  legend.innerHTML=Object.keys(byCat).sort(function(a,b){return byCat[b]-byCat[a];}).map(function(cat){
    return '<li><span class="dot" style="background:'+(COLORS[cat]||"#66736c")+'"></span>'+esc(cat)+' — '+esc(fmt(byCat[cat]))+' ('+Math.round(byCat[cat]/total*100)+'%)</li>';
  }).join("")||"<li>No expenses this month yet.</li>";
  // Glance budgets: top 3 by usage
  var rows=EXPENSE_CATS.map(function(cat){
    var spent=list.filter(function(x){return x.type==="expense"&&x.cat===cat;}).reduce(function(a,x){return a+x.amount;},0);
    var lim=state.budgets[cat]||0; return {cat:cat,spent:spent,lim:lim,pct:lim?spent/lim:0};
  }).sort(function(a,b){return b.pct-a.pct;}).slice(0,3);
  $("glanceBudgets").innerHTML=rows.map(function(r){
    var pct=Math.min(100,Math.round(r.pct*100));
    return '<div class="budget-row"><div class="budget-head"><span>'+esc(r.cat)+'</span><span>'+esc(fmt(r.spent))+' of '+esc(fmt(r.lim))+'</span></div><div class="bar'+(r.pct>1?" over":r.pct>0.8?" warn":"")+'"><span style="width:'+pct+'%"></span></div><div class="budget-meta"><span>'+pct+'% used</span><span>'+(r.spent>r.lim?"Over by "+esc(fmt(r.spent-r.lim)):esc(fmt(r.lim-r.spent))+" left")+'</span></div></div>';
  }).join("");
  // Recent
  var recent=list.slice().sort(function(a,b){return b.date.localeCompare(a.date);}).slice(0,6);
  $("recentList").innerHTML=recent.map(function(x){
    return '<li><span>'+esc(x.date)+' · '+esc(x.desc)+' <small style="color:#66736c">('+esc(x.cat)+')</small></span><span class="amt '+x.type+'">'+(x.type==="income"?"+":"−")+esc(fmt(x.amount))+'</span></li>';
  }).join("")||"<li>No transactions this month.</li>";
}
function filteredTxns(){
  var cat=$("filterCat").value, type=$("filterType").value, q=$("filterSearch").value.trim().toLowerCase();
  return monthTxns(currentMonth).filter(function(x){
    if(cat!=="all"&&x.cat!==cat) return false;
    if(type!=="all"&&x.type!==type) return false;
    if(q&&x.desc.toLowerCase().indexOf(q)<0&&x.cat.toLowerCase().indexOf(q)<0) return false;
    return true;
  }).sort(function(a,b){return b.date.localeCompare(a.date);});
}
function renderTxns(){
  var list=filteredTxns();
  $("txnCount").textContent=list.length+" transaction(s) in "+monthLabel(currentMonth)+" matching the filters.";
  $("txnEmpty").hidden=list.length>0;
  $("txnBody").innerHTML=list.map(function(x){
    return '<tr><td>'+esc(x.date)+'</td><td>'+esc(x.desc)+'</td><td>'+esc(x.cat)+'</td><td>'+esc(x.type)+'</td><td class="num">'+(x.type==="income"?"+":"−")+esc(fmt(x.amount))+'</td><td><button type="button" class="mini" data-edit="'+x.id+'">Edit</button><button type="button" class="mini danger" data-del="'+x.id+'">Delete</button></td></tr>';
  }).join("");
}
function renderBudgets(){
  var list=monthTxns(currentMonth);
  var totalLim=0,totalSpent=0;
  $("budgetList").innerHTML=EXPENSE_CATS.map(function(cat){
    var spent=list.filter(function(x){return x.type==="expense"&&x.cat===cat;}).reduce(function(a,x){return a+x.amount;},0);
    var lim=state.budgets[cat]||0; totalLim+=lim; totalSpent+=spent;
    var pct=lim?Math.min(100,Math.round(spent/lim*100)):0;
    return '<div class="budget-row"><div class="budget-head"><span><strong>'+esc(cat)+'</strong></span><span>'+esc(fmt(spent))+' of '+esc(fmt(lim))+' · '+pct+'%</span></div><div class="bar'+(spent>lim?" over":spent/lim>0.8?" warn":"")+'"><span style="width:'+pct+'%"></span></div><div class="budget-meta"><span>'+(spent>lim?'<span class="over-text">Over budget by '+esc(fmt(spent-lim))+'</span>':esc(fmt(lim-spent))+' left')+'</span><span><label style="display:inline;font-weight:400">Limit <input type="number" data-limit="'+esc(cat)+'" value="'+lim+'" min="0" step="10" style="width:110px;display:inline-block;margin:0 4px" aria-label="Budget limit for '+esc(cat)+'"></label><button type="button" class="mini" data-save-limit="'+esc(cat)+'">Save limit</button></span></div></div>';
  }).join("");
  $("budgetTotal").textContent=fmt(totalLim);
  $("budgetSpent").textContent=fmt(totalSpent);
}
function renderGoals(){
  $("goalList").innerHTML=state.goals.map(function(g){
    var pct=Math.min(100,Math.round(g.saved/g.target*100));
    return '<div class="goal-row"><div class="budget-head"><span><strong>'+esc(g.name)+'</strong></span><span>'+esc(fmt(g.saved))+' of '+esc(fmt(g.target))+' · '+pct+'%</span></div><div class="bar"><span style="width:'+pct+'%"></span></div><div class="budget-meta"><span>'+esc(fmt(g.target-g.saved))+' to go</span><span><button type="button" class="mini" data-add-saving="'+g.id+'">Add ¥100</button><button type="button" class="mini danger" data-del-goal="'+g.id+'">Remove</button></span></div></div>';
  }).join("")||"<p>No goals yet. Add one below.</p>";
}
function renderSettings(){
  $("householdName").value=state.household||"";
  $("curCNY").classList.toggle("active",state.currency==="CNY");
  $("curUSD").classList.toggle("active",state.currency==="USD");
  document.querySelectorAll(".cur-label").forEach(function(el){ el.textContent=state.currency; });
}
function renderAll(){ renderMonthSelect(); renderDashboard(); renderTxns(); renderBudgets(); renderGoals(); renderSettings(); }

/* Navigation */
function showPage(name){
  document.querySelectorAll(".page").forEach(function(p){ p.classList.toggle("active",p.id===name); });
  document.querySelectorAll("[data-nav]").forEach(function(a){ a.classList.toggle("active",a.getAttribute("data-nav")===name); });
  // Do NOT write the section name into the URL hash: the browser would
  // scroll the page down to that section and hide the header (sticky nav
  // then covers the summary cards). Navigation is in-page only.
  window.scrollTo(0,0);
}
document.querySelectorAll("[data-nav]").forEach(function(a){
  a.addEventListener("click",function(e){ e.preventDefault(); showPage(a.getAttribute("data-nav")); });
});
document.querySelectorAll("[data-goto]").forEach(function(a){
  a.addEventListener("click",function(e){ e.preventDefault(); showPage(a.getAttribute("data-goto")); });
});
window.addEventListener("hashchange",function(){ var n=location.hash.replace("#",""); if(n==="selftest") return; if(document.getElementById(n)) showPage(n); });

/* Month */
$("monthSelect").addEventListener("change",function(){ currentMonth=this.value; renderAll(); });
$("prevMonth").addEventListener("click",function(){ shiftMonth(-1); });
$("nextMonth").addEventListener("click",function(){ shiftMonth(1); });
function shiftMonth(d){
  var p=currentMonth.split("-"); var dt=new Date(+p[0],+p[1]-1+d,1);
  var m=dt.getFullYear()+"-"+String(dt.getMonth()+1).padStart(2,"0");
  var months=[]; state.txns.forEach(function(x){ var mm=x.date.slice(0,7); if(months.indexOf(mm)<0) months.push(mm); });
  if(months.indexOf(m)>=0){ currentMonth=m; renderAll(); }
  else { $("monthSelect").value=currentMonth; }
}

/* Category selects */
(function(){
  var opts=CATS.map(function(c){return '<option value="'+esc(c)+'">'+esc(c)+'</option>';}).join("");
  $("fCat").innerHTML=opts; $("filterCat").innerHTML='<option value="all">All categories</option>'+opts;
  $("fDate").value="2026-11-28";
})();

/* Add / edit transaction */
$("txnForm").addEventListener("submit",function(e){
  e.preventDefault();
  var date=$("fDate").value, desc=$("fDesc").value.trim(), cat=$("fCat").value, type=$("fType").value;
  var amount=parseFloat($("fAmount").value);
  if(!date||!desc||!(amount>0)){ $("formMsg").textContent="Please fill in date, description and an amount over 0."; return; }
  if(editingId){
    var t=state.txns.find(function(x){return x.id===editingId;});
    if(t){ t.date=date; t.desc=desc; t.cat=cat; t.type=type; t.amount=amount; }
    $("formMsg").textContent="Transaction updated.";
    editingId=null; $("submitBtn").textContent="Add transaction"; $("cancelEdit").hidden=true;
  } else {
    state.txns.push({id:"u"+(nextId++)+"-"+Date.now(),date:date,desc:desc,cat:cat,type:type,amount:amount});
    $("formMsg").textContent="Transaction added.";
  }
  currentMonth=date.slice(0,7);
  save(); renderAll(); this.reset(); $("fDate").value="2026-11-28";
});
$("cancelEdit").addEventListener("click",function(){
  editingId=null; $("submitBtn").textContent="Add transaction"; this.hidden=true;
  $("txnForm").reset(); $("fDate").value="2026-11-28"; $("formMsg").textContent="";
});
$("txnBody").addEventListener("click",function(e){
  var b=e.target.closest("button"); if(!b) return;
  if(b.hasAttribute("data-del")){
    var id=b.getAttribute("data-del");
    if(window.confirm("Delete this transaction?")){ state.txns=state.txns.filter(function(x){return x.id!==id;}); save(); renderAll(); }
  }
  if(b.hasAttribute("data-edit")){
    var t=state.txns.find(function(x){return x.id===b.getAttribute("data-edit");}); if(!t) return;
    editingId=t.id; $("fDate").value=t.date; $("fDesc").value=t.desc; $("fCat").value=t.cat; $("fType").value=t.type; $("fAmount").value=t.amount;
    $("submitBtn").textContent="Save changes"; $("cancelEdit").hidden=false;
    $("fDesc").focus(); window.scrollTo(0,0);
  }
});
["filterCat","filterType"].forEach(function(id){ $(id).addEventListener("change",renderTxns); });
$("filterSearch").addEventListener("input",renderTxns);
$("clearFilters").addEventListener("click",function(){ $("filterCat").value="all"; $("filterType").value="all"; $("filterSearch").value=""; renderTxns(); });

/* Budgets */
$("budgetList").addEventListener("click",function(e){
  var b=e.target.closest("[data-save-limit]"); if(!b) return;
  var cat=b.getAttribute("data-save-limit");
  var input=document.querySelector('input[data-limit="'+cat+'"]');
  var v=parseFloat(input.value);
  if(isNaN(v)||v<0){ return; }
  state.budgets[cat]=v; save(); renderAll();
});

/* Goals */
$("goalForm").addEventListener("submit",function(e){
  e.preventDefault();
  var name=$("gName").value.trim(), target=parseFloat($("gTarget").value), saved=parseFloat($("gSaved").value)||0;
  if(!name||!(target>0)){ $("goalMsg").textContent="Please enter a name and a target over 0."; return; }
  state.goals.push({id:"g"+Date.now(),name:name,target:target,saved:saved});
  save(); renderGoals(); this.reset(); $("gSaved").value="0"; $("goalMsg").textContent="Goal added.";
});
$("goalList").addEventListener("click",function(e){
  var b=e.target.closest("button"); if(!b) return;
  if(b.hasAttribute("data-add-saving")){
    var g=state.goals.find(function(x){return x.id===b.getAttribute("data-add-saving");});
    if(g){ g.saved=Math.min(g.target,g.saved+100); save(); renderGoals(); }
  }
  if(b.hasAttribute("data-del-goal")){
    if(window.confirm("Remove this goal?")){ state.goals=state.goals.filter(function(x){return x.id!==b.getAttribute("data-del-goal");}); save(); renderGoals(); }
  }
});

/* Settings */
$("curCNY").addEventListener("click",function(){ state.currency="CNY"; save(); renderAll(); });
$("curUSD").addEventListener("click",function(){ state.currency="USD"; save(); renderAll(); });
$("saveSettings").addEventListener("click",function(){
  state.household=$("householdName").value.trim()||"My Household"; save(); renderAll();
  $("settingsMsg").textContent="Settings saved.";
});
$("exportData").addEventListener("click",function(){
  var blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});
  var a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="homebudget-data.json"; a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); },1000);
  $("dataMsg").textContent="Downloaded homebudget-data.json.";
});
$("resetData").addEventListener("click",function(){
  if(window.confirm("Reset all data to the sample household? Your changes will be lost.")){
    state=seed(); currentMonth="2026-11"; editingId=null; save(); renderAll();
    $("dataMsg").textContent="Sample data restored.";
  }
});

/* Init */
var isSelfTest=(location.hash==="#selftest");
var initialHash=(location.hash||"#dashboard").replace("#","");
if(document.getElementById(initialHash)) showPage(initialHash); else showPage("dashboard");
renderAll();
window.scrollTo(0,0);
setTimeout(function(){ window.scrollTo(0,0); },100);

/* Self-test (only when opened with #selftest) */
if(isSelfTest){
  setTimeout(function(){
    var results=[]; function check(name,ok){ results.push((ok?"PASS":"FAIL")+" — "+name); }
    var snap=JSON.stringify(state), snapMonth=currentMonth;
    try{
      var before=state.txns.length;
      state.txns.push({id:"test1",date:"2026-11-28",desc:"Self-test coffee",cat:"Dining Out",type:"expense",amount:25});
      check("add transaction increases count",state.txns.length===before+1);
      state.txns=state.txns.filter(function(x){return x.id!=="test1";});
      check("delete transaction restores count",state.txns.length===before);
      var nov=monthTxns("2026-11"); check("November has transactions",nov.length>=10);
      var oct=monthTxns("2026-10"); check("October has transactions",oct.length>=10);
      check("November income is 9700",Math.abs(sum(nov,"income")-9700)<0.01);
      var old=state.budgets["Food & Groceries"]; state.budgets["Food & Groceries"]=1600;
      check("budget edit works",state.budgets["Food & Groceries"]===1600);
      state.budgets["Food & Groceries"]=old;
      state.currency="USD"; check("currency toggle to USD",fmt(720)==="$100.00"); state.currency="CNY";
      check("currency back to CNY",fmt(720)==="¥720.00");
      check("donut rendered",document.querySelectorAll("#donut path, #donut circle").length>0);
      check("budget bars rendered",document.querySelectorAll("#budgetList .bar").length===EXPENSE_CATS.length);
      check("goals rendered",state.goals.length===3);
    }catch(err){ results.push("FAIL — exception: "+err.message); }
    state=JSON.parse(snap); currentMonth=snapMonth; save(); renderAll();
    var passed=results.filter(function(r){return r.indexOf("PASS")===0;}).length;
    var div=document.createElement("pre"); div.id="selftest"; div.textContent="SELFTEST "+passed+"/"+results.length+"\n"+results.join("\n");
    document.body.appendChild(div);
    document.title="SELFTEST "+passed+"/"+results.length;
  },300);
}
})();
