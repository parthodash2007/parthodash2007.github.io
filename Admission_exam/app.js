const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const universities=["DU","RU","CU","JU","SUST","JnU","KU","GST","BUP","MIST"];
const uniNames={DU:"ঢাকা বিশ্ববিদ্যালয়",RU:"রাজশাহী বিশ্ববিদ্যালয়",CU:"চট্টগ্রাম বিশ্ববিদ্যালয়",JU:"জাহাঙ্গীরনগর বিশ্ববিদ্যালয়",SUST:"শাহজালাল বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়",JnU:"জগন্নাথ বিশ্ববিদ্যালয়",KU:"খুলনা বিশ্ববিদ্যালয়",GST:"গুচ্ছ",BUP:"বাংলাদেশ ইউনিভার্সিটি অব প্রফেশনালস",MIST:"মিলিটারি ইনস্টিটিউট অব সায়েন্স অ্যান্ড টেকনোলজি"};
let bank=[],exam=[],answers={},marked=new Set(),current=0,timerId=null,remaining=0,examStart=0,mode="mixed",timeEnabled=true;
const bn=n=>String(n).replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[d]);
const shuffle=a=>{let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
function toast(t){let el=$("#toast");el.textContent=t;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)}
async function init(){try{const r=await fetch("data/questions.json");if(!r.ok)throw Error();bank=await r.json();}catch(e){$("#setupMessage").textContent="প্রশ্নব্যাংক লোড হয়নি। index.html-এর সঙ্গে data ফোল্ডারটি একই স্থানে রাখো।";return}
 const subjects=[...new Set(bank.map(q=>q.subject))];$("#subjectSelect").innerHTML='<option value="">সব বিষয়</option>'+subjects.map(s=>`<option>${s}</option>`).join("");
 $("#universityList").innerHTML=universities.map(u=>`<button class="chip" data-uni="${u}">${u} · ${uniNames[u]}</button>`).join("");
 $("#subjectSelect").addEventListener("change",renderChapters);$("#paperSelect").addEventListener("change",renderChapters);
 $$("#modeChoices .choice").forEach(b=>b.onclick=()=>{$$("#modeChoices .choice").forEach(x=>x.classList.remove("active"));b.classList.add("active");mode=b.dataset.mode;renderChapters()});
 $("#selectAllChapters").onclick=()=>$$("[data-chapter]").forEach(b=>b.classList.add("selected"));$("#clearChapters").onclick=()=>$$("[data-chapter]").forEach(b=>b.classList.remove("selected"));
 $("#countSelect").onchange=()=>$("#customCount").classList.toggle("hidden",$("#countSelect").value!=="custom");
 $("#timeSelect").onchange=()=>$("#customTime").classList.toggle("hidden",$("#timeSelect").value!=="custom");
 $("#startBtn").onclick=startExam;$("#prevBtn").onclick=()=>go(current-1);$("#nextBtn").onclick=()=>go(current+1);$("#markBtn").onclick=toggleMark;$("#submitBtn").onclick=()=>finish(false);
 $("#retryBtn").onclick=()=>{$("#resultSection").classList.add("hidden");$("#setup").scrollIntoView({behavior:"smooth"})};$("#backBtn").onclick=()=>{$("#resultSection").classList.add("hidden");$("#setup").scrollIntoView({behavior:"smooth"})};
 $("#historyBtn").onclick=showHistory;$("#closeHistory").onclick=()=>$("#historySection").classList.add("hidden");
 renderChapters();
}
function renderChapters(){let sub=$("#subjectSelect").value,paper=$("#paperSelect").value;let relevant=bank.filter(q=>(!sub||q.subject===sub));let papers=[...new Set(relevant.map(q=>q.paper))];$("#paperSelect").innerHTML='<option value="">সব পত্র</option>'+papers.map(p=>`<option ${p===paper?'selected':''}>${p}</option>`).join("");paper=$("#paperSelect").value;relevant=relevant.filter(q=>!paper||q.paper===paper);
 let chapters=[...new Set(relevant.map(q=>q.chapter))];$("#chapterList").innerHTML=chapters.length?chapters.map(c=>`<button class="chip" data-chapter="${esc(c)}">${esc(c)}</button>`).join(""):'<span class="muted">কোনো অধ্যায় পাওয়া যায়নি</span>';
 $$("[data-chapter]").forEach(b=>b.onclick=()=>b.classList.toggle("selected"));
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function startExam(){let sub=$("#subjectSelect").value,paper=$("#paperSelect").value,chapters=$$("[data-chapter].selected").map(b=>b.dataset.chapter),unis=$$("[data-uni].selected").map(b=>b.dataset.uni);
 let pool=bank.filter(q=>(!sub||q.subject===sub)&&(!paper||q.paper===paper)&&(!chapters.length||chapters.includes(q.chapter))&&(!unis.length||q.universities.some(u=>unis.includes(u))));
 if(!pool.length){$("#setupMessage").textContent="এই নির্বাচন অনুযায়ী কোনো প্রশ্ন পাওয়া যায়নি। অন্য বিষয় বা অধ্যায় নির্বাচন করো।";return}
 let raw=$("#countSelect").value,count=raw==="all"?pool.length:raw==="custom"?Number($("#customCount").value):Number(raw);
 if(!count||count<1){$("#setupMessage").textContent="প্রশ্নসংখ্যা সঠিকভাবে লিখো।";return}if(raw!=="all"&&count>pool.length){$("#setupMessage").textContent=`এই নির্বাচনে ${bn(pool.length)}টি প্রশ্ন আছে। প্রশ্নসংখ্যা কমাও অথবা ‘নির্বাচিত সব প্রশ্ন’ বেছে নাও।`;return}
 let tr=$("#timeSelect").value,mins=tr==="custom"?Number($("#customTime").value):Number(tr);if(tr==="custom"&&(!mins||mins<1)){$("#setupMessage").textContent="সময় সঠিকভাবে লিখো।";return}
 let ordered=$("#shuffleToggle").checked?balancedShuffle(pool):pool.slice();exam=ordered.slice(0,count);if($("#shuffleToggle").checked)exam=shuffle(exam);
 answers={};marked=new Set();current=0;remaining=tr==="0"?0:mins*60;timeEnabled=tr!=="0";examStart=Date.now();
 $("#examTitle").textContent=sub?(sub+(paper?" · "+paper:"")):"সমন্বিত ভর্তি পরীক্ষা";$("#setup").classList.add("hidden");$("#resultSection").classList.add("hidden");$("#historySection").classList.add("hidden");$("#examSection").classList.remove("hidden");renderQuestion();renderNav();if(timerId)clearInterval(timerId);if(timeEnabled){updateTimer();timerId=setInterval(()=>{remaining--;updateTimer();if(remaining<=0)finish(true)},1000)}else $("#timer").textContent="সময় নেই";$("#examSection").scrollIntoView({behavior:"smooth"});
}
function balancedShuffle(pool){let groups={};pool.forEach(q=>(groups[q.chapter]??=[]).push(q));let keys=shuffle(Object.keys(groups)),out=[];while(keys.some(k=>groups[k].length)){for(let k of keys){if(groups[k].length)out.push(shuffle(groups[k]).pop())}}return out}
function updateTimer(){let m=Math.floor(remaining/60),s=remaining%60;$("#timer").textContent=bn(String(m).padStart(2,"0")+":"+String(s).padStart(2,"0"));if(remaining<=60)$("#timer").style.color="#d52e43"}
function renderQuestion(){let q=exam[current];$("#questionCounter").textContent=`প্রশ্ন ${bn(current+1)} / ${bn(exam.length)}`;$("#answeredCounter").textContent=`উত্তর দেওয়া: ${bn(Object.keys(answers).length)}`;$("#progressBar").style.width=((current+1)/exam.length*100)+"%";$("#qSubject").textContent=q.subject+" · "+q.paper;$("#qChapter").textContent=q.chapter;$("#qUniversity").textContent=q.universities.join(", ");$("#questionText").textContent=q.question;
 let opts=q.options.map((o,i)=>({o,i}));if($("#shuffleToggle").checked)opts=shuffle(opts);$("#optionsList").innerHTML=opts.map((x,j)=>`<button class="option ${answers[current]===x.i?'selected':''}" data-option="${x.i}"><span class="letter">${"ABCD"[j]||bn(j+1)}</span><span>${esc(x.o)}</span></button>`).join("");
 $$("[data-option]").forEach(b=>b.onclick=()=>{answers[current]=Number(b.dataset.option);renderQuestion();renderNav()});$("#prevBtn").disabled=current===0;$("#nextBtn").textContent=current===exam.length-1?"শেষ প্রশ্ন":"পরের প্রশ্ন →";$("#markBtn").textContent=marked.has(current)?"⚑ রিভিউ বাতিল":"⚑ রিভিউ";renderNav()}
function go(n){if(n<0||n>=exam.length)return;current=n;renderQuestion()}
function toggleMark(){marked.has(current)?marked.delete(current):marked.add(current);renderQuestion()}
function renderNav(){$("#questionNav").innerHTML=exam.map((q,i)=>`<button class="qnav ${answers[i]!==undefined?'answered':''} ${marked.has(i)?'marked':''} ${current===i?'current':''}" data-nav="${i}">${bn(i+1)}</button>`).join("");$$("[data-nav]").forEach(b=>b.onclick=()=>go(Number(b.dataset.nav)))}
function finish(auto){if(!exam.length)return;if(!auto&&!confirm("পরীক্ষা জমা দিতে চাও?"))return;if(timerId)clearInterval(timerId);let correct=0,wrong=0,skip=0;exam.forEach((q,i)=>{if(answers[i]===undefined)skip++;else if(answers[i]===q.answer)correct++;else wrong++});let neg=$("#negativeToggle").checked?wrong*.25:0,score=correct-neg,total=exam.length,acc=total?correct/total*100:0;
 $("#scoreValue").textContent=bn(Number(score.toFixed(2)));$("#totalMarks").textContent="/ "+bn(total);$("#accuracyText").textContent=`সঠিক উত্তরের হার ${bn(acc.toFixed(1))}% · ${auto?"সময় শেষ হয়েছে":"সময় ব্যবহৃত "+bn(Math.floor((Date.now()-examStart)/60000))+" মিনিট"}`;
 $("#correctValue").textContent=bn(correct);$("#wrongValue").textContent=bn(wrong);$("#skipValue").textContent=bn(skip);$("#negativeValue").textContent=bn(neg.toFixed(2));
 $("#resultSubtitle").textContent=auto?"নির্ধারিত সময় শেষ হওয়ায় পরীক্ষা স্বয়ংক্রিয়ভাবে জমা হয়েছে।":"পরীক্ষা সফলভাবে জমা হয়েছে।";
 $("#reviewList").innerHTML=exam.map((q,i)=>{let a=answers[i],ok=a===q.answer,status=a===undefined?"উত্তর দেওয়া হয়নি":ok?"সঠিক":"ভুল";return `<div class="review-item"><span class="status ${a===undefined?'skip':ok?'good':'bad'}">${status}</span><b> · ${bn(i+1)}. ${esc(q.question)}</b><p>তোমার উত্তর: ${a===undefined?"—":esc(q.options[a])} · সঠিক উত্তর: ${esc(q.options[q.answer])}</p><p>ব্যাখ্যা: ${esc(q.explanation||"ব্যাখ্যা যুক্ত করা হয়নি।")}</p><small>বিষয়: ${esc(q.subject)} · অধ্যায়: ${esc(q.chapter)} · ${q.universities.join(", ")}</small></div>`}).join("");
 let hist=JSON.parse(localStorage.getItem("examHistory")||"[]");hist.unshift({date:new Date().toLocaleString("bn-BD"),score:Number(score.toFixed(2)),total,correct,wrong,skip});localStorage.setItem("examHistory",JSON.stringify(hist.slice(0,30)));
 $("#examSection").classList.add("hidden");$("#resultSection").classList.remove("hidden");$("#resultSection").scrollIntoView({behavior:"smooth"});
}
function showHistory(){let hist=JSON.parse(localStorage.getItem("examHistory")||"[]");$("#historyList").innerHTML=hist.length?hist.map(h=>`<div class="history-item"><div><b>${bn(h.date)}</b><small>সঠিক ${bn(h.correct)} · ভুল ${bn(h.wrong)} · বাদ ${bn(h.skip)}</small></div><span class="history-score">${bn(h.score)} / ${bn(h.total)}</span></div>`).join(""):'<p class="muted">এখনো কোনো পরীক্ষার ফলাফল সংরক্ষিত নেই।</p>';$("#historySection").classList.remove("hidden");$("#historySection").scrollIntoView({behavior:"smooth"})}
init();