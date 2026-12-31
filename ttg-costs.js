// RSS Cost Breakdown: the TG Calendar Planner's Building Requirements page
(() => {
const N=["Town Center","Embassy","Barracks","Stable","Range","Command Center","Infirmary","War Academy"];
// [Truegold, TTG] per level, same order as N
const C={6:[[900,60],[225,13],[405,25],[405,25],[405,25],[180,12],[180,12],[405,25]],7:[[1080,90],[270,19],[486,37],[486,37],[486,37],[216,18],[216,18],[486,37]],8:[[1080,120],[270,30],[486,54],[486,54],[486,54],[216,24],[216,24],[486,54]]};
const TCPRE={6:["Embassy TG5","Barracks TG5"],7:["Embassy TG6","Range TG6"],8:["Embassy TG7","Stable TG7"]};
const pre=(b,l)=>b==0?TCPRE[l]:b==5?["Embassy TG"+l]:["Town Center TG"+l];
// Town Center other resources, all 5 stages combined: bread M, wood M, stone M, iron M, power at completion, days
const TCR={6:[496,496,103,26.4,3354500,87],7:[620,620,125,31.8,3692500,98],8:[690,690,142,35.4,4320100,72]};
const $=id=>document.getElementById(id),f=n=>Math.round(n).toLocaleString();
const res=m=>m>=1000?(m/1000).toFixed(2).replace(/\.?0+$/,"")+"B":(+m.toFixed(1))+"M";
const lt=(l,k)=>C[l].reduce((q,x)=>q+x[k],0);
const GI='<img class="gi" src="images/truegold.png" alt="">',TI='<img class="gi" src="images/temperedtruegold.png" alt="">';

/* Truegold chart, TG1–TG8. Rows in chart order; TG1–5 are Truegold only. path = levels where this building is needed for the next Town Center level */
const LO={0:[660,790,1190,1400,1675],1:[165,195,295,350,415],5:[130,155,235,280,335],6:[130,155,235,280,335],4:[295,355,535,630,750],3:[295,355,535,630,750],2:[295,355,535,630,750],7:[0,355,535,630,750]};
const ROWS=[[0,[1,2,3,4,5,6,7,8]],[1,[1,2,3,4,5,6,7,8]],[5,[]],[6,[]],[4,[3,6]],[3,[1,4,7]],[2,[2,5,8]],[7,[]]];
(()=>{const L5=[],L8=[6,7,8],cell=(v,p,c)=>'<td class="'+(c||'')+(p?' path':'')+'">'+f(v)+'</td>';
let h='<thead><tr><th>Building</th>'+L5.map(l=>'<th class="lo">TG'+l+'</th>').join("")+L8.map(l=>'<th class="hi lv2" colspan="2">TG'+l+'<span>'+GI+TI+'</span></th>').join("")+'</tr></thead><tbody>';
ROWS.forEach(([b,path])=>{h+='<tr><th scope="row">'+N[b]+'</th>'+L5.map((l,i)=>cell(LO[b][i],path.includes(l))).join("")+L8.map(l=>cell(C[l][b][0],path.includes(l),'a')+cell(C[l][b][1],path.includes(l),'t')).join("")+'</tr>'});
const sum=(bs,l,k)=>bs.reduce((q,b)=>q+(l<6?LO[b][l-1]:C[l][b][k]),0),ALLB=[0,1,2,3,4,5,6,7],CORE=[0,1,2,3,4];
[["Total, all buildings",ALLB],["TC, Embassy + troops",CORE]].forEach(([n,bs],i)=>{h+='<tr class="sumrow'+(i?' t2':'')+'"><th scope="row">'+n+'</th>'+L5.map(l=>'<td>'+f(sum(bs,l,0))+'</td>').join("")+L8.map(l=>'<td class="a">'+f(sum(bs,l,0))+'</td><td class="t">'+f(sum(bs,l,1))+'</td>').join("")+'</tr>'});
$("tgc").innerHTML=h+'</tbody>'})();

/* All buildings, collapsible per level */
(()=>{let h='',cg=0,ct=0;
[6,7,8].forEach(l=>{cg+=lt(l,0);ct+=lt(l,1);
let t='<tr><th>Building</th><th class="l">Prerequisites</th><th>'+GI+'Truegold</th><th>'+TI+'Tempered</th></tr>';
N.forEach((n,b)=>{t+='<tr><td data-l="Building">'+n+'</td><td class="l" data-l="Prerequisites"><span class="pq">'+pre(b,l).map(p=>'<i>'+p+'</i>').join("")+'</span></td><td class="tg" data-l="Truegold">'+f(C[l][b][0])+'</td><td class="tt" data-l="Tempered">'+f(C[l][b][1])+'</td></tr>'});
h+='<details class="tier"><summary><span class="lv">TG'+l+'</span><b>TG'+l+' upgrades</b><span class="ts">'+GI+f(lt(l,0))+' TG<i></i>'+TI+f(lt(l,1))+' TTG</span><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></summary><div class="w"><table class="stk">'+t+'</table></div></details>'});
$("tiers").innerHTML=h;
$("grand").innerHTML='<b>TG6–8 total</b><span>All 8 buildings, all 3 levels</span><span class="ts">'+GI+f(cg)+' TG<i></i>'+TI+f(ct)+' TTG</span>'})();

let t='<tr><th>Level</th><th>Bread</th><th>Wood</th><th>Stone</th><th>Iron</th><th>Power</th><th>Time</th></tr>';
[6,7,8].forEach(l=>{const r=TCR[l];t+='<tr><td data-l="Level"><span class="lv">TG'+l+'</span></td><td data-l="Bread">'+res(r[0])+'</td><td data-l="Wood">'+res(r[1])+'</td><td data-l="Stone">'+res(r[2])+'</td><td data-l="Iron">'+res(r[3])+'</td><td data-l="Power">'+f(r[4])+'</td><td data-l="Time">'+r[5]+'d</td></tr>'});
const ts=k=>[6,7,8].reduce((q,l)=>q+TCR[l][k],0);
t+='<tr class="gap"><td colspan="7"></td></tr><tr class="sum"><td data-l="">TG6–8</td><td data-l="Bread">'+res(ts(0))+'</td><td data-l="Wood">'+res(ts(1))+'</td><td data-l="Stone">'+res(ts(2))+'</td><td data-l="Iron">'+res(ts(3))+'</td><td data-l="Power">'+f(TCR[8][4])+'</td><td data-l="Time">'+ts(5)+'d</td></tr>';
$("tcr").innerHTML=t;
})();
