const fallbackCafes=[
 {name:"Atelier Coffee",slug:"atelier-coffee",neighborhood:"Vračar",description:"Demonstracioni profil: miran specialty coffee koncept sa fokusom na kvalitetna zrna i sporiji početak dana.",price_level:2,cover_image_url:"https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=900&q=85",kind:"specialty"},
 {name:"Zrno Studio",slug:"zrno-studio",neighborhood:"Dorćol",description:"Demonstracioni profil: mali coffee roastery koncept za ljubitelje espresso napitaka i filter kafe.",price_level:2,cover_image_url:"https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85",kind:"specialty"},
 {name:"Mali Ritual",slug:"mali-ritual",neighborhood:"Savamala",description:"Demonstracioni profil: savremeni gradski cafe zamišljen za susrete, razgovore i lagani brunch.",price_level:3,cover_image_url:"https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=85",kind:"social"},
 {name:"Dvorište 21",slug:"dvoriste-21",neighborhood:"Vračar",description:"Demonstracioni profil: koncept baštenskog kafića za mirniju pauzu i sedenje na otvorenom.",price_level:2,cover_image_url:"https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=85",kind:"garden"},
 {name:"Kafa i Priča",slug:"kafa-i-prica",neighborhood:"Centar",description:"Demonstracioni profil: coffee and brunch mesto za svakodnevna okupljanja i opušten doručak.",price_level:3,cover_image_url:"https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=85",kind:"social"},
 {name:"Mali Kadar",slug:"mali-kadar",neighborhood:"Dorćol",description:"Demonstracioni profil: miran cafe koncept za duža popodneva i rad uz kafu.",price_level:3,cover_image_url:"https://images.unsplash.com/photo-1493857671505-72967e2e2760?auto=format&fit=crop&w=900&q=85",kind:"work"}
];
const kindFor=c=>c.category||({ "atelier-coffee":"specialty","zrno-studio":"specialty","mali-ritual":"social","dvoriste-21":"garden","kafa-i-prica":"cafe","mali-kadar":"work" }[c.slug]||"cafe");
const categoryLabels={specialty:"Specialty kafa",cafe:"Kafić",garden:"Bašta i terasa",work:"Za rad",social:"Za druženje",cocktail:"Koktel bar",pub:"Pab",lounge:"Lounge bar"};
const tagFor=c=>categoryLabels[kindFor(c)]||"Otkrij mesto";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const grid=document.getElementById("cafeGrid");
const client=window.supabase&&window.POPINESTO_CONFIG?window.supabase.createClient(window.POPINESTO_CONFIG.supabaseUrl,window.POPINESTO_CONFIG.supabaseAnonKey):null;
const STORAGE_KEY="popinesto:favorites";
let cafes=[],activeFilter="all",query="",area="",price="",favorites=[],currentPage=1,amenities=[],amenityLinks={},selectedAmenity="",ratingStats={},cafeMap=null;
const PAGE_SIZE=15;
try{favorites=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]")}catch{}
function renderFeatured(){
 const track=document.getElementById("featuredTrack");if(!track)return;
 const shuffled=[...cafes].sort(()=>Math.random()-.5).slice(0,8);
 if(!shuffled.length){track.innerHTML="";return}
 const makeCards=items=>items.map(c=>{
  const photo=c.cover_image_url||fallbackCafes.find(x=>x.slug===c.slug)?.cover_image_url||"";
  return `<a class="featured-card" href="lokal.html?slug=${encodeURIComponent(c.slug)}"><img src="${esc(photo)}" alt="" loading="lazy"><span class="featured-card-shade"></span><span class="featured-card-name">${esc(c.name)}</span><span class="featured-card-arrow">↗</span></a>`;
 }).join("");
 track.innerHTML=`<div class="featured-group">${makeCards(shuffled)}</div><div class="featured-group" aria-hidden="true">${makeCards(shuffled)}</div><div class="featured-group" aria-hidden="true">${makeCards(shuffled)}</div>`;
 initFeaturedCarousel(track);
}
function initFeaturedCarousel(track){
 const viewport=track.closest(".featured-marquee");if(!viewport)return;
 if(track._featuredFrame)cancelAnimationFrame(track._featuredFrame);
 const first=track.querySelector(".featured-group");if(!first)return;
 let loopWidth=first.getBoundingClientRect().width,maxOffset=0,offset=0,velocity=0,lastTime=0,pointerDown=false,startX=0,lastX=0,lastMoveTime=0,dragged=false;
 const baseSpeed=34;
 track.style.animation="none";track.style.transform="translate3d(0,0,0)";
 const measure=()=>{maxOffset=Math.max(0,track.scrollWidth-viewport.clientWidth)};measure();const wrap=()=>{if(maxOffset<=0){offset=0;return}if(offset>=maxOffset)offset=0;else if(offset<0)offset=maxOffset;};
 const frame=now=>{
  if(!lastTime)lastTime=now;
  const dt=Math.min((now-lastTime)/1000,.05);lastTime=now;
  if(!pointerDown){offset+=baseSpeed*dt+velocity*dt;velocity*=Math.pow(.12,dt);if(Math.abs(velocity)<.15)velocity=0;wrap();track.style.transform=`translate3d(${-offset}px,0,0)`;}
  track._featuredFrame=requestAnimationFrame(frame);
 };
 const resize=()=>{loopWidth=first.getBoundingClientRect().width;measure();wrap();};
 if("ResizeObserver" in window){track._featuredResize=new ResizeObserver(resize);track._featuredResize.observe(first)}
 viewport.addEventListener("pointerdown",e=>{
  if(e.pointerType==="mouse"&&e.button!==0)return;
  pointerDown=true;startX=lastX=e.clientX;lastMoveTime=performance.now();dragged=false;velocity=0;viewport.setPointerCapture?.(e.pointerId);
 });
 viewport.addEventListener("pointermove",e=>{
  if(!pointerDown)return;
  const dx=e.clientX-lastX;offset-=dx;lastX=e.clientX;lastMoveTime=performance.now();
  if(Math.abs(e.clientX-startX)>7)dragged=true;
  wrap();track.style.transform=`translate3d(${-offset}px,0,0)`;
 });
 const finish=e=>{
  if(!pointerDown)return;pointerDown=false;
  const elapsed=Math.max(16,performance.now()-lastMoveTime);
  const swipe=e.clientX-lastX;
  velocity=Math.max(-1700,Math.min(1700,(-swipe/elapsed)*1000));
  if(Math.abs(velocity)<30&&dragged)velocity=(startX>e.clientX?420:-420);
  if(dragged){viewport.dataset.dragged="true";setTimeout(()=>delete viewport.dataset.dragged,80)}
 };
 viewport.addEventListener("pointerup",finish);viewport.addEventListener("pointercancel",finish);
 viewport.addEventListener("click",e=>{if(viewport.dataset.dragged==="true"){e.preventDefault();e.stopPropagation()}},true);
 track._featuredFrame=requestAnimationFrame(frame);
}
function render(){
 const list=cafes.filter(c=>(activeFilter==="all"||(activeFilter==="favorites"?favorites.includes(c.slug):kindFor(c)===activeFilter))&&(!area||c.neighborhood===area)&&(!price||String(c.price_level||2)===price)&&(!selectedAmenity||(amenityLinks[c.id]||[]).includes(selectedAmenity))&&[c.name,c.neighborhood,c.description].join(" ").toLocaleLowerCase("sr").includes(query.toLocaleLowerCase("sr")));
 const pageCount=Math.max(1,Math.ceil(list.length/PAGE_SIZE));
 currentPage=Math.min(Math.max(1,currentPage),pageCount);
 const first=(currentPage-1)*PAGE_SIZE;
 const pageItems=list.slice(first,first+PAGE_SIZE);
 document.getElementById("resultCount").textContent=list.length+" "+(list.length===1?"mesto":"mesta");
 grid.innerHTML=pageItems.length?pageItems.map(c=>{const saved=favorites.includes(c.slug);const rating=ratingStats[c.id]||{avg:0,count:0};const ratingLabel=rating.count?`<span class="card-rating">★ ${rating.avg.toFixed(1)} <small>(${rating.count})</small></span>`:`<span class="card-rating muted-rating">Još bez ocena</span>`;const photo=c.cover_image_url||fallbackCafes.find(x=>x.slug===c.slug)?.cover_image_url||"";return `<article class="cafe-card"><div class="cafe-image-wrap"><a class="cafe-image-link" href="lokal.html?slug=${encodeURIComponent(c.slug)}" aria-label="Pogledaj lokal ${esc(c.name)}"><img src="${esc(photo)}" alt="Ambijent lokala ${esc(c.name)}" loading="lazy"><span class="tag">${esc(tagFor(c))}</span>${c.featured?'<span class="featured-tag">Izdvojeno</span>':""}</a><button class="favorite-button${saved?" is-saved":""}" type="button" data-favorite="${esc(c.slug)}" aria-label="${saved?"Ukloni iz sačuvanih":"Sačuvaj"}: ${esc(c.name)}" aria-pressed="${saved}">${saved?"♥":"♡"}</button></div><div class="cafe-info"><div class="cafe-meta"><span>${esc(c.neighborhood||"Beograd")} · Beograd</span><span>✳ ${"€".repeat(c.price_level||2)}</span></div><div class="card-rating-row">${ratingLabel}</div><h3><a href="lokal.html?slug=${encodeURIComponent(c.slug)}">${esc(c.name)}</a></h3><p class="cafe-short">${esc(c.description||"Detalji o lokalu.")}</p><div class="cafe-bottom"><span>PopiNesto izbor</span><a href="lokal.html?slug=${encodeURIComponent(c.slug)}">Pogledaj lokal ↗</a></div></div></article>`}).join(""):'<p class="empty">Nema rezultata. Pokušaj sa drugim pojmom ili delom grada.</p>';
 const pagination=document.getElementById("pagination");
 if(pagination){pagination.innerHTML=pageCount>1?`<button type="button" data-page="${currentPage-1}" ${currentPage===1?"disabled":""} aria-label="Prethodna strana">← Prethodna</button><span>Strana ${currentPage} od ${pageCount}</span><button type="button" data-page="${currentPage+1}" ${currentPage===pageCount?"disabled":""} aria-label="Sledeća strana">Sledeća →</button>`:"";pagination.hidden=pageCount<=1;}
 const fb=document.querySelector('[data-filter="favorites"]');if(fb)fb.textContent="Sačuvana mesta ("+favorites.length+")";
 const areaSelect=document.getElementById("areaSelect");if(areaSelect){const chosen=area;areaSelect.innerHTML="";const all=document.createElement("option");all.value="";all.textContent="Svi delovi grada";areaSelect.appendChild(all);[...new Set(cafes.map(c=>c.neighborhood).filter(Boolean))].sort((x,y)=>x.localeCompare(y,"sr")).forEach(n=>{const o=document.createElement("option");o.value=n;o.textContent=n;areaSelect.appendChild(o)});areaSelect.value=chosen;}
 const amenitySelect=document.getElementById("amenitySelect");if(amenitySelect){const chosen=selectedAmenity;amenitySelect.innerHTML="";const all=document.createElement("option");all.value="";all.textContent="Sve pogodnosti";amenitySelect.appendChild(all);amenities.forEach(a=>{const o=document.createElement("option");o.value=a.id;o.textContent=a.name;amenitySelect.appendChild(o)});amenitySelect.value=chosen;}
}
async function loadCafes(){
 const status=document.getElementById("resultCount");
 try{
  if(!client) throw new Error("Supabase klijent nije učitan. Proveri CDN skriptu i konfiguraciju.");
  const {data,error}=await client.from("cafes").select("*").eq("status","published").order("name",{ascending:true}).range(0,999);
  if(error) throw error;
  if(!Array.isArray(data)||data.length===0) throw new Error("Supabase je vratio prazan katalog.");
  cafes=data.map(c=>({...c,neighborhood:c.neighborhood||c.address||"Beograd"}));
  const [ar,lr]=await Promise.all([client.from("amenities").select("id,name,slug,icon").order("name"),client.from("cafe_amenities").select("cafe_id,amenity_id")]);
  if(ar.error)throw ar.error;if(lr.error)throw lr.error;amenities=ar.data||[];amenityLinks={};(lr.data||[]).forEach(x=>{if(!amenityLinks[x.cafe_id])amenityLinks[x.cafe_id]=[];amenityLinks[x.cafe_id].push(x.amenity_id)});
  const {data:reviewRows}=await client.from("reviews").select("cafe_id,rating").eq("status","published");ratingStats={};(reviewRows||[]).forEach(r=>{const s=ratingStats[r.cafe_id]||(ratingStats[r.cafe_id]={sum:0,count:0,avg:0});s.sum+=Number(r.rating);s.count++;s.avg=s.sum/s.count});
  render();renderFeatured();
 }catch(error){
  console.error("PopiNesto katalog nije učitan iz Supabase-a:",error);
  cafes=fallbackCafes;
  ratingStats={};render();renderFeatured();
  if(status) status.textContent="Katalog trenutno nije dostupan — pokušaj ponovo kasnije."; 
  const note=document.querySelector(".demo-note");
  if(note) note.textContent="Podaci o lokalima se trenutno ne učitavaju. Osveži stranicu za novi pokušaj."; 
 }
}
document.getElementById("searchForm").addEventListener("submit",e=>{e.preventDefault();query=document.getElementById("searchInput").value.trim();area=document.getElementById("areaSelect").value;price=document.getElementById("priceSelect")?.value||"";currentPage=1;render();document.getElementById("otkrij").scrollIntoView({behavior:"smooth"})});
document.getElementById("amenitySelect")?.addEventListener("change",e=>{selectedAmenity=e.target.value;currentPage=1;render()});
document.getElementById("filters").addEventListener("click",e=>{const b=e.target.closest("button[data-filter]");if(!b)return;activeFilter=b.dataset.filter;currentPage=1;document.querySelectorAll(".filters button").forEach(x=>x.classList.toggle("active",x===b));render()});
document.getElementById("pagination")?.addEventListener("click",e=>{const b=e.target.closest("button[data-page]");if(!b||b.disabled)return;currentPage=Number(b.dataset.page);render();document.getElementById("otkrij").scrollIntoView({behavior:"smooth",block:"start"})});
grid.addEventListener("click",e=>{const b=e.target.closest("[data-favorite]");if(!b)return;e.preventDefault();const slug=b.dataset.favorite;favorites=favorites.includes(slug)?favorites.filter(x=>x!==slug):[...favorites,slug];try{localStorage.setItem(STORAGE_KEY,JSON.stringify(favorites))}catch{}render()});
function renderCafeMap(){
 const el=document.getElementById("cafeMap");if(!el||!window.L)return;
 if(!cafeMap){cafeMap=L.map(el,{scrollWheelZoom:false}).setView([44.805,20.45],12);L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(cafeMap);}
 cafeMap.eachLayer(layer=>{if(layer instanceof L.Marker)cafeMap.removeLayer(layer)});
 const points=cafes.filter(c=>c.latitude!==null&&c.latitude!==undefined&&c.longitude!==null&&c.longitude!==undefined&&Number.isFinite(Number(c.latitude))&&Number.isFinite(Number(c.longitude)));
 points.forEach(c=>{const link="lokal.html?slug="+encodeURIComponent(c.slug);const marker=L.marker([Number(c.latitude),Number(c.longitude)]).addTo(cafeMap);marker.bindPopup('<strong>'+esc(c.name)+'</strong><br>'+esc(c.address||c.neighborhood||"Beograd")+'<br><a href="'+link+'">Pogledaj lokal ↗</a>')});
 if(points.length===1)cafeMap.setView([Number(points[0].latitude),Number(points[0].longitude)],14);else if(points.length>1)cafeMap.fitBounds(points.map(c=>[Number(c.latitude),Number(c.longitude)]),{padding:[30,30]});
}
const originalRender=render;
render=function(){originalRender();renderCafeMap()};
loadCafes();
