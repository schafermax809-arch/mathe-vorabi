let done = new Set();
try { done = new Set(JSON.parse(localStorage.getItem('vorabi-progress') || '[]').filter(id => lessons.some(l => l.id === id))); } catch {}
let filter = 'Alle', query = '', questionIndex = 0, answered = false, score = 0, attempts = 0;
const $ = s => document.querySelector(s);
function save() { try { localStorage.setItem('vorabi-progress', JSON.stringify([...done])); } catch { $('#progress-label').textContent += ' · Speichern im Browser nicht verfügbar'; } }
function render() {
 const matches = lessons.filter(l => (filter === 'Alle' || l.cat === filter) && `${l.title} ${l.desc} ${l.formula}`.toLowerCase().includes(query));
 $('#cards').innerHTML = matches.map(l => `<article class="card"><div class="num"><span>${String(lessons.indexOf(l)+1).padStart(2,'0')} / ${l.cat.toUpperCase()}</span><span class="complete">${done.has(l.id)?'✓ VERSTANDEN':''}</span></div><h3>${l.title}</h3><p>${l.desc}</p><button data-lesson="${l.id}" aria-label="${l.title} öffnen">Modul öffnen <span>↗</span></button></article>`).join('') || '<p class="empty">Kein passendes Modul. Versuche einen anderen Suchbegriff.</p>';
 $('#module-count').textContent = lessons.length;
 $('#progress-fill').style.width = `${done.size/lessons.length*100}%`;
 $('.progress').setAttribute('aria-valuemax',lessons.length);
 $('.progress').setAttribute('aria-valuenow',done.size);
 $('#progress-label').textContent = `${String(done.size).padStart(2,'0')} / ${lessons.length} MODULE VERSTANDEN`;
 $('#checklist').innerHTML = ['Analysis','Stochastik','Matrizen'].map(c => {const a=lessons.filter(l=>l.cat===c);return `<p class="checkrow"><span class="dot" style="margin-top:8px"></span><span>${c === 'Matrizen'?'Matrizenmodelle':c}<br><span class="status">${a.filter(l=>done.has(l.id)).length} / ${a.length} abgeschlossen</span></span></p>`}).join('');
}
function openLesson(id) {
 const l=lessons.find(x=>x.id===id); if(!l)return;
 $('#lesson-label').textContent=`${l.cat} / ${String(lessons.indexOf(l)+1).padStart(2,'0')}`;
 $('#lesson-body').innerHTML=`<h2>${l.title}</h2><p>${l.desc}</p><h3>Die Idee in Formeln</h3><div class="formula">${l.formula}</div><h3>So gehst du vor</h3><ol>${l.steps.map(s=>`<li>${s}</li>`).join('')}</ol><h3>Jetzt du.</h3><p>${l.task}</p><details><summary>Lösungsweg aufklappen ↓</summary><p>${l.solution}</p></details><p><strong>Typische Falle:</strong> ${l.trap}</p><label class="checkrow"><input type="checkbox" id="lesson-done" ${done.has(id)?'checked':''}> Ich kann das erklären und selbst rechnen.</label><p class="source">Mappe / Bezug: ${l.source}</p><button class="pill" id="print">Modul drucken ↗</button>`;
 $('#lesson-done').onchange=e=>{e.target.checked?done.add(id):done.delete(id);render();save()};
 $('#print').onclick=()=>window.print();
 $('#lesson').showModal(); $('#lesson').scrollTop=0;
}
$('#cards').onclick=e=>{const b=e.target.closest('[data-lesson]');if(b)openLesson(b.dataset.lesson)};
$('.close').onclick=()=>$('#lesson').close();
$('#lesson').onclick=e=>{if(e.target===$('#lesson') && (e.clientX<e.target.getBoundingClientRect().left||e.clientX>e.target.getBoundingClientRect().right))e.target.close()};
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render()});
$('#search').oninput=e=>{query=e.target.value.trim().toLowerCase();render()};
function quiz(){answered=false;const q=questions[questionIndex];$('#quiz-category').textContent=q[0];$('#question').textContent=q[1];$('#feedback').textContent='';$('#answers').innerHTML=q[2].map((a,i)=>`<button data-answer="${i}">${a}</button>`).join('');$('#quiz-score').textContent=`${questionIndex+1} / ${questions.length} · ${score} VON ${attempts} RICHTIG`;}
$('#answers').onclick=e=>{const b=e.target.closest('[data-answer]');if(!b||answered)return;answered=true;attempts++;const q=questions[questionIndex],a=Number(b.dataset.answer),ok=a===q[3];if(ok)score++;[...$('#answers').children].forEach((x,i)=>{x.disabled=true;if(i===q[3])x.classList.add('correct')});if(!ok)b.classList.add('wrong');$('#feedback').textContent=(ok?'Richtig. ':'Noch nicht ganz. ')+q[4];$('#quiz-score').textContent=`${questionIndex+1} / ${questions.length} · ${score} VON ${attempts} RICHTIG`;};
$('#next-question').onclick=()=>{questionIndex=(questionIndex+1)%questions.length;quiz()};
function plot(){const k=Number($('#rate').value),bound=$('#model').value==='bound',f=t=>bound?100-80*Math.exp(-k*t):20*Math.exp(k*t),top=Math.max(110,f(10)*1.12),x=t=>45+t*52,y=v=>235-v/top*210;let grid='';for(let i=0;i<=4;i++){const value=top*i/4,yy=y(value);grid+=`<line x1="45" x2="565" y1="${yy}" y2="${yy}" stroke="#44443f"/><text x="3" y="${yy+4}" fill="#bdbdb5" font-size="11" font-family="monospace">${Math.round(value)}</text>`;}const path=Array.from({length:101},(_,i)=>`${i?'L':'M'}${x(i/10)},${y(f(i/10))}`).join(' ');$('#plot').innerHTML=grid+`<line x1="45" x2="45" y1="20" y2="235" stroke="#aaa"/><path d="${path}" fill="none" stroke="#ef4939" stroke-width="3"/><circle cx="565" cy="${y(f(10))}" r="5" fill="#ef4939"/><text x="45" y="263" fill="#bdbdb5" font-family="monospace" font-size="11">0</text><text x="510" y="263" fill="#bdbdb5" font-family="monospace" font-size="11">10 Tage →</text><text x="45" y="13" fill="#bdbdb5" font-family="monospace" font-size="11">Bestand</text>`;$('#rate-label').textContent=k.toLocaleString('de-DE',{minimumFractionDigits:2});$('#model-formula').textContent=bound?`f(t) = 100 − 80 · e^(−${k}t)`:`f(t) = 20 · e^(${k}t)`;$('#plot-reading').textContent=`NACH 10 TAGEN: ${f(10).toLocaleString('de-DE',{maximumFractionDigits:1})} · ACHSE AUTOMATISCH SKALIERT`;}
$('#rate').oninput=plot;$('#model').onchange=plot;
render();quiz();plot();

