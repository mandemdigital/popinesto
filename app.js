const cafes=[
 {name:"Atelier Coffee",area:"Vračar",type:"Specialty coffee",tag:"Za jutarnji ritual",price:"€€",photo:"photo-1445116572660-236099ec97a0",kind:"specialty"},
 {name:"Zrno Studio",area:"Dorćol",type:"Roastery",tag:"Za ljubitelje kafe",price:"€€",photo:"photo-1495474472287-4d71bcdd2085",kind:"specialty"},
 {name:"Mali Ritual",area:"Savamala",type:"Modern café",tag:"Za dobar razgovor",price:"€€€",photo:"photo-1501339847302-ac426a4a7cbb",kind:"brunch"},
 {name:"Dvorište 21",area:"Vračar",type:"Garden café",tag:"Za miran predah",price:"€€",photo:"photo-1509042239860-f550ce710b93",kind:"garden"},
 {name:"Kafa i Priča",area:"Centar",type:"Coffee & brunch",tag:"Za svaki dan",price:"€€€",photo:"photo-1554118811-1e0d58224f24",kind:"brunch"},
 {name:"Mali Kadar",area:"Dorćol",type:"Garden café",tag:"Za duga popodneva",price:"€€€",photo:"photo-1493857671505-72967e2e2760",kind:"work"}
];
const STORAGE_KEY="popinesto:favorites";
let activeFilter="all",query="",area="";
const grid=document.getElementById("cafeGrid");
function readFavorites(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]")}catch{return []}}
let favorites=readFavorites();
function saveFavorites(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(favorites))}catch{}}
function render(){
 const list=cafes.filter(c=>(activeFilter==="all"||(activeFilter==="favorites"?favorites.includes(c.name):c.kind===activeFilter))&&(area===""||c.area===area)&&[c.name,c.area,c.type,c.tag].join(" ").toLocaleLowerCase("sr").includes(query.toLocaleLowerCase("sr")));
 document.getElementById("resultCount").textContent=list.length+" "+(list.length===1?"mesto":list.length>=2&&list.length<=4?"mesta":"mesta");
 grid.innerHTML=list.length?list.map(c=>{
  const saved=favorites.includes(c.name);
  return `<article class="cafe-card"><div class="cafe-image"><img src="https://images.unsplash.com/${c.photo}?auto=format&fit=crop&w=900&q=80" alt="Ambijent lokala ${c.name}" loading="lazy"><span class="tag">${c.tag}</span><button class="favorite-button${saved?" is-saved":""}" type="button" data-favorite="${c.name}" aria-label="${saved?"Ukloni iz sačuvanih":"Sačuvaj"}: ${c.name}" aria-pressed="${saved}" title="${saved?"Ukloni iz sačuvanih":"Sačuvaj mesto"}">${saved?"♥":"♡"}</button></div><div class="cafe-info"><div class="cafe-meta"><span>${c.area} · ${c.type}</span><span>✳ Inspiracija</span></div><h3>${c.name}</h3><div class="cafe-bottom"><span>${c.price}</span><span>Detalji uskoro</span></div></div></article>`
 }).join(""):'<p class="empty">Nema rezultata. Pokušaj sa drugim pojmom ili delom grada.</p>';
 const favButton=document.querySelector('[data-filter="favorites"]');
 if(favButton)favButton.textContent="Sačuvana mesta ("+favorites.length+")";
}
document.getElementById("searchForm").addEventListener("submit",e=>{e.preventDefault();query=document.getElementById("searchInput").value.trim();area=document.getElementById("areaSelect").value;render();document.getElementById("otkrij").scrollIntoView({behavior:"smooth"})});
document.getElementById("filters").addEventListener("click",e=>{const b=e.target.closest("button[data-filter]");if(!b)return;activeFilter=b.dataset.filter;document.querySelectorAll(".filters button").forEach(x=>x.classList.toggle("active",x===b));render()});
grid.addEventListener("click",e=>{const button=e.target.closest("[data-favorite]");if(!button)return;const name=button.dataset.favorite;favorites=favorites.includes(name)?favorites.filter(x=>x!==name):[...favorites,name];saveFavorites();render()});
render();
