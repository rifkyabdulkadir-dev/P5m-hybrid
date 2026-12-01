const $=id=>document.getElementById(id);
const ranges=["0–50","51–60","61–70","71–80","81–90","91–100","101–110","111+"];
const weights={goals:10,corners:3,penalties:10,yellows:3,reds:10};
function num(v){const n=Number(v);return Number.isFinite(n)&&n>0?n:0}
function buildRows(team){const host=$(team==="A"?"teamArows":"teamBrows");host.innerHTML="";
 for(let i=0;i<5;i++){const box=document.createElement("div");box.className="matchbox";box.innerHTML=`<b>Laga ${i+1} ${i===0?"(terbaru)":""}</b>${[['goals','Gol'],['corners','Corner'],['penalties','Penalti'],['yellows','Kuning'],['reds','Merah']].map(([k,l])=>`<label>${l}<input type="number" min="0" step="1" inputmode="numeric" data-team="${team}" data-match="${i}" data-stat="${k}" value="0"></label>`).join("")}`;host.appendChild(box)}
}
function buildOdds(){const host=$("oddsRows");host.innerHTML=ranges.map((r,i)=>`<div class="oddsitem"><label>${r}<input type="number" min="1.01" step=".01" placeholder="Odds" data-range="${i}"></label></div>`).join("")}
function collect(team){const matches=[];for(let i=0;i<5;i++){const m={};Object.keys(weights).forEach(k=>m[k]=num(document.querySelector(`[data-team="${team}"][data-match="${i}"][data-stat="${k}"]`).value));matches.push(m)}return matches}
function matchPoints(m){return Object.entries(weights).reduce((s,[k,w])=>s+m[k]*w,0)}
function weightedP5M(matches){const w=[.30,.25,.20,.15,.10];return matches.reduce((s,m,i)=>s+matchPoints(m)*w[i],0)}
function oddsBenchmark(){const inputs=[...document.querySelectorAll("[data-range]")];const rows=inputs.map(el=>({i:Number(el.dataset.range),odds:num(el.value)})).filter(x=>x.odds>=1.01);if(!rows.length)return null;
 // De-vig approximate probabilities, then estimate representative midpoint for each band.
 const raw=rows.map(x=>1/x.odds),sum=raw.reduce((a,b)=>a+b,0);const mids=[25,55.5,65.5,75.5,85.5,95.5,105.5,115.5];
 const p=raw.map(x=>x/sum);return {value:rows.reduce((s,x,j)=>s+mids[x.i]*p[j],0),rows:rows.map((x,j)=>({range:ranges[x.i],odds:x.odds,prob:p[j]})),overround:sum};
}
function estimate(matches){const weighted=weightedP5M(matches);const simple=matches.reduce((s,m)=>s+matchPoints(m),0)/5;return {weighted,simple,detail:matches.map(matchPoints)}}
function fmt(x){return Math.round(x*10)/10}
function saveRecord(record){const all=JSON.parse(localStorage.getItem("p5m_history")||"[]");all.unshift(record);localStorage.setItem("p5m_history",JSON.stringify(all.slice(0,500)))}
function renderResult(a,b,market){
 const total=a.weighted+b.weighted,delta=market?total-market.value:null;
 const band=ranges.find((r,i)=>{const lo=i===0?0: i===7?111:51+(i-1)*10;const hi=i===0?50:i===7?Infinity:60+(i-1)*10;return total>=lo&&total<=hi})||"Tidak terpetakan";
 const r=$("results");r.classList.remove("hidden");
 r.innerHTML=`<div class="resulthero"><p class="eyebrow">HASIL PREDIKSI P5M</p><div class="big">${fmt(total)} poin</div><p class="muted">Rentang estimasi: ${band}</p></div>
 <div class="twocol"><div class="metric"><small>Tim A – ${$("teamA").value||"Tim A"}</small><b>${fmt(a.weighted)}</b><small class="muted">Poin estimasi</small></div><div class="metric"><small>Tim B – ${$("teamB").value||"Tim B"}</small><b>${fmt(b.weighted)}</b><small class="muted">Poin estimasi</small></div></div>
 <div class="card"><h2>Rincian metode</h2><table class="table"><tr><th>Model</th><th>Tim A</th><th>Tim B</th><th>Total</th></tr><tr><td>Rata-rata P5M</td><td>${fmt(a.simple)}</td><td>${fmt(b.simple)}</td><td>${fmt(a.simple+b.simple)}</td></tr><tr><td>Weighted P5M</td><td>${fmt(a.weighted)}</td><td>${fmt(b.weighted)}</td><td>${fmt(total)}</td></tr></table><p class="tiny muted">Bobot pertandingan terbaru 30%, 25%, 20%, 15%, 10%. Ini estimator awal dan perlu validasi historis.</p></div>
 <div class="card"><h2>Pembanding nilai tengah odds</h2>${market?`<div class="big">${fmt(market.value)} poin</div><p class="muted">Selisih P5M vs pasar: ${fmt(Math.abs(delta))} poin</p><p class="tiny muted">Probabilitas rentang dinormalisasi dari odds yang Anda masukkan. Rentang terbuka 111+ memakai titik representatif 115,5 sehingga nilai tengahnya bersifat pendekatan.</p><table class="table"><tr><th>Rentang</th><th>Odds</th><th>Prob. pasar</th></tr>${market.rows.map(x=>`<tr><td>${x.range}</td><td>${x.odds.toFixed(2)}</td><td>${(x.prob*100).toFixed(1)}%</td></tr>`).join("")}</table>`:`<p class="muted">Odds belum dimasukkan atau pembanding dinonaktifkan.</p>`}</div>
 <p class="tiny muted">Prediksi ini adalah estimasi eksperimental, bukan jaminan hasil atau rekomendasi taruhan.</p>`;
 const record={date:new Date().toISOString(),teamA:$("teamA").value,teamB:$("teamB").value,league:$("league").value,matchDate:$("matchDate").value,total:fmt(total),teamAPoints:fmt(a.weighted),teamBPoints:fmt(b.weighted),market:market?fmt(market.value):null,range:band};
 saveRecord(record);renderHistory();
}
function renderHistory(){const all=JSON.parse(localStorage.getItem("p5m_history")||"[]");$("historyList").innerHTML=all.length?all.map(x=>`<div class="historyitem"><b>${esc(x.teamA||"Tim A")} vs ${esc(x.teamB||"Tim B")}</b><small>${esc(x.league||"Liga tidak diisi")} • ${new Date(x.date).toLocaleString("id-ID")}</small><p><strong>${x.total} poin</strong> • ${x.range} ${x.market!==null?`• Nilai tengah odds ${x.market}`:""}</p></div>`).join(""):'<div class="card muted">Belum ada riwayat prediksi.</div>'}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("calculate").onclick=()=>{const a=estimate(collect("A")),b=estimate(collect("B"));const market=$("useOdds").checked?oddsBenchmark():null;renderResult(a,b,market)};
document.querySelectorAll(".tab").forEach(btn=>btn.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===btn));document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x.id===btn.dataset.page));if(btn.dataset.page==="history")renderHistory()});
$("export").onclick=()=>{const all=JSON.parse(localStorage.getItem("p5m_history")||"[]");const keys=["date","teamA","teamB","league","matchDate","teamAPoints","teamBPoints","total","market","range"];const csv=[keys.join(","),...all.map(o=>keys.map(k=>JSON.stringify(o[k]??"")).join(","))].join("\n");download("p5m-history.csv",csv,"text/csv")};
$("backup").onclick=()=>download("p5m-backup.json",JSON.stringify({history:JSON.parse(localStorage.getItem("p5m_history")||"[]"),savedAt:new Date().toISOString()},null,2),"application/json");
$("restore").onchange=async e=>{try{const obj=JSON.parse(await e.target.files[0].text());if(!Array.isArray(obj.history))throw Error("Format backup tidak valid");localStorage.setItem("p5m_history",JSON.stringify(obj.history));renderHistory();alert("Backup berhasil dipulihkan.")}catch(err){alert("Gagal memulihkan: "+err.message)}};
function download(name,content,type){const a=document.createElement("a"),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
$("testServer").onclick=async()=>{let base=$("apiBase").value.trim().replace(/\/$/,"");if(!base)return alert("Masukkan alamat server terlebih dahulu.");try{const res=await fetch(base+"/health");if(!res.ok)throw Error("HTTP "+res.status);const data=await res.json();$("apiStatus").textContent="Server terhubung: "+(data.status||"OK");$("connection").textContent="Server online"}catch(e){$("apiStatus").textContent="Belum terhubung: "+e.message}};
buildRows("A");buildRows("B");buildOdds();renderHistory();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
