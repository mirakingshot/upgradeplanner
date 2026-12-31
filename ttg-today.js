// Use Today: what the TG and TTG they have can upgrade right now. Ported from the TG Calendar Planner. First visit starts from what is saved there, and leaves that alone
(()=>{
/* costs, levels and prerequisites match ttg-goal.js */
const N=["Town Center","Embassy","Command Center","Infirmary","Barracks","Stable","Range","War Academy"];
// Each level is 5 upgrades. [TG, TTG] of each of upgrades 1-4, then [TG, TTG] of the 5th
const U={6:[[200,10,100,20],[50,2,25,5],[40,2,20,4],[40,2,20,4],[90,4,45,9],[90,4,45,9],[90,4,45,9],[90,4,45,9]],7:[[240,15,120,30],[60,3,30,7],[48,3,24,6],[48,3,24,6],[108,6,54,13],[108,6,54,13],[108,6,54,13],[108,6,54,13]],8:[[240,20,120,40],[60,5,30,10],[48,4,24,8],[48,4,24,8],[108,9,54,18],[108,9,54,18],[108,9,54,18],[108,9,54,18]]};
const TOP=15,MS=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const $=id=>document.getElementById(id),f=n=>Math.round(n).toLocaleString();
const GI='<img class="gi" src="images/truegold.png" alt="">',TI='<img class="gi" src="images/temperedtruegold.png" alt="">';
/* levels are stored as upgrades done past TG5: 0 = TG5, 1 = TG5.1, 5 = TG6 ... 15 = TG8 */
const name=k=>"TG"+(5+Math.floor(k/5))+(k%5?"."+k%5:""),full=l=>(l-5)*5,lvl=k=>5+Math.floor(k/5);
/* table order: Infirmary last. Indexes stay the same so saved inputs keep working */
const ORD=[0,1,2,4,5,6,7,3];
let cur=N.map(()=>0),goal=N.map(()=>0),fill="tr",at=1;/* fill = the quick fill in use, null once they pick their own */

/* prerequisites to finish level l: [building, level] */
const pre=(b,l)=>b==0?(l==7?[[1,6],[6,6]]:l==8?[[1,7],[5,7]]:[]):b==2?[[1,l],[0,l]]:[[0,l]];
const reqs=b=>{const r=[];for(let l=lvl(cur[b])+1;l<=lvl(goal[b]);l++)pre(b,l).forEach(([p,q])=>r.push([p,full(q),l]));return r};
function raise(){let ch=true;while(ch){ch=false;N.forEach((_,b)=>reqs(b).forEach(([p,k])=>{if(goal[p]<k){goal[p]=k;ch=true}}))}}
function lower(){let ch=true;while(ch){ch=false;N.forEach((_,b)=>{const x=reqs(b).find(([p,k])=>goal[p]<k);if(x){goal[b]=Math.max(cur[b],full(x[2]-1));ch=true}})}}
function cost(b){let tg=0,tt=0;for(let k=cur[b];k<goal[b];k++){const u=U[6+Math.floor(k/5)][b],i=k%5==4?2:0;tg+=u[i];tt+=u[i+1]}return{tg,tt}}
const needs=()=>N.reduce((q,_,b)=>{const c=cost(b);return{tg:q.tg+c.tg,tt:q.tt+c.tt}},{tg:0,tt:0});

/* what they have, and whether the picked upgrades fit in it */
const amt=id=>Math.max(0,Math.floor(+$(id).value||0)),fits=()=>{const n=needs();return n.tg<=amt("tgh")&&n.tt<=amt("tt")};
/* try building b at level k, prerequisites included. Keeps it if it fits, otherwise puts everything back */
function tryAt(b,k){const was=goal;goal=[...was];goal[b]=Math.max(goal[b],k);raise();if(fits())return true;goal=was;return false}
const canAt=(b,k)=>{const was=goal,ok=tryAt(b,k);goal=was;return ok};
const most=b=>{for(let k=TOP;k>goal[b];k--)if(tryAt(b,k))return};
function autoFill(){goal=[...cur];raise();if(!fits()){goal=[...cur];return}
if(fill=="tr")for(let l=6;l<=8;l++)[4,5,6].forEach(b=>tryAt(b,full(l)));
if(fill=="ch")for(;;){const T0=amt("tgh"),T1=amt("tt"),was=goal;let best=null;/* share of what they have that the next upgrade uses */
ORD.forEach(b=>{if(goal[b]<TOP&&tryAt(b,goal[b]+1)){const n=needs(),c=n.tg/T0+n.tt/T1;if(!best||c<best.c-1e-12)best={c,g:goal}}goal=was});if(!best)break;goal=best.g}
(fill=="tr"?[4,5,6,...ORD]:ORD).forEach(most)}
/* new amounts or levels: refill, or keep their own picks while they still fit */
function refresh(){goal=goal.map((g,b)=>Math.max(g,cur[b]));raise();if(!fill&&!fits())fill="tr";if(fill)autoFill();render()}

function table(){const lv=at==2,n=needs(),same=cur.every(x=>x==cur[0]),opt=(v,from,ok,mixed)=>(mixed?'<option value="" selected>Mixed</option>':"")+Array.from({length:TOP+1-from},(_,i)=>i+from).map(k=>'<option value="'+k+'"'+(!mixed&&k==v?" selected":"")+(ok&&!ok(k)?" disabled":"")+'>'+name(k)+'</option>').join("");
let h='<tr><th>Building</th><th>Current</th><th>After today</th><th>'+GI+'TG</th><th>'+TI+'TTG</th></tr>'+(lv?'<tr class="setall"><td>Set all buildings</td><td><select data-cur="all" aria-label="Current level, all buildings">'+opt(cur[0],0,null,!same)+'</select></td><td></td><td></td><td></td></tr>':"");
const GRP={0:"General",4:"Troops",7:"Other"};
ORD.forEach(b=>{const x=N[b],c=cost(b),up=goal[b]>cur[b];if(GRP[b])h+='<tr class="grp"><th colspan="5">'+GRP[b]+'</th></tr>';
h+='<tr'+(up?' class="up"':"")+'><td>'+x+'</td><td>'+(lv?'<select data-cur="'+b+'" aria-label="'+x+' current level">'+opt(cur[b],0)+'</select>':'<span class="cl">'+name(cur[b])+'</span>')+'</td><td>'+(lv?"":cur[b]==TOP?'<span class="full">Maxed</span>':'<span class="gl-c"><select data-goal="'+b+'" aria-label="'+x+' level after today">'+opt(goal[b],cur[b],k=>k<=goal[b]||canAt(b,k))+'</select><button class="clr" data-clr="'+b+'" aria-label="Reset '+x+'" title="Reset"'+(up?"":" disabled")+'>×</button></span>')+'</td><td class="tg">'+f(c.tg)+'</td><td class="tt">'+f(c.tt)+'</td></tr>'});
$("bt").innerHTML=h+'<tr class="sum"><td>Total spend</td><td></td><td></td><td>'+f(n.tg)+'</td><td>'+f(n.tt)+'</td></tr>'}
/* phones: the upgrades step as a tap to edit list, like Plan Ahead. open1 = the building that's open */
let open1=null;const CHV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
function list(){const n=needs(),GRP={0:"General",4:"Troops",7:"Other"};let h="";
const ctl=(b,can)=>{const v=goal[b],lo=cur[b],who=N[b]+" goal level";return'<div class="ml-s"><span>Goal</span><button data-st="-1,'+b+'" aria-label="Lower '+who+'"'+(v<=lo?" disabled":"")+'>−</button><select data-lg="'+b+'" aria-label="'+who+'"'+(v>lo?' class="up"':"")+'>'+Array.from({length:TOP+1-lo},(_,i)=>i+lo).map(x=>'<option value="'+x+'"'+(x===v?" selected":"")+(can(x)?"":" disabled")+'>'+name(x)+'</option>').join("")+'</select><button data-st="1,'+b+'" aria-label="Raise '+who+'"'+(v>=TOP||!can(v+1)?" disabled":"")+'>+</button></div>'};
ORD.forEach(b=>{const c=cost(b),up=goal[b]>cur[b],can=k=>k<=goal[b]||canAt(b,k);if(GRP[b])h+='<h3 class="sh">'+GRP[b]+'</h3>';
h+='<div data-row="'+b+'">'+(cur[b]==TOP?'<div class="ml-r off">'+N[b]+'<span>TG8, done</span></div>':'<button class="ml-r" data-op="'+b+'" aria-expanded="'+(open1===b)+'">'+N[b]+'<span>'+name(cur[b])+(up?' → <b>'+name(goal[b])+'</b>':"")+'</span>'+CHV+'</button>'+(open1===b?'<div class="ml-e">'+ctl(b,can)+'<div class="ml-c"><span>'+(up?"Costs "+f(c.tg)+" TG + "+f(c.tt)+" TTG":can(cur[b]+1)?"Not upgrading today":"Not enough left for the next upgrade")+'</span>'+(up?'<button data-lx="'+b+'">Reset</button>':"")+'</div></div>':""))+'</div>'});
$("ml").innerHTML=h+'<div class="ml-t"><span>Total spend</span><span>'+f(n.tg)+' TG + '+f(n.tt)+' TTG</span></div>'}
/* say which other buildings moved because of prerequisites */
function others(b,was){const o=ORD.filter(x=>x!=b&&goal[x]!=was[x]).map(x=>N[x]+" to "+name(goal[x]));$("auto").textContent=o.length?"Changed to match the prerequisites: "+o.join(", ")+".":""}
/* x on a building other upgrades need: say why it stays */
let tmr;function flash(b){const by=ORD.filter(x=>x!=b&&reqs(x).some(([p,k])=>p==b&&k==goal[b])).map(x=>name(goal[x])+" "+N[x]),t=$("toast");
t.textContent=N[b]+" must be upgraded to "+name(goal[b])+" for your "+(by.length>1?by.slice(0,-1).join(", ")+" and "+by[by.length-1]+" upgrades":by[0]+" upgrade")+".";
t.classList.add("on");clearTimeout(tmr);tmr=setTimeout(()=>t.classList.remove("on"),5000);$("bt").querySelector('[data-goal="'+b+'"]').closest("tr").classList.add("hit");$("ml").querySelector('[data-row="'+b+'"]').classList.add("hit")}
function resetOne(b){goal[b]=cur[b];raise();fill=null;$("auto").textContent="";$("toast").classList.remove("on");render();if(goal[b]>cur[b])flash(b)}
$("bt").onclick=e=>{const c=e.target.closest("[data-clr]");if(!c)return;resetOne(+c.dataset.clr);$("bt").querySelector('[data-goal="'+c.dataset.clr+'"]').focus()};
function setLevel(isC,k,v){if(isC){(k=="all"?N.map((_,b)=>b):[+k]).forEach(b=>cur[b]=v);$("auto").textContent="";refresh();return}
const b=+k,was=[...goal],down=v<goal[b];goal[b]=v;down?lower():raise();if(!fits())goal=was;else fill=null;others(b,was);render()}
$("bt").onchange=e=>{const s=e.target,isC=s.dataset.cur!==undefined,k=isC?s.dataset.cur:s.dataset.goal;if(s.value==="")return;setLevel(isC,k,+s.value);$("bt").querySelector(isC?'[data-cur="'+k+'"]':'[data-goal="'+k+'"]').focus()};
const back=(...q)=>{const e=q.map(x=>$("ml").querySelector(x)).find(x=>x&&!x.disabled);if(e)e.focus({preventScroll:true})};
$("ml").onchange=e=>{const k=e.target.dataset.lg;setLevel(false,k,+e.target.value);back('[data-lg="'+k+'"]')};
$("ml").onclick=e=>{const o=e.target.closest("[data-op]"),t=e.target.closest("[data-st]"),x=e.target.closest("[data-lx]");
if(o){const k=+o.dataset.op;open1=open1===k?null:k;list();back('[data-op="'+k+'"]')}
if(t){const[d,k]=t.dataset.st.split(",");setLevel(false,k,goal[k]+ +d);back('[data-st="'+t.dataset.st+'"]','[data-lg="'+k+'"]')}
if(x){resetOne(+x.dataset.lx);back('[data-op="'+x.dataset.lx+'"]')}};
document.querySelectorAll("[data-fill]").forEach(b=>b.onclick=()=>{fill=b.dataset.fill;$("auto").textContent="";autoFill();render()});
$("clr").onclick=()=>{fill=null;goal=[...cur];raise();$("auto").textContent="";render()};

/* an order that works: each building goes as far as its prerequisites allow, then the next one */
function order(){const c=[...cur],out=[];let ch=true;while(ch){ch=false;ORD.forEach(b=>{const from=c[b];let tg=0,tt=0;while(c[b]<goal[b]){const i=c[b]%5==4?2:0,l=lvl(c[b])+1;if(i&&pre(b,l).some(([p,q])=>c[p]<full(q)))break;const u=U[l][b];tg+=u[i];tt+=u[i+1];c[b]++}
if(c[b]>from){ch=true;out.push({b,from,to:c[b],tg,tt})}})}return out}
const part=(ic,label,v)=>'<div><span>'+ic+label+'</span><b>'+v+'</b></div>';
function results(n){const d=new Date(),o=order();
$("res").innerHTML='<h2>Your Spend for '+MS[d.getUTCMonth()]+" "+d.getUTCDate()+", "+d.getUTCFullYear()+'</h2><div class="spg"><div><h3 class="sh">Upgrade in This Order:</h3><ol class="ord">'+o.map((x,i)=>'<li><i>'+(i+1)+'</i><span><b>'+N[x.b]+'</b><small>'+f(x.tg)+' TG + '+f(x.tt)+' TTG</small></span><em><small>'+name(x.from)+' → </small><b class="sm-lv">'+name(x.to)+'</b></em></li>').join("")+'</ol></div><div><h3 class="sh">You’ll Spend:</h3><div class="tl wide">'+part(GI,"TG",f(n.tg))+part(TI,"TTG",f(n.tt))+'</div><h3 class="sh">Left Over:</h3><div class="tl wide">'+part(GI,"TG",f(amt("tgh")-n.tg))+part(TI,"TTG",f(amt("tt")-n.tt))+'</div></div></div><p class="note">This only counts TG and TTG. Each upgrade also needs its build time and other resources, and some have to finish before the next one can start.</p>'}

/* steps */
const has=()=>amt("tgh")>0&&amt("tt")>0,ready=n=>n==1||(n==2||n==3?has():n==4&&has()&&needs().tg>0);
function render(){const n=needs(),slot=$("p"+(at==2?2:3)).querySelector("[data-slot]");if($("tw").parentNode!=slot)slot.append($("tw"));$("wiz").classList.toggle("lvls",at==2);table();if(at==3)list();
const maxed=cur.every(x=>x==TOP),stuck=!maxed&&!ORD.some(b=>cur[b]<TOP&&(goal[b]>cur[b]||canAt(b,cur[b]+1)));$("some").hidden=maxed||stuck;
$("none").innerHTML=maxed?"<b>All your buildings are already TG8.</b> There’s nothing left to upgrade.":stuck?"<b>You don’t have enough for any upgrade yet.</b> Use <a href='ttg-goal.html'>Plan Ahead</a> to see how much to refine.":"";
$("left").innerHTML=part(GI,"TG left",f(amt("tgh")-n.tg))+part(TI,"TTG left",f(amt("tt")-n.tt));
document.querySelectorAll("[data-fill]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.fill==fill));$("clr").disabled=!n.tg;$("need1").hidden=has();$("need3").hidden=n.tg>0||maxed||stuck;
if(n.tg)results(n);steps();save()}
function steps(){document.querySelectorAll("[data-step]").forEach(b=>b.disabled=!ready(+b.dataset.step));document.querySelectorAll("[data-rel]").forEach(b=>b.disabled=!ready(at+ +b.dataset.rel));
[...$("steps").children].forEach((li,i)=>{li.className=i+1<at?"done":i+1==at?"now":"";i+1==at?li.firstChild.setAttribute("aria-current","step"):li.firstChild.removeAttribute("aria-current")});
[1,2,3,4].forEach(i=>$("p"+i).hidden=i!=at)}
function goTo(n){at=n;open1=null;$("auto").textContent="";render();$("steps").scrollIntoView();const h=$("p"+n).querySelector("h2");h.tabIndex=-1;h.focus({preventScroll:true})}
$("wiz").addEventListener("click",e=>{const b=e.target.closest("[data-rel],[data-step]");if(!b)return;const n=b.dataset.step?+b.dataset.step:at+ +b.dataset.rel;if(ready(n))goTo(n)});
$("tgh").oninput=$("tt").oninput=refresh;

/* remember the inputs on this device. First visit starts from what they entered on Plan Ahead */
function save(){try{localStorage.setItem("ks-ttg-today",JSON.stringify({cur,goal,fill,tg:$("tgh").value,tt:$("tt").value}))}catch(e){}}
try{const own=localStorage.getItem("ks-ttg-today")||localStorage.getItem("tgUseToday"),s=JSON.parse(own||localStorage.getItem("ks-ttg-goal")||localStorage.getItem("tgMyGoal")||"null"),good=a=>Array.isArray(a)&&a.length==N.length&&a.every(x=>Number.isInteger(x)&&x>=0&&x<=TOP);
if(s&&good(s.cur)){cur=s.cur;$("tgh").value=Math.max(0,+s.tg||0);$("tt").value=Math.max(0,+s.tt||0);if(own&&good(s.goal)){goal=s.goal;fill=["tc","tr","ch"].includes(s.fill)?s.fill:null}}}catch(e){}
refresh();
})();
