(() => {
 const cfg=window.POPINESTO_CONFIG||{}, client=window.supabase&&cfg.supabaseUrl?window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey):null;
 const root=document.getElementById("cafeDetail"), slug=new URLSearchParams(location.search).get("slug");
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const today=new Date().toLocaleDateString("en-CA");
 function say(t,error=false){const el=document.getElementById("bookingMessage");if(el){el.textContent=t;el.className="form-message"+(error?" error":"")}}
 async function init(){
  if(!client||!slug){root.innerHTML='<section class="detail-hero"><div><h1>Lokal nije pronađen.</h1><a class="underlink" href="index.html">Nazad na početnu</a></div></section>';return}
  const {data:cafe,error}=await client.from("cafes").select("id,name,slug,description,address,neighborhood,phone,website,instagram,facebook,whatsapp,tiktok,cover_image_url,gallery_image_urls,price_level,opening_hours,menu_url,menu_items,latitude,longitude").eq("slug",slug).eq("status","published").maybeSingle();
  if(error||!cafe){root.innerHTML='<section class="detail-hero"><div><h1>Lokal nije pronađen.</h1><a class="underlink" href="index.html">Nazad na početnu</a></div></section>';return}
  document.title=cafe.name+" — PopiNesto";
  const fallback="https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1400&q=85";
  const safeUrl=value=>{try{const u=new URL(String(value||""));return ["https:","http:"].includes(u.protocol)?u.href:""}catch{return ""}};
  const photos=[...new Set([...(Array.isArray(cafe.gallery_image_urls)?cafe.gallery_image_urls:[]),cafe.cover_image_url].map(safeUrl).filter(Boolean))];
  if(!photos.length)photos.push(fallback);
  const mapQuery=[cafe.name,cafe.address,cafe.neighborhood,"Beograd"].filter(Boolean).join(", ");
  const hasCoords=Number.isFinite(Number(cafe.latitude))&&Number.isFinite(Number(cafe.longitude));
  const mapUrl=hasCoords?"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(cafe.latitude+","+cafe.longitude):"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(mapQuery);
  const mapEmbed=hasCoords?"https://maps.google.com/maps?q="+encodeURIComponent(cafe.latitude+","+cafe.longitude)+"&z=16&output=embed":"https://maps.google.com/maps?q="+encodeURIComponent(mapQuery)+"&output=embed";
  const dayOrder=["ponedeljak","utorak","sreda","četvrtak","petak","subota","nedelja"];
  const dayAliases={"monday":"ponedeljak","tuesday":"utorak","wednesday":"sreda","thursday":"četvrtak","friday":"petak","saturday":"subota","sunday":"nedelja"};
  const normalizeDay=day=>{const key=String(day).trim().toLocaleLowerCase("sr-RS");return dayAliases[key]||key};
  const hours=cafe.opening_hours&&typeof cafe.opening_hours==="object"?Object.entries(cafe.opening_hours).sort(([a],[b])=>{const ai=dayOrder.indexOf(normalizeDay(a)),bi=dayOrder.indexOf(normalizeDay(b));return (ai<0?99:ai)-(bi<0?99:bi)}):[];
  const hoursHtml=hours.length?'<section class="profile-panel"><h3>Radno vreme</h3><div class="hours-list">'+hours.map(([day,time])=>'<div><span>'+esc(day)+'</span><strong>'+esc(time)+'</strong></div>').join("")+'</div></section>':'<section class="profile-panel"><h3>Radno vreme</h3><p>Radno vreme još nije potvrđeno.</p></section>';
  let menuItems=Array.isArray(cafe.menu_items)?cafe.menu_items:[];
  if(!menuItems.length&&typeof cafe.menu_items==="string"){try{const parsed=JSON.parse(cafe.menu_items);if(Array.isArray(parsed))menuItems=parsed}catch{}}
  const groupedMenu=menuItems.filter(x=>x&&typeof x==="object"&&!Array.isArray(x)&&Array.isArray(x.items));
  const renderMenuItem=item=>{
   if(typeof item==="string"){
    const match=item.trim().match(/^(.*?)\s+(\d+(?:[.,]\d+)?\s*(?:din(?:ara)?|rsd|€|eur))$/i);
    return '<div class="menu-row"><span>'+esc(match?match[1].trim():item)+'</span>'+(match?'<strong>'+esc(match[2].trim())+'</strong>':'')+'</div>';
   }
   if(!item||typeof item!=="object")return "";
   return '<div class="menu-row"><span>'+esc(item.name||item.title||"")+'</span><strong>'+esc(item.price||"")+'</strong></div>';
  };
  const MENU_PREVIEW_CATEGORIES=4, MENU_PREVIEW_ITEMS_PER_CATEGORY=4;
  const hasGroupedMenu=groupedMenu.length>0;
  const menuCount=hasGroupedMenu?groupedMenu.reduce((n,g)=>n+g.items.length,0):menuItems.length;
  const renderGroups=(groups)=>groups.map(group=>group.items&&group.items.length
    ?'<div class="menu-category"><h4>'+esc(group.category||group.name||"Ponuda")+'</h4><div class="menu-list">'+group.items.map(renderMenuItem).join("")+'</div></div>'
    :"").join("");
  let previewHtml="",remainderHtml="",previewCount=0,remainderCount=0;
  if(hasGroupedMenu){
   const previewGroups=groupedMenu.slice(0,MENU_PREVIEW_CATEGORIES).map(group=>({...group,items:(group.items||[]).slice(0,MENU_PREVIEW_ITEMS_PER_CATEGORY)}));
   const remainderGroups=groupedMenu.map((group,index)=>({...group,items:(group.items||[]).slice(index<MENU_PREVIEW_CATEGORIES?MENU_PREVIEW_ITEMS_PER_CATEGORY:0)}));
   previewCount=previewGroups.reduce((n,g)=>n+g.items.length,0);
   remainderCount=remainderGroups.reduce((n,g)=>n+g.items.length,0);
   previewHtml=renderGroups(previewGroups);
   remainderHtml=renderGroups(remainderGroups);
  }else{
   previewCount=Math.min(4,menuItems.length);
   remainderCount=Math.max(0,menuItems.length-previewCount);
   previewHtml='<div class="menu-list">'+menuItems.slice(0,previewCount).map(renderMenuItem).join("")+'</div>';
   remainderHtml='<div class="menu-list">'+menuItems.slice(previewCount).map(renderMenuItem).join("")+'</div>';
  }
  const officialMenuLink=cafe.menu_url&&safeUrl(cafe.menu_url)?'<a class="underlink" href="'+esc(safeUrl(cafe.menu_url))+'" target="_blank" rel="noopener noreferrer">Otvori zvanični meni ↗</a>':"";
  const menuPreview=menuCount?previewHtml:'<p>Cene nisu javno objavljene u dostupnom meniju. Pogledaj zvaničnu ponudu lokala.</p>';
  const menuHtml='<section class="profile-panel" id="cenovnik"><h3>Cenovnik i meni</h3>'+menuPreview+
   (remainderCount>0?'<button class="menu-more-button" type="button" id="openFullMenu">Ceo meni <span aria-hidden="true">↗</span></button>':officialMenuLink)+
   '</section>'+
   (remainderCount>0?'<dialog class="full-menu-dialog" id="fullMenuDialog" aria-labelledby="fullMenuTitle"><div class="full-menu-header"><div><p class="eyebrow">PONUDA LOKALA</p><h2 id="fullMenuTitle">'+esc(cafe.name)+' — ceo meni</h2></div><button class="menu-dialog-close" type="button" id="closeFullMenu" aria-label="Zatvori meni">×</button></div><div class="full-menu-content">'+(hasGroupedMenu?renderGroups(groupedMenu):'<div class="menu-list">'+menuItems.map(renderMenuItem).join("")+'</div>')+officialMenuLink+'</div></dialog>':"");
  const isComingSoon=cafe.slug==="cafeteria";
  const socialIcons=[["Telefon",cafe.phone,"phone"],["Instagram",cafe.instagram,"instagram"],["Facebook",cafe.facebook,"facebook"],["WhatsApp",cafe.whatsapp,"whatsapp"],["TikTok",cafe.tiktok,"tiktok"]].map(([label,value,type])=>{let href="";if(type==="phone"){href=String(value||"").trim()?"tel:"+String(value).replace(/[^0-9+]/g,""):""}else if(type==="whatsapp"){const raw=String(value||"").trim();href=safeUrl(raw)||(/^\+?[\d\s()-]+$/.test(raw)?"https://wa.me/"+raw.replace(/\D/g,""):"")}else{href=safeUrl(value)}if(!href)return "";const icons={phone:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 11.2 19a19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"/></svg>',instagram:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle class="social-fill" cx="18" cy="6" r="1"/></svg>',facebook:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8z"/></svg>',whatsapp:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.7A8.5 8.5 0 1 1 20.5 11.5z"/><path d="M9 8.5c.5 2.5 2 4 4.5 5l1.2-1.2 2 1c-.3 1.5-1.3 2.2-2.8 2-3.5-.6-6.3-3.4-6.8-6.8-.2-1.5.5-2.5 2-2.8l1 2z"/></svg>',tiktok:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.2 3v11.1a4.1 4.1 0 1 1-3.4-4.05" stroke="#25F4EE" transform="translate(-1 1)"/><path d="M14.2 3v11.1a4.1 4.1 0 1 1-3.4-4.05" stroke="#FE2C55" transform="translate(1 -.5)"/><path d="M14.2 3v11.1a4.1 4.1 0 1 1-3.4-4.05"/><path d="M14.2 3c.5 3 2.2 4.8 5.1 5.1"/></svg>'};return '<a class="social-icon" href="'+esc(href)+'" target="'+(type==="phone"?"_self":"_blank")+'" rel="noopener noreferrer" aria-label="'+label+'">'+icons[type]+'</a>'}).filter(Boolean).join("");
  root.innerHTML=`<section class="detail-hero"><div class="detail-copy"><p class="eyebrow">${esc(cafe.neighborhood||"Beograd")} · BEOGRAD</p><h1>${esc(cafe.name)}<br><em>Dobro mesto.</em></h1><p>${esc(cafe.description||"Informacije o ovom lokalu biće uskoro dopunjene.")}</p><p class="micro">Cenovni rang: ${"€".repeat(cafe.price_level||2)}</p><div class="detail-links">${safeUrl(cafe.website)?'<a href="'+esc(safeUrl(cafe.website))+'" target="_blank" rel="noopener noreferrer">Sajt lokala ↗</a>':""}${isComingSoon?"":'<a href="#rezervacija">Rezerviši sto ↓</a>'}</div>${socialIcons?'<div class="social-links">'+socialIcons+'</div>':'<p class="micro">Društvene mreže lokala biće dodate uskoro.</p>'}</div><div class="gallery"><img class="gallery-main" src="${esc(photos[0])}" alt="Fotografija lokala ${esc(cafe.name)}" id="galleryImage"><button class="gallery-arrow prev" type="button" aria-label="Prethodna fotografija" data-gallery-prev>‹</button><button class="gallery-arrow next" type="button" aria-label="Sledeća fotografija" data-gallery-next>›</button><div class="gallery-count" id="galleryCount">1 / ${photos.length}</div><div class="gallery-dots">${photos.map((_,i)=>'<button type="button" data-gallery-index="'+i+'" aria-label="Fotografija '+(i+1)+'" class="'+(i===0?"active":"")+'"></button>').join("")}</div></div></section><section class="detail-body"><div><p class="eyebrow">UPOZNAJ MESTO</p><h2>Vreme je za<br><em>dobar trenutak.</em></h2><p class="lead">${esc(cafe.description||"Detaljnije informacije o lokalu biće uskoro dostupne.")}</p><p class="micro">${esc(cafe.address||cafe.neighborhood||"Beograd")}</p>${hoursHtml}${menuHtml}<div class="map-heading"><h2>Pronađi nas.</h2><a class="underlink" href="${esc(mapUrl)}" target="_blank" rel="noopener noreferrer">Otvori u Google mapama ↗</a></div><div class="map-frame"><iframe title="Lokacija lokala ${esc(cafe.name)} na Google mapama" src="${esc(mapEmbed)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div></div>${isComingSoon?'<div class="booking-card"><p class="eyebrow">USKORO</p><h2 id="rezervacija">Rezervacije nakon otvaranja.</h2><p class="fine-print">Caféteria je na zvaničnom sajtu označena kao beogradska lokacija u najavi. Rezervacije će biti uključene kada poslovnica počne sa radom.</p></div>':`<form class="booking-card" id="bookingForm"><p class="eyebrow">REZERVACIJA</p><h2 id="rezervacija">Rezerviši sto.</h2><p class="fine-print">Pošalji zahtev za rezervaciju. Lokal će potvrditi termin direktno sa tobom.</p><label>Ime i prezime<input name="guest_name" required minlength="2" maxlength="100" autocomplete="name"></label><label>Telefon<input name="guest_phone" type="tel" required minlength="5" maxlength="40" autocomplete="tel"></label><label>E-mail<input name="guest_email" type="email" required maxlength="254" autocomplete="email"></label><div class="booking-grid"><label>Datum<input name="reservation_date" type="date" min="${today}" required></label><label>Vreme<input name="reservation_time" type="time" required></label></div><label>Broj osoba<select name="party_size" required>${Array.from({length:20},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+' '+(i===0?'osoba':i<4?'osobe':'osoba')+'</option>').join("")}</select></label><label>Napomena (opciono)<textarea name="note" rows="3" maxlength="500" placeholder="Posebne želje ili napomene..."></textarea></label><button class="button full" type="submit">Pošalji zahtev ↗</button><p id="bookingMessage" class="form-message" role="status"></p></form>`}</section>`;
  const fullMenuDialog=document.getElementById("fullMenuDialog");
  const openFullMenu=document.getElementById("openFullMenu");
  const closeFullMenu=document.getElementById("closeFullMenu");
  if(fullMenuDialog&&openFullMenu){
   openFullMenu.addEventListener("click",()=>fullMenuDialog.showModal());
   closeFullMenu?.addEventListener("click",()=>fullMenuDialog.close());
   fullMenuDialog.addEventListener("click",event=>{if(event.target===fullMenuDialog)fullMenuDialog.close()});
  }
  if(!isComingSoon){
  root.insertAdjacentHTML("beforeend",'<section class="reviews-section" id="ocene"><div class="reviews-heading"><div><p class="eyebrow">UTISCI GOSTIJU</p><h2>Ocene i <em>recenzije.</em></h2><p id="reviewSummary" class="muted">Učitavamo utiske...</p></div></div><div class="reviews-layout"><div id="reviewsList" class="reviews-list"></div><form id="reviewForm" class="review-form"><h3>Ostavi ocenu</h3><p class="fine-print">Nije potrebna registracija. Recenzija će biti prikazana nakon provere.</p><label>Ime<input name="guest_name" required minlength="2" maxlength="60" autocomplete="name"></label><label>Ocena<select name="rating" required><option value="5">★★★★★ · Odlično</option><option value="4">★★★★ · Vrlo dobro</option><option value="3">★★★ · Dobro</option><option value="2">★★ · Može bolje</option><option value="1">★ · Loše</option></select></label><label>Recenzija (opciono)<textarea name="comment" rows="4" maxlength="1000" placeholder="Podeli svoje iskustvo..."></textarea></label><button class="button full" type="submit">Pošalji recenziju ↗</button><p id="reviewMessage" class="form-message" role="status"></p></form></div></section>');
  const reviewsList=document.getElementById("reviewsList"),reviewSummary=document.getElementById("reviewSummary");
  async function loadReviews(){const {data,error}=await client.from("reviews").select("guest_name,rating,comment,created_at").eq("cafe_id",cafe.id).eq("status","published").order("created_at",{ascending:false}).limit(50);if(error){reviewSummary.textContent="Recenzije trenutno nisu dostupne.";return}const rows=data||[];if(!rows.length){reviewSummary.textContent="Još nema javnih recenzija. Budi prvi koji će oceniti ovaj lokal.";reviewsList.innerHTML='<p class="empty">Još nema objavljenih recenzija.</p>';return}const avg=rows.reduce((s,r)=>s+Number(r.rating),0)/rows.length;reviewSummary.textContent="★ "+avg.toFixed(1)+" od 5 · "+rows.length+" "+(rows.length===1?"ocena":"ocena");reviewsList.innerHTML=rows.map(r=>'<article class="review-item"><div class="review-top"><strong>'+esc(r.guest_name||"Gost")+'</strong><span>'+("★".repeat(Number(r.rating)))+'</span></div><p>'+esc(r.comment||"")+'</p><small>'+new Date(r.created_at).toLocaleDateString("sr-RS")+'</small></article>').join("")}
  loadReviews();
  document.getElementById("reviewForm").addEventListener("submit",async e=>{e.preventDefault();const form=e.currentTarget,button=form.querySelector("button"),msg=document.getElementById("reviewMessage");button.disabled=true;button.textContent="Šaljem...";try{const fd=new FormData(form);const {error}=await client.from("reviews").insert({cafe_id:cafe.id,user_id:null,guest_name:String(fd.get("guest_name")).trim(),rating:Number(fd.get("rating")),comment:String(fd.get("comment")||"").trim()||null,status:"pending"});if(error)throw error;form.reset();msg.textContent="Hvala! Recenzija je poslata i biće objavljena nakon provere."}catch(err){msg.textContent="Nismo uspeli da pošaljemo recenziju. "+(err.message||"Pokušaj ponovo.");msg.classList.add("error")}finally{button.disabled=false;button.textContent="Pošalji recenziju ↗"}});
  }
  let photoIndex=0;const galleryImage=document.getElementById("galleryImage"),galleryCount=document.getElementById("galleryCount");
  const showPhoto=i=>{photoIndex=(i+photos.length)%photos.length;galleryImage.src=photos[photoIndex];galleryCount.textContent=(photoIndex+1)+" / "+photos.length;root.querySelectorAll("[data-gallery-index]").forEach((b,n)=>b.classList.toggle("active",n===photoIndex))};
  root.querySelector("[data-gallery-prev]")?.addEventListener("click",()=>showPhoto(photoIndex-1));
  root.querySelector("[data-gallery-next]")?.addEventListener("click",()=>showPhoto(photoIndex+1));
  root.querySelectorAll("[data-gallery-index]").forEach(b=>b.addEventListener("click",()=>showPhoto(Number(b.dataset.galleryIndex))));
  let visitor;try{visitor=localStorage.getItem("popinesto:visitor")}catch{}
  if(!visitor){visitor=crypto.randomUUID?crypto.randomUUID():String(Date.now())+"-"+Math.random().toString(36).slice(2);try{localStorage.setItem("popinesto:visitor",visitor)}catch{}}
  await client.from("cafe_page_views").upsert({cafe_id:cafe.id,visitor_key:visitor},{onConflict:"cafe_id,visitor_key",ignoreDuplicates:true});
  const bookingForm=document.getElementById("bookingForm");
  if(bookingForm) bookingForm.addEventListener("submit",async e=>{
   e.preventDefault();const form=e.currentTarget,button=form.querySelector("button");button.disabled=true;button.textContent="Šaljem...";
   try{const fd=new FormData(form);const {data:{user}}=await client.auth.getUser();const payload={cafe_id:cafe.id,user_id:user?.id||null,guest_name:fd.get("guest_name").trim(),guest_phone:fd.get("guest_phone").trim(),guest_email:fd.get("guest_email").trim(),reservation_date:fd.get("reservation_date"),reservation_time:fd.get("reservation_time"),party_size:Number(fd.get("party_size")),note:fd.get("note").trim(),status:"pending"};const {error:insertError}=await client.from("reservations").insert(payload);if(insertError)throw insertError;form.reset();say("Zahtev za rezervaciju je poslat. Lokal treba da potvrdi termin.");}
   catch(err){say("Nismo uspeli da pošaljemo rezervaciju: "+(err.message||"pokušaj ponovo."),true)}
   finally{button.disabled=false;button.textContent="Pošalji zahtev ↗"}
  });
 }
 init().catch(err=>{console.error("PopiNesto detalji lokala nisu učitani:",err);if(root)root.innerHTML='<section class="detail-hero"><div class="detail-copy"><p class="eyebrow">POPINESTO · BEOGRAD</p><h1>Nešto je pošlo po zlu.</h1><p>Detalji lokala trenutno nisu mogli da se učitaju. Osveži stranicu ili se vrati na početnu.</p><a class="underlink" href="index.html">Nazad na početnu</a></div></section>';});
})();