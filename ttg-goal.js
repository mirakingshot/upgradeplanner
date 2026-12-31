// Plan Ahead: levels, luck and a prep day in, weekly refining out. Ported from the TG Calendar Planner. First visit starts from what is saved there, and leaves that alone
(()=>{
const T=[20,50,100,130,160],MN=[1,2,3,3,3],AV=[1.45,2.15,3.18,3.435,3.71];
/* shitty luck: the TTG total that 75% of players reach or beat (average minus .6745 standard deviations). VR = variance of one refinement per tier, from the odds on the refinement page */
const VR=[0.4475,0.1275,0.2176,0.8958,2.1559],Z75=.6745;
const N=["Town Center","Embassy","Command Center","Infirmary","Barracks","Stable","Range","War Academy"];
// Each level is 5 upgrades. [TG, TTG] of each of upgrades 1-4, then [TG, TTG] of the 5th
const U={6:[[200,10,100,20],[50,2,25,5],[40,2,20,4],[40,2,20,4],[90,4,45,9],[90,4,45,9],[90,4,45,9],[90,4,45,9]],7:[[240,15,120,30],[60,3,30,7],[48,3,24,6],[48,3,24,6],[108,6,54,13],[108,6,54,13],[108,6,54,13],[108,6,54,13]],8:[[240,20,120,40],[60,5,30,10],[48,4,24,8],[48,4,24,8],[108,9,54,18],[108,9,54,18],[108,9,54,18],[108,9,54,18]]};
/* Prep weeks count from the Dec 21 unlock. The Nov 23 group is exactly 4 weeks earlier, so its prep days are the same. */
const START=new Date(2026,11,21),DAY=864e5,TOP=15;
const MS=["January","February","March","April","May","June","July","August","September","October","November","December"],DW=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const $=id=>document.getElementById(id),f=n=>Math.round(n).toLocaleString(),fm=d=>MS[d.getMonth()].slice(0,3)+" "+d.getDate(),iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const GI='<img class="gi" src="images/truegold.png" alt="">',TI='<img class="gi" src="images/temperedtruegold.png" alt="">';
/* levels are stored as upgrades done past TG5: 0 = TG5, 1 = TG5.1, 5 = TG6 ... 15 = TG8 */
const name=k=>"TG"+(5+Math.floor(k/5))+(k%5?"."+k%5:""),full=l=>(l-5)*5,lvl=k=>5+Math.floor(k/5);
/* table order: Infirmary last. Indexes stay the same so saved inputs keep working */
const ORD=[0,1,2,4,5,6,7,3];
let cur=N.map(()=>0),goal=N.map(()=>0),ST,sel=1,pd=0;
/* game days change at 00:00 UTC */
const today=()=>{const d=new Date();return new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())};
const dn=d=>Math.round((d-START)/DAY),dOf=n=>new Date(START.getFullYear(),START.getMonth(),START.getDate()+n);
const parse=s=>{const p=s.split("-");return p.length==3?new Date(+p[0],+p[1]-1,+p[2]):null};

/* prerequisites to finish level l: [building, level] */
const pre=(b,l)=>b==0?(l==7?[[1,6],[6,6]]:l==8?[[1,7],[5,7]]:[]):b==2?[[1,l],[0,l]]:[[0,l]];
const reqs=b=>{const r=[];for(let l=lvl(cur[b])+1;l<=lvl(goal[b]);l++)pre(b,l).forEach(([p,q])=>r.push([p,full(q),l]));return r};
function raise(){let ch=true;while(ch){ch=false;N.forEach((_,b)=>reqs(b).forEach(([p,k])=>{if(goal[p]<k){goal[p]=k;ch=true}}))}}
function lower(){let ch=true;while(ch){ch=false;N.forEach((_,b)=>{const x=reqs(b).find(([p,k])=>goal[p]<k);if(x){goal[b]=Math.max(cur[b],full(x[2]-1));ch=true}})}}
function cost(b){let tg=0,tt=0;for(let k=cur[b];k<goal[b];k++){const u=U[6+Math.floor(k/5)][b],i=k%5==4?2:0;tg+=u[i];tt+=u[i+1]}return{tg,tt}}
const needs=()=>N.reduce((q,_,b)=>{const c=cost(b);return{tg:q.tg+c.tg,tt:q.tt+c.tt}},{tg:0,tt:0});

/* tot refinements in a week: B on the first day, then 1 a day. u = already done that week, so prices carry on from there */
const wkN=(B,tot,u)=>{let tg=0,mn=0,av=0,vr=0;for(let i=1;i<=tot;i++){const t=Math.floor((u+i-1)/20);let p=T[t];if(i==1||i>B)p/=2;tg+=p;mn+=MN[t];av+=AV[t];vr+=VR[t]}return{tg,mn,av,vr}};
/* calendar weeks from the start day to the prep day; n = days refined that week */
function weeksTo(w){const s=dn(ST),end=w*7+pd,a=[];for(let m=s-(ST.getDay()+6)%7;m<=end;m+=7){const x=Math.max(m,s);a.push({s:x,n:Math.min(m+6,end)-x+1})}return a}
/* refinements left in the start week; only asked when the start day isn't a Monday */
const asks=()=>ST.getDay()!=1,leftOk=()=>{const v=$("lf").value;return!asks()||(v!==""&&Number.isInteger(+v)&&+v>=0&&+v<=100)},used=()=>asks()&&leftOk()?100-$("lf").value:0;
/* one week at batch B. A part-used start week only tops up to the same weekly level, so it doesn't pay for the pricier tiers, and never goes past what is left */
function seg(B,x){const left=100-x.u,b=B?Math.min(Math.max(B-x.u,Math.min(1,left)),Math.max(left-x.n+1,Math.min(1,left))):0,tot=b?Math.min(b+x.n-1,left):0;return{b,tot,r:wkN(b,tot,x.u)}}
const cnt=(x,dd)=>dd==x.s?x.B:x.B+dd-x.s<=x.tot?1:0;
const wkTxt=x=>{const k=x.tot-x.B;return!x.tot?"No refinements left":DW[dOf(x.s).getDay()]+" ×"+x.B+(k>0?", then 1 a day"+(k<x.n-1?" for "+k+(k>1?" days":" day"):""):"")};
/* smallest equal weekly batch (up to x94) that reaches the TTG; if x94 is short, the last week can use the rest of its 100 */
function solve(w){const m=$("mode").value,n=needs(),need=Math.max(0,n.tt-(+$("tt").value||0)),W=weeksTo(w).map((x,i)=>Object.assign(x,{u:i?0:used()})),last=W[W.length-1],out={m,n,need,W,ok:true};
const sum=(rs,k)=>rs.reduce((q,r)=>q+r[k],0),shT=rs=>Math.max(sum(rs,"mn"),sum(rs,"av")-Z75*Math.sqrt(sum(rs,"vr"))),tot=(B,Y)=>{const rs=W.map(x=>seg(x==last?Y:B,x).r);return m=="sh"?shT(rs):sum(rs,m)},fin=(B,Y,ok)=>{W.forEach(x=>{const g=seg(x==last?Y:B,x);x.B=g.b;x.tot=g.tot;x.r=g.r});const rs=W.map(x=>x.r),av=sum(rs,"av"),vr=sum(rs,"vr"),short=av-shT(rs);rs.forEach(r=>r.sh=r.av-(vr?short*r.vr/vr:0));/* shared out so the weeks add up to the total */return Object.assign(out,{B,Y,ok,rt:W.reduce((q,x)=>q+x.r.tg,0),got:B?tot(B,Y):0})};
if(!need)return fin(0,0,true);
for(let B=1;B<=94;B++)if(tot(B,B)>=need-1e-9)return fin(B,B,true);
const mx=101-last.n;for(let Y=95;Y<=mx;Y++)if(tot(94,Y)>=need-1e-9)return fin(94,Y,true);
return fin(94,mx,false)}
const firstPrep=()=>{let w=1;while(w*7+pd<dn(ST))w+=4;return w};

function table(){const opt=(v,from,mixed)=>(mixed?'<option value="" selected>Mixed</option>':'')+Array.from({length:TOP+1-from},(_,i)=>i+from).map(k=>'<option value="'+k+'"'+(!mixed&&k==v?" selected":"")+'>'+name(k)+'</option>').join("");
const clr=(k,n,on)=>'<button class="clr" data-clr="'+k+'" aria-label="Reset goal, '+n+'" title="Reset goal"'+(on?"":" disabled")+'>×</button>';
const same=a=>a.every(x=>x==a[0]),n=needs();
let h='<tr><th>Building</th><th>Current</th><th>Goal</th><th>'+GI+'TG</th><th>'+TI+'TTG</th></tr><tr class="setall"><td>Set all buildings</td><td data-l="Current"><select data-cur="all" aria-label="Current level, all buildings">'+opt(cur[0],0,!same(cur))+'</select></td><td data-l="Goal"><span class="gl-c"><select data-goal="all" aria-label="Goal level, all buildings">'+opt(goal[0],Math.min(...cur),!same(goal))+'</select>'+clr("all","all buildings",goal.some((g,b)=>g>cur[b]))+'</span></td><td></td><td></td></tr>';
const GRP={0:"General",4:"Troops",7:"Other"};/* sub header before the first building of each group */
ORD.forEach(b=>{const x=N[b],c=cost(b);if(GRP[b])h+='<tr class="grp"><th colspan="5">'+GRP[b]+'</th></tr>';h+='<tr'+(goal[b]>cur[b]?' class="up"':'')+'><td>'+x+'</td><td data-l="Current"><select data-cur="'+b+'" aria-label="'+x+' current level">'+opt(cur[b],0)+'</select></td><td data-l="Goal"><span class="gl-c"><select data-goal="'+b+'" aria-label="'+x+' goal level">'+opt(goal[b],cur[b])+'</select>'+clr(b,x,goal[b]>cur[b])+'</span></td><td class="tg" data-l="TG">'+f(c.tg)+'</td><td class="tt" data-l="TTG">'+f(c.tt)+'</td></tr>'});
$("bt").innerHTML=h+'<tr class="sum"><td>Total for upgrades</td><td></td><td></td><td data-l="TG">'+f(n.tg)+'</td><td data-l="TTG">'+f(n.tt)+'</td></tr>'}
/* phones: the same levels as a tap to edit list. open1 = the building that's open, or "all" */
let open1=null;const CHV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
function list(){const n=needs(),same=a=>a.every(x=>x==a[0]),fil=b=>goal[b]>cur[b];
const ctl=(w,k,label,v,lo,who)=>{const mix=v==null;return'<div class="ml-s'+(w=="g"?" know-only":"")+'"><span>'+label+'</span><button data-st="'+w+',-1,'+k+'" aria-label="Lower '+who+'"'+(mix||v<=lo?" disabled":"")+'>−</button><select data-l'+w+'="'+k+'" aria-label="'+who+'"'+(w=="g"&&!mix&&k!="all"&&fil(k)?' class="up"':"")+'>'+(mix?'<option value="" selected>Mixed</option>':"")+Array.from({length:TOP+1-lo},(_,i)=>i+lo).map(x=>'<option value="'+x+'"'+(x===v?" selected":"")+'>'+name(x)+'</option>').join("")+'</select><button data-st="'+w+',1,'+k+'" aria-label="Raise '+who+'"'+(mix||v>=TOP?" disabled":"")+'>+</button></div>'};
const row=(k,label,sum,body)=>'<div data-row="'+k+'"'+(k=="all"?' class="all"':"")+'><button class="ml-r" data-op="'+k+'" aria-expanded="'+(open1===k)+'">'+label+'<span>'+sum+'</span>'+CHV+'</button>'+(open1===k?'<div class="ml-e">'+body()+'</div>':"")+'</div>';
const clr=(k,on)=>on?'<button data-lx="'+k+'">'+(k=="all"?"Clear all goals":"Clear goal")+'</button>':"";
let h=row("all","Set all buildings","",()=>ctl("c","all","Current",same(cur)?cur[0]:null,0,"current level, all buildings")+ctl("g","all","Goal",same(goal)?goal[0]:null,Math.min(...cur),"goal level, all buildings")+(n.tg?'<div class="ml-c know-only"><span></span>'+clr("all",true)+'</div>':""));
const GRP={0:"General",4:"Troops",7:"Other"};
ORD.forEach(b=>{const c=cost(b);if(GRP[b])h+='<h3 class="sh">'+GRP[b]+'</h3>';h+=row(b,N[b],name(cur[b])+'<i class="know-only">'+(fil(b)?' → <b>'+name(goal[b])+'</b>':cur[b]==TOP?", done":"")+'</i>',()=>ctl("c",b,"Current",cur[b],0,N[b]+" current level")+(cur[b]<TOP?ctl("g",b,"Goal",goal[b],cur[b],N[b]+" goal level"):"")+(fil(b)?'<div class="ml-c know-only"><span>Costs '+f(c.tg)+' TG + '+f(c.tt)+' TTG</span>'+clr(b,true)+'</div>':""))});
$("ml").innerHTML=h+'<div class="ml-t know-only"><span>Total for upgrades</span><span>'+f(n.tg)+' TG + '+f(n.tt)+' TTG</span></div>'}
/* say which other goals moved because of prerequisites */
function others(ids,was){const o=N.map((x,b)=>!ids.includes(b)&&goal[b]!=was[b]?x+" to "+name(goal[b]):"").filter(Boolean);$("auto").textContent=o.length?"Goals changed to match the prerequisites: "+o.join(", ")+".":""}
/* x: goal back to current, or to the lowest level the other goals still need, with a short message saying why */
let tmr;function flash(b){const by=ORD.filter(x=>x!=b&&reqs(x).some(([p,k])=>p==b&&k==goal[b])).map(x=>name(goal[x])+" "+N[x]),t=$("toast");
t.textContent=N[b]+" must be upgraded to "+name(goal[b])+" for your "+(by.length>1?by.slice(0,-1).join(", ")+" and "+by[by.length-1]+" goals":by[0]+" goal")+".";
t.classList.add("on");clearTimeout(tmr);tmr=setTimeout(()=>t.classList.remove("on"),5000);$("bt").querySelector('[data-goal="'+b+'"]').closest("tr").classList.add("hit");$("ml").querySelector('[data-row="'+b+'"]').classList.add("hit")}
function clearGoal(k){(k=="all"?N.map((_,b)=>b):[+k]).forEach(b=>goal[b]=cur[b]);raise();$("auto").textContent="";$("toast").classList.remove("on");render();if(k!="all"&&goal[k]>cur[k])flash(+k)}
$("bt").onclick=e=>{const c=e.target.closest("[data-clr]");if(!c)return;clearGoal(c.dataset.clr);$("bt").querySelector('[data-goal="'+c.dataset.clr+'"]').focus()};
function setLevel(isC,k,v){const ids=k=="all"?N.map((_,b)=>b):[+k],was=[...goal];
if(isC){ids.forEach(b=>{cur[b]=v;goal[b]=Math.max(goal[b],v)});raise();if(help()&&picked!=null){usePick(picked);if(needs().tg)sel=earliest().w;else picked=null}}
else{const down=ids.length==1&&v<goal[ids[0]];ids.forEach(b=>goal[b]=Math.max(cur[b],v));down?lower():raise()}
others(ids,was);render()}
$("bt").onchange=e=>{const s=e.target,isC=s.dataset.cur!==undefined,k=isC?s.dataset.cur:s.dataset.goal;if(s.value==="")return;setLevel(isC,k,+s.value);$("bt").querySelector(isC?'[data-cur="'+k+'"]':'[data-goal="'+k+'"]').focus()};
const back=(...q)=>{const e=q.map(x=>$("ml").querySelector(x)).find(x=>x&&!x.disabled);if(e)e.focus({preventScroll:true})};
$("ml").onchange=e=>{const s=e.target,isC=s.dataset.lc!==undefined,k=isC?s.dataset.lc:s.dataset.lg;if(s.value==="")return;setLevel(isC,k,+s.value);back('[data-l'+(isC?"c":"g")+'="'+k+'"]','[data-op="'+k+'"]')};
$("ml").onclick=e=>{const o=e.target.closest("[data-op]"),t=e.target.closest("[data-st]"),x=e.target.closest("[data-lx]");
if(o){const k=o.dataset.op=="all"?"all":+o.dataset.op;open1=open1===k?null:k;list();back('[data-op="'+k+'"]')}
if(t){const[w,d,k]=t.dataset.st.split(","),a=w=="c"?cur:goal;setLevel(w=="c",k,a[k=="all"?0:+k]+ +d);back('[data-st="'+t.dataset.st+'"]','[data-l'+w+'="'+k+'"]','[data-op="'+k+'"]')}
if(x){clearGoal(x.dataset.lx);back('[data-op="'+x.dataset.lx+'"]')}};

/* the goal date list: each prep week is a row (Mon-Sun), and the weeks between them fold up */
const costLine=q=>'<div class="gwc'+(q.ok?'"><b>'+GI+'≈ '+f(q.rt+q.n.tg)+' TG total</b><span>'+TI+f(q.n.tt)+' TTG + '+GI+f(q.n.tg)+' TG for upgrades</span>':' no">Too soon to reach this goal')+'</div>';
const opened=new Set();let more=4;
function days(w,p){const s=dn(ST),end=sel*7+pd;let h="";
for(let i=0;i<7;i++){const dd=w*7+i,dt=dOf(dd),ok=dd>=s&&w>=1&&w%4==1&&i==pd,inP=dd>=s&&dd<=end,wk=inP&&p.W.find(x=>dd>=x.s&&dd<x.s+x.n),c=wk&&p.B?cnt(wk,dd):0;
let k="c",lb=[];if(inP)k+=" in";if(dd==s){k+=" a st";lb.push("Start")}if(dd==end){k+=" z sel";lb.push("Goal date")}if(i==0)k+=" rs";if(i==6)k+=" re";if(dd<s)k+=" off";if(ok){k+=" pk";if(dd!=end)lb.push("Prep day")}if(c)lb.push(c+" refinement"+(c>1?"s":""));
const tl=fm(dt)+(lb.length?": "+lb.join(", "):""),body='<span class="n">'+(i==0||dt.getDate()==1?"<small>"+MS[dt.getMonth()].slice(0,3)+"</small>":"")+dt.getDate()+'</span><i class="m">'+(c?"×"+c:"")+'</i>';
h+='<div class="'+k+'" title="'+tl+'">'+body+'</div>'}return h}
function cal(p){const HD=[1,2,3,4,5,6,0].map(i=>"<b>"+DW[i]+"</b>").join(""),grid=c=>'<div class="cal">'+HD+c+'</div>',tile=d=>'<i class="dtl"><small>'+MS[d.getMonth()].slice(0,3)+'</small>'+d.getDate()+'</i>',long=d=>DW[d.getDay()]+", "+MS[d.getMonth()]+" "+d.getDate()+", "+d.getFullYear();
const fold=(a,b)=>{if(b<a)return"";let c="";for(let w=a;w<=b;w++)c+=days(w,p);return'<details class="btw" data-f="'+a+'"'+(opened.has(a)?" open":"")+'><summary>'+(b-a+1)+(b>a?" weeks":" week")+' in between<span>'+fm(dOf(a*7))+" – "+fm(dOf(b*7+6))+'</span><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></summary>'+grid(c)+'</details>'};
const card=w=>{const d=dOf(w*7+pd),on=w==sel,q=solve(w),n=q.W.length;return'<div class="gw'+(on?" on":"")+'" data-w="'+w+'"><button class="gwh" aria-pressed="'+on+'">'+tile(d)+'<span><b>'+long(d)+'</b><small>'+n+(n==1?" week":" weeks")+' of refining</small></span><em>'+(on?"Your goal":"Pick")+'</em></button>'+costLine(q)+grid(days(w,p))+'</div>'};
const ws=Math.floor(dn(ST)/7),fp=firstPrep(),last=Math.max(sel,fp+4*(more-1));
let h='<div class="stw"><div class="gwh">'+tile(ST)+'<span><small>You start refining</small><b>'+long(ST)+'</b></span></div>'+(ws<fp?grid(days(ws,p)):"")+'</div>'+fold(ws+1,fp-1)+'<h3 class="pk-h">Pick the prep week you want to finish in</h3>';
for(let w=fp;w<=last;w+=4)h+=(w>fp?fold(w-3,w-1):"")+card(w);
$("cal").innerHTML=h+(last<fp+48?'<button class="bk more" data-more>Show later prep weeks</button>':"")}
$("cal").addEventListener("toggle",e=>{const f=+e.target.dataset.f;e.target.open?opened.add(f):opened.delete(f)},true);

/* message when the date is too soon, with the earliest prep day that works */
function tooSoon(p){const end=dOf(sel*7+pd);let w=sel+4;while(w<sel+400&&!solve(w).ok)w+=4;const e=dOf(w*7+pd);
return'<p class="warn" style="margin-top:0">This goal can’t be reached by '+fm(end)+'. Refining as much as the weekly limit allows gets about '+f(p.got)+' of the '+f(p.need)+' TTG you still need.</p>'+(solve(w).ok?'<button class="cta" data-go="'+w+'">Use '+fm(e)+", "+e.getFullYear()+', the earliest prep day that works</button>':'')}
const still=p=>f(Math.max(0,p.rt+p.n.tg-(+$("tgh").value||0)));

/* "hold my hand": ready-made goals, [name, level, buildings]. Prerequisites are added by raise(). */
const PICKS=[["TG6 Town Center + troops",6,[0,4,5,6]],["TG7 Town Center + troops",7,[0,4,5,6]],["TG7 Town Center, troops + Command Center",7,[0,2,4,5,6]],["TG8 Town Center + Barracks",8,[0,4]],["TG8 Town Center + troops",8,[0,4,5,6]],["TG8 Town Center, troops + Command Center",8,[0,2,4,5,6]],["Everything to TG8",8,[0,1,2,3,4,5,6,7]]];
let how="know",picked=null;
function usePick(i){goal=[...cur];PICKS[i][2].forEach(b=>goal[b]=Math.max(cur[b],full(PICKS[i][1])));raise()}
const earliest=()=>{let w=firstPrep(),q=solve(w);while(!q.ok&&w<400){w+=4;q=solve(w)}return{w,q}};
/* name a goal by what is left: finished buildings are never mentioned */
function pickName([t,l,bs]){const left=ORD.filter(b=>bs.includes(b)&&cur[b]<full(l));if(left.length==bs.length)return t;if(bs.length==N.length&&left.length>3)return"Everything else to TG"+l;
const tr=[4,5,6].every(b=>left.includes(b)),n=left.filter(b=>!tr||b<4||b>6).map(b=>N[b]);if(tr)n.push("Troops");return(n.length>1?n.slice(0,-1).join(", ")+" + "+n[n.length-1]:n[0])+" to TG"+l}
function picks(){const keep=goal,seen=new Set();let mine="";if(picked!=null){usePick(picked);mine=goal.join()}$("picks").innerHTML=PICKS.map((P,i)=>{usePick(i);const bs=P[2],t=pickName(P),n=needs(),id=goal.join(),on=id==mine;if(seen.has(id))return"";seen.add(id);
if(!n.tg)return"";
const{w,q}=earliest(),d=dOf(w*7+pd),also=ORD.filter(b=>!bs.includes(b)&&goal[b]>cur[b]).map(b=>N[b]+" "+name(goal[b]));
return'<button class="pick" data-pick="'+i+'" aria-pressed="'+on+'"><span class="gwh"><span><b>'+t+'</b><small>Earliest: '+DW[d.getDay()]+", "+fm(d)+", "+d.getFullYear()+(also.length?" · Also needs "+also.join(", "):"")+'</small></span><em>'+(on?"Your goal":"Pick")+'</em></span>'+costLine(q)+'</button>'}).join("")||'<p class="note" style="margin:0"><b>You’ve already reached every goal here.</b> All your buildings are at TG8.</p>';goal=keep}
$("picks").onclick=e=>{const b=e.target.closest("[data-pick]");if(!b)return;picked=+b.dataset.pick;usePick(picked);sel=earliest().w;render();$("picks").querySelector('[data-pick="'+picked+'"]').focus()};

/* steps: 0 is the opening choice. 1 is the TG and TTG they have. The guided path has one more, the ready-made goals, after the start date */
let at=0;const help=()=>how=="help",FLOW={know:["s0","sa","s1","sl","s2","s3","s4"],help:["s0","sa","s1","sl","s2","s2h","s3","s4"]},sec=n=>$(FLOW[how][n]),SN={know:["TG/TTG","Levels","Luck","Start","Goal date","Your plan"],help:["TG/TTG","Levels","Luck","Start","Goal","Goal date","Your plan"]};
const ready=n=>{const id=FLOW[how][n],up=needs().tg>0,st=!$("sdw").textContent&&leftOk();return!id?false:id=="s0"||id=="sa"||id=="s1"||(id=="sl"||id=="s2"?help()||up:id=="s2h"?st:st&&up&&(!help()||picked!=null))};
/* guided: a new luck setting, start date, refinements left or TTG can move the earliest day that works */
const repick=()=>{if(help()&&picked!=null&&needs().tg)sel=earliest().w};
function steps(){if(help())picks();document.querySelector(".wiz").classList.toggle("help",help());$("h1t").textContent=help()?"Where are you now?":"Current and goal levels";const lk=$("mode").value;document.querySelectorAll("[data-lk]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.lk==lk));$("lkt").textContent={av:"average luck",sh:"shitty luck",mn:"the guaranteed minimum TTG"}[lk];$("s2").querySelector(".cta").textContent=help()?"Next: pick a goal":"Next: goal date";FLOW[how].forEach((k,i)=>{const b=$(k).querySelector("h2>.step");if(b)b.textContent=i});
document.querySelectorAll("[data-step]").forEach(b=>b.disabled=!ready(+b.dataset.step));document.querySelectorAll("[data-rel]").forEach(b=>b.disabled=!ready(at+ +b.dataset.rel));$("need").hidden=ready(3);$("lfw").hidden=!asks();$("lf").setAttribute("aria-invalid",$("lf").value!==""&&!leftOk());$("steps").hidden=!at;
[...$("steps").children].forEach((li,i)=>{li.className=i+1<at?"done":i+1==at?"now":"";li.hidden=!SN[how][i];const b=li.firstChild;b.lastChild.textContent=SN[how][i]||"";i+1==at?b.setAttribute("aria-current","step"):b.removeAttribute("aria-current")});
["s0","sa","s1","sl","s2","s2h","s3","s4"].forEach(k=>$(k).hidden=$(k)!=sec(at))}
function goTo(n){at=n;steps();(n?$("steps"):$("s0")).scrollIntoView();const h=sec(n).querySelector("h2");h.tabIndex=-1;h.focus({preventScroll:true})}
document.querySelector(".wiz").addEventListener("click",e=>{const hw=e.target.closest("[data-how]");if(hw){how=hw.dataset.how;picked=null;
render();goTo(1);return}
const rl=e.target.closest("[data-rel]");if(rl){if(ready(at+ +rl.dataset.rel))goTo(at+ +rl.dataset.rel);return}
const b=e.target.closest("[data-step]");if(b&&ready(+b.dataset.step)){goTo(+b.dataset.step);return}
const g=e.target.closest("[data-go]");if(g){sel=+g.dataset.go;render()}});

/* calendar summary: every month from the start day to the goal day */
function months(p){const s=dn(ST),end=sel*7+pd,E=dOf(end),blank='<div class="c x"></div>';let out="";
for(let y=ST.getFullYear(),m=ST.getMonth();y*12+m<=E.getFullYear()*12+E.getMonth();m==11?(m=0,y++):m++){const pad=(new Date(y,m,1).getDay()+6)%7,nd=new Date(y,m+1,0).getDate();let h=[1,2,3,4,5,6,0].map(i=>"<b>"+DW[i][0]+"</b>").join("")+blank.repeat(pad);
for(let d=1;d<=nd;d++){const dt=new Date(y,m,d),dd=dn(dt),i=(dt.getDay()+6)%7,inP=p.B&&dd>=s&&dd<=end,wk=inP&&p.W.find(x=>dd>=x.s&&dd<x.s+x.n),c=wk?cnt(wk,dd):0;
let k="c",t="";if(inP)k+=" in";if(p.B&&dd==s){k+=" a st";t="Start"}if(dd==end){k+=" z sel";t="Goal day"}if(i==0||d==1)k+=" rs";if(i==6||d==nd)k+=" re";if(dd<s||dd>end)k+=" off";
h+='<div class="'+k+'" title="'+fm(dt)+(t?": "+t:"")+(c?(t?", ":": ")+c+" refinement"+(c>1?"s":""):"")+'"><span class="n">'+d+'</span><i class="m">'+(c?"×"+c:"")+'</i></div>'}
out+='<div class="mo"><h3>'+MS[m]+" "+y+'</h3><div class="cal">'+h+'</div></div>'}
return'<div class="mos">'+out+'</div><div class="legend mol">'+(p.B?'<span><i class="lg-rl"></i>Start: '+fm(ST)+'</span>':"")+'<span><i class="lg-pr"></i>Goal: '+fm(E)+'</span>'+(p.B?'<span><i class="lg-in"></i>Refining days</span><span><i class="lg-q">×N</i>Refinements that day</span>':"")+'</div>'}
function results(p){const end=dOf(sel*7+pd),R=$("res"),any=p.n.tg>0;$("weeks").hidden=!any||!p.B;
if(!any){R.innerHTML='<h2>Your plan</h2><p class="note" style="margin:0">Set a goal level above your current level to see what it takes.</p>';return}
/* "still needed" takes off what they have; the tiles below it are the full cost */
const one=p.W.length==1,part=(ic,label,v)=>'<div><span>'+ic+label+'</span><b>'+v+'</b></div>',tile=(x,c)=>'<div class="tl'+(c||"")+'">'+x+'</div>';
let h='<h2>Your '+p.W.length+' Week Plan for '+fm(end)+", "+end.getFullYear()+'</h2>';
if(!p.ok){R.innerHTML=h+tooSoon(p);$("weeks").hidden=true;return}
/* building changes beside the calendar, same look as the planner's quick summary */
const bch='<div class="sm-p"><h3><i class="pp">Prep day</i><span>'+DW[end.getDay()]+", "+fm(end)+", "+end.getFullYear()+'</span></h3><ul class="sm-l">'+ORD.filter(b=>goal[b]>cur[b]).map(b=>'<li><span>'+N[b]+'</span><span><small>'+name(cur[b])+' → </small><b class="sm-lv">'+name(goal[b])+'</b></span></li>').join("")+'</ul></div>';
h+='<div class="plg"><div>'+months(p)+'</div>'+bch+'</div><h3 class="sh">Still Needed:</h3>'+tile(part(GI,"TG still needed",still(p))+part(TI,"TTG still needed",f(p.need))," wide")+'<h3 class="sh">Total Summary:</h3><div class="tls">'+tile(part(GI,"TG needed in total",f(p.rt+p.n.tg))+'<p><span>For refining <b>'+f(p.rt)+'</b></span><span>For upgrades <b>'+f(p.n.tg)+'</b></span></p>')+tile(part(TI,"TTG needed for upgrades",f(p.n.tt)))+tile(part("",p.B?(one?"Refinements on "+fm(ST):"Refinements each Monday"):"Refinements needed",p.B?"×"+(one?p.W[0].B:p.B):"None"))+'</div>';
if(p.B&&p.W.length>1&&p.W[0].u)h+='<p class="note"><b>This week:</b> '+wkTxt(p.W[0])+". You’ve already done "+p.W[0].u+", so the plan only tops this week up.</p>";
if(p.Y>p.B&&p.W.length>1)h+='<p class="note"><b>Heads up:</b> ×94 isn’t quite enough, so the last week starts with ×'+p.Y+'.</p>';
if(!p.B)h+='<p class="note">You already have enough TTG, so you only need the TG for the upgrades.</p>';R.innerHTML=h}
/* one block per week: what it costs, its calendar days with the refinements under them, and the running TTG */
function weekTable(p){let run=+$("tt").value||0,h="";const s0=dn(ST),end=sel*7+pd,sg=p.m=="mn"?"≥ ":"≈ ";
p.W.forEach((x,i)=>{const g=x.r[p.m],mon=x.s-(dOf(x.s).getDay()+6)%7;run+=g;let c=i?"":[1,2,3,4,5,6,0].map(k=>"<b>"+DW[k]+"</b>").join("");
for(let k=0;k<7;k++){const dd=mon+k,d=dOf(dd),inW=dd>=x.s&&dd<x.s+x.n,q=inW?cnt(x,dd):0,t=dd==s0?"Start":dd==end?"Goal day":"";
c+='<div class="c'+(inW?" in":" off")+(dd==s0?" a st":"")+(dd==end?" z sel":"")+(k==0?" rs":"")+(k==6?" re":"")+'" title="'+fm(d)+(t?": "+t:"")+(q?(t?", ":": ")+q+" refinement"+(q>1?"s":""):"")+'"><span class="n">'+(k==0||d.getDate()==1?"<small>"+MS[d.getMonth()].slice(0,3)+"</small>":"")+d.getDate()+'</span><i class="m">'+(q?"×"+q:"")+'</i></div>'}
h+='<div class="wk"><div class="wk-h"><b>Week '+(i+1)+'</b><span>'+(x.tot?GI+f(x.r.tg)+" TG</span><span>"+TI+sg+f(g)+" TTG":"No refinements left this week")+'</span></div><div class="cal">'+c+'</div><div class="wk-r"><span>Running TTG</span><b>'+f(run)+" of "+f(p.n.tt)+'</b><div class="bar"><i style="width:'+Math.min(100,run/p.n.tt*100)+'%"></i></div></div></div>'});
$("wt").innerHTML=h}

function render(){table();list();
document.querySelectorAll("[data-pd]").forEach(x=>x.setAttribute("aria-pressed",+x.dataset.pd==pd));
const p=solve(sel),e=dOf(sel*7+pd);cal(p);$("fit").innerHTML=p.ok?"<b>"+DW[e.getDay()]+", "+fm(e)+", "+e.getFullYear()+"</b> works. "+(p.B?(p.W.length==1?wkTxt(p.W[0])+". ":(p.W[0].u?"This week: "+wkTxt(p.W[0])+". After that, refine":"Refine")+" ×"+p.B+" each Monday"+(p.Y>p.B?" and ×"+p.Y+" in the last week":"")+", then 1 a day. "):"No refining needed. ")+"You still need "+still(p)+" TG.":tooSoon(p);results(p);weekTable(p);picker();steps();save()}
function setStart(){const v=parse($("sd").value),mx=parse($("sd").max),ok=v&&v>=START&&v<=mx;$("sdw").textContent=ok?"":"Pick a date from "+fm(START)+", "+START.getFullYear()+" to "+fm(mx)+", "+mx.getFullYear()+".";if(!ok){steps();return}ST=v;sel=Math.max(sel,firstPrep());repick();render()}
function init(end){const t=today();ST=t>START?t:START;$("sd").min=iso(START);$("sd").max=iso(new Date(ST.getFullYear()+1,ST.getMonth(),ST.getDate()));$("sd").value=iso(ST);
sel=firstPrep();if(end){const w=(dn(end)-pd)/7;if(w>=sel&&w%4==1)sel=w}render()}
document.querySelectorAll("[data-pd]").forEach(x=>x.onclick=()=>{pd=+x.dataset.pd;sel=Math.max(sel,firstPrep());render()});
$("cal").onclick=e=>{if(e.target.closest("[data-more]")){more+=4;cal(solve(sel));return}const b=e.target.closest("[data-w]");if(b){sel=+b.dataset.w;render();$("cal").querySelector('[data-w="'+sel+'"] button').focus()}};
/* start date calendar */
let dm=null;const mk=d=>d.getFullYear()*12+d.getMonth();
function picker(focus){if(dm==null)dm=mk(ST);const lo=parse($("sd").min),hi=parse($("sd").max),y=Math.floor(dm/12),m=dm%12,pad=(new Date(y,m,1).getDay()+6)%7,nd=new Date(y,m+1,0).getDate(),t=iso(today()),v=iso(ST),day=d=>new Date(y,m,d),ok=d=>day(d)>=lo&&day(d)<=hi;
let tab=focus||(mk(ST)==dm?ST.getDate():1);while(!ok(tab)&&tab<nd)tab++;
let h='<div class="nav"><b aria-live="polite">'+MS[m]+" "+y+'</b><div><button data-dm="-1" aria-label="Previous month"'+(dm<=mk(lo)?" disabled":"")+'>‹</button><button data-dm="1" aria-label="Next month"'+(dm>=mk(hi)?" disabled":"")+'>›</button></div></div><div class="dpg">'+[1,2,3,4,5,6,0].map(i=>"<b>"+DW[i]+"</b>").join("")+"<span></span>".repeat(pad);
for(let d=1;d<=nd;d++){const i=iso(day(d));h+='<button data-d="'+i+'" tabindex="'+(d==tab?0:-1)+'" aria-pressed="'+(i==v)+'" aria-label="'+DW[day(d).getDay()]+", "+MS[m]+" "+d+", "+y+(i==t?", today":"")+'"'+(i==t?' class="td"':"")+(ok(d)?"":" disabled")+'>'+d+'</button>'}
$("dp").innerHTML=h+'</div><p class="dps">'+DW[ST.getDay()]+", "+MS[ST.getMonth()]+" "+ST.getDate()+", "+ST.getFullYear()+(v==t?" (today)":"")+'</p>';if(focus)$("dp").querySelector('[tabindex="0"]').focus()}
$("dp").onclick=e=>{const n=e.target.closest("[data-dm]"),d=e.target.closest("[data-d]");if(n){dm+=+n.dataset.dm;picker();const b=$("dp").querySelector('[data-dm="'+n.dataset.dm+'"]');(b.disabled?$("dp").querySelector("[data-dm]:not(:disabled)"):b).focus();return}
if(d&&d.dataset.d!=iso(ST)){$("sd").value=d.dataset.d;$("lf").value="";setStart();picker(ST.getDate())}};
$("dp").onkeydown=e=>{const d=e.target.dataset.d,n={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];if(!d||!n)return;e.preventDefault();const c=parse(d),x=new Date(c.getFullYear(),c.getMonth(),c.getDate()+n);if(x<parse($("sd").min)||x>parse($("sd").max))return;dm=mk(x);picker(x.getDate())};
$("lf").oninput=$("tt").oninput=()=>{repick();render()};$("tgh").oninput=render;
$("lk").onclick=e=>{const b=e.target.closest("[data-lk]");if(b){$("mode").value=b.dataset.lk;repick();render()}};

/* remember the inputs on this device */
function save(){try{localStorage.setItem("ks-ttg-goal",JSON.stringify({cur,goal,tt:$("tt").value,tg:$("tgh").value,mode:$("mode").value,pd,end:iso(dOf(sel*7+pd))}))}catch(e){}}
let end=null;try{const s=JSON.parse(localStorage.getItem("ks-ttg-goal")||localStorage.getItem("tgMyGoal")||"null"),good=a=>Array.isArray(a)&&a.length==N.length&&a.every(x=>Number.isInteger(x)&&x>=0&&x<=TOP);
if(s&&good(s.cur)&&good(s.goal)){cur=s.cur;goal=s.goal.map((x,b)=>Math.max(x,cur[b]));raise();$("tt").value=Math.max(0,+s.tt||0);$("tgh").value=Math.max(0,+s.tg||0);if(["av","sh","mn"].includes(s.mode))$("mode").value=s.mode;if([0,1,4].includes(s.pd))pd=s.pd;end=parse(String(s.end))}}catch(e){}
init(end);
})();
