// Add only audio you own or are licensed to stream in this catalogue.
const catalogue = [
 {title:"A U Demo Track 01",artist:"Sample artist",mood:"Indie",src:"",color:"linear-gradient(135deg,#5e43a6,#1e8b8a)"},
 {title:"A U Demo Track 02",artist:"Sample artist",mood:"Bollywood",src:"",color:"linear-gradient(135deg,#b45a78,#613b91)"},
 {title:"A U Demo Track 03",artist:"Sample artist",mood:"Punjabi",src:"",color:"linear-gradient(135deg,#b66b36,#563b9b)"},
 {title:"A U Demo Track 04",artist:"Sample artist",mood:"Haryanvi",src:"",color:"linear-gradient(135deg,#287e83,#394b9e)"},
 {title:"A U Demo Track 05",artist:"Sample artist",mood:"Devotional",src:"",color:"linear-gradient(135deg,#bd8540,#873f66)"}
];
const $=id=>document.getElementById(id), audio=$("audio");let mood="All",current=-1;
function render(){const q=$("search").value.toLowerCase();const items=catalogue.map((t,i)=>({...t,i})).filter(t=>(mood==="All"||t.mood===mood)&&(`${t.title} ${t.artist} ${t.mood}`.toLowerCase().includes(q)));$("count").textContent=`${items.length} tracks`; $("tracks").innerHTML=items.length?items.map(t=>`<article class="track"><div class="art" style="background:${t.color}">♫</div><div class="track-info"><b>${t.title}</b><small>${t.artist} · ${t.mood}</small></div><button aria-label="Play ${t.title}" onclick="playTrack(${t.i})">▶</button></article>`).join(""):`<div class="empty">No tracks found. Try another search.</div>`}
function playTrack(i){current=i;const t=catalogue[i];$("now-title").textContent=t.title;$("now-artist").textContent=t.artist;$("cover").style.background=t.color;if(!t.src){$("play").textContent="▶";alert("This starter catalogue has no audio files yet. Add licensed audio URLs in app.js to enable playback.");return}audio.src=t.src;audio.play();$("play").textContent="Ⅱ"}
$("search").addEventListener("input",render);$("moods").addEventListener("click",e=>{const b=e.target.closest("button[data-mood]");if(!b)return;mood=b.dataset.mood;document.querySelectorAll(".chip").forEach(x=>x.classList.toggle("active",x===b));render()});
$("play").onclick=()=>{if(current<0){playTrack(0);return}if(!audio.src)return;if(audio.paused){audio.play();$("play").textContent="Ⅱ"}else{audio.pause();$("play").textContent="▶"}};
$("next").onclick=()=>playTrack((current+1+catalogue.length)%catalogue.length);$("prev").onclick=()=>playTrack((current-1+catalogue.length)%catalogue.length);
function fmt(n){return Number.isFinite(n)?`${Math.floor(n/60)}:${String(Math.floor(n%60)).padStart(2,"0")}`:"0:00"}
audio.addEventListener("timeupdate",()=>{if(audio.duration){$("seek").value=audio.currentTime/audio.duration*100;$("time").textContent=fmt(audio.currentTime);$("duration").textContent=fmt(audio.duration)}});
$("seek").oninput=()=>{if(audio.duration)audio.currentTime=audio.duration*$("seek").value/100};audio.addEventListener("ended",()=>$("next").click());render();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));