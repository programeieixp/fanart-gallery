const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const artworks=[
{id:1,src:"images/IMG_7831.png",title:"A little favourite",artist:"programeieixp",category:"oc"},
{id:2,src:"images/781_20260928202203.png",title:"Soft memories",artist:"programeieixp",category:"oc"},
{id:3,src:"images/771_20260923165732.png",title:"A lovely character",artist:"programeieixp",category:"oc"},
{id:4,src:"images/IMG_20260918_173716.jpg",title:"A moment to keep",artist:"programeieixp",category:"oc"},
{id:5,src:"images/785_20260929141943.png",title:"Little daydream",artist:"programeieixp",category:"oc"},
{id:6,src:"images/1000061300.png",title:"Favourite details",artist:"programeieixp",category:"oc"},
{id:7,src:"images/788_20260930085435.png",title:"Something sweet",artist:"programeieixp",category:"oc"},
{id:8,src:"images/809_20261002185435.png",title:"One more memory",artist:"programeieixp",category:"oc"}
];
const KEY="little-gallery-favourites",THEME="little-gallery-theme";
let favourites=new Set(JSON.parse(localStorage.getItem(KEY)||"[]")),filter="all",query="",savedOnly=false,shown=[],active=0;
const gallery=$("#gallery"),viewer=$("#lightbox"),img=$("#lightboxImg");
function list(){let a=artworks.filter(x=>(filter==="all"||x.category===filter)&&(!savedOnly||favourites.has(x.id))&&[x.title,x.artist].join(" ").toLowerCase().includes(query.toLowerCase()));if($("#sortSelect").value==="oldest")a.sort((x,y)=>x.id-y.id);else if($("#sortSelect").value==="title")a.sort((x,y)=>x.title.localeCompare(y.title));else a.sort((x,y)=>y.id-x.id);return a}
function render(){shown=list();$("#resultCount").textContent=shown.length;$("#favoriteCount").textContent=favourites.size;gallery.innerHTML=shown.map((x,i)=>`<article class="art-card ${i===0?"wide":""}" style="--i:${i}"><button class="art-open" data-open="${x.id}" aria-label="View ${x.title}"><img src="${x.src}" alt="${x.title}" loading="lazy"><span class="art-overlay"><span class="art-number">NO. ${String(x.id).padStart(2,"0")}</span><span class="art-name">${x.title}<small>PERSONAL COLLECTION</small></span><span class="art-arrow">↗</span></span></button><button class="heart ${favourites.has(x.id)?"is-saved":""}" data-heart="${x.id}" aria-label="Toggle saved" aria-pressed="${favourites.has(x.id)}">${favourites.has(x.id)?"♥":"♡"}</button></article>`).join("");$("#emptyState").classList.toggle("hidden",shown.length>0);gallery.querySelectorAll("[data-open]").forEach(b=>b.addEventListener("click",()=>open(shown.findIndex(x=>x.id===+b.dataset.open))));gallery.querySelectorAll("[data-heart]").forEach(b=>b.addEventListener("click",()=>{let id=+b.dataset.heart;favourites.has(id)?favourites.delete(id):favourites.add(id);localStorage.setItem(KEY,JSON.stringify([...favourites]));render()}))}
function open(i){if(!shown.length)return;active=i;let a=shown[i];img.src=a.src;img.alt=a.title;$("#lightboxTitle").textContent=a.title;$("#lightboxArtist").textContent="Collected by "+a.artist;$("#lightboxCounter").textContent=String(i+1).padStart(2,"0")+" / "+String(shown.length).padStart(2,"0");viewer.classList.add("open");viewer.setAttribute("aria-hidden","false");document.body.classList.add("locked");$("#lightboxClose").focus()}
function close(){viewer.classList.remove("open");viewer.setAttribute("aria-hidden","true");document.body.classList.remove("locked");img.src=""}
function move(n){if(shown.length)open((active+n+shown.length)%shown.length)}
$("#searchInput").addEventListener("input",e=>{query=e.target.value;render()});
$$(".filter-tab").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;$$(".filter-tab").forEach(x=>x.classList.toggle("active",x===b));render()}));
$("#sortSelect").addEventListener("change",render);
$("#favoritesToggle").addEventListener("click",()=>{savedOnly=!savedOnly;$("#favoritesToggle").classList.toggle("active",savedOnly);$("#favoritesToggle").setAttribute("aria-pressed",String(savedOnly));render()});
$("#resetFilters").addEventListener("click",()=>{filter="all";query="";savedOnly=false;$("#searchInput").value="";$("#favoritesToggle").classList.remove("active");$$(".filter-tab").forEach(x=>x.classList.toggle("active",x.dataset.filter==="all"));render()});
$("#lightboxClose").addEventListener("click",close);$("#lightboxBackdrop").addEventListener("click",close);$("#navPrev").addEventListener("click",()=>move(-1));$("#navNext").addEventListener("click",()=>move(1));
document.addEventListener("keydown",e=>{if(e.key==="/"&&!["INPUT","TEXTAREA"].includes(document.activeElement.tagName)&&!viewer.classList.contains("open")){e.preventDefault();$("#searchInput").focus()}if(!viewer.classList.contains("open"))return;if(e.key==="Escape")close();if(e.key==="ArrowLeft")move(-1);if(e.key==="ArrowRight")move(1)});
let sx=0;viewer.addEventListener("touchstart",e=>sx=e.changedTouches[0].clientX,{passive:true});viewer.addEventListener("touchend",e=>{let dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>55)move(dx>0?-1:1)},{passive:true});
function theme(t){document.body.classList.toggle("dark",t==="dark");$("#themeBtn").textContent=t==="dark"?"☾":"☼";$("#themeBtn").setAttribute("aria-label",t==="dark"?"Switch to light theme":"Switch to dark theme")}
let saved=localStorage.getItem(THEME)||"light";theme(saved);$("#themeBtn").addEventListener("click",()=>{saved=saved==="light"?"dark":"light";localStorage.setItem(THEME,saved);theme(saved)});
$("#year").textContent=new Date().getFullYear();render();