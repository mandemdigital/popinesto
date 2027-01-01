(() => {
 const cfg=window.POPINESTO_CONFIG||{};
 const ready=window.supabase&&cfg.supabaseUrl&&cfg.supabaseAnonKey;
 const client=ready?window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey):null;
 const message=document.getElementById("formMessage");
 function say(t,error=false){if(message){message.textContent=t;message.className="form-message"+(error?" error":"")}}
 const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const login=document.getElementById("loginForm");
 if(login)login.addEventListener("submit",async e=>{
  e.preventDefault();if(!client){say("Supabase nije dostupan. Proveri konfiguraciju.",true);return}
  const f=new FormData(login),button=login.querySelector("button");button.disabled=true;
  try{const {error}=await client.auth.signInWithPassword({email:f.get("email"),password:f.get("password")});if(error)throw error;location.href="partneri.html"}
  catch(err){say(err.message||"Prijava nije uspela.",true)}finally{button.disabled=false}
 });
 const panel=document.getElementById("cafePanel");
 async function claimCafe(user){
  const {data:invite,error:inviteError}=await client.from("cafe_owner_invites").select("cafe_id").eq("email",user.email).maybeSingle();
  if(inviteError)throw inviteError;
  if(!invite)return;
  const {data:claimed,error}=await client.from("cafes").update({owner_id:user.id}).eq("id",invite.cafe_id).is("owner_id",null).select("id");
  if(error)throw error;
 }
 async function loadDashboard(){
  if(!client){location.href="prijava.html";return}
  const {data:{user},error:userError}=await client.auth.getUser();
  if(userError||!user){location.href="prijava.html";return}
  document.getElementById("dashboardMessage").textContent="Prijavljen si kao "+user.email+". Pregled lokala, poseta i rezervacija.";
  try{
   const now=new Date();
   const today=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
   await claimCafe(user);
   const {data:cafes,error}=await client.from("cafes").select("*").eq("owner_id",user.id).order("name");
   if(error)throw error;
   if(!cafes?.length){panel.innerHTML='<article><h2>Nema povezanog lokala</h2><p>Ovaj nalog još nije povezan sa lokalom. Obrati se PopiNesto administratoru.</p></article>';return}
   const blocks=await Promise.all(cafes.map(async cafe=>{
    const [views,reservations]=await Promise.all([
     client.from("cafe_page_views").select("id",{count:"exact",head:true}).eq("cafe_id",cafe.id),
     client.from("reservations").select("id,guest_name,guest_email,guest_phone,reservation_date,reservation_time,party_size,note,status,created_at",{count:"exact"}).eq("cafe_id",cafe.id).gte("reservation_date",today).order("reservation_date",{ascending:true}).order("reservation_time",{ascending:true}).limit(100)
    ]);
    if(views.error)throw views.error;if(reservations.error)throw reservations.error;
    const uniqueViews=views.count||0;
    const rows=reservations.data||[];
    const pending=rows.filter(r=>r.status==="pending").length;
    const galleryPhotos=(Array.isArray(cafe.gallery_image_urls)?cafe.gallery_image_urls:[]).filter(url=>{try{return ["https:","http:"].includes(new URL(String(url)).protocol)}catch{return false}});
    const reservationHtml=rows.length?rows.map(r=>`<article class="reservation-row"><div><h3>${esc(r.guest_name)} · ${r.party_size} ${r.party_size===1?"osoba":"osoba"}</h3><p>${esc(r.reservation_date)} u ${esc(String(r.reservation_time).slice(0,5))} · ${esc(r.guest_phone)}</p><p>${esc(r.note||"Bez napomene")} · Status: <b>${esc(statusLabel(r.status))}</b></p></div><div class="reservation-actions">${r.status==="pending"?'<button type="button" data-reservation="'+r.id+'" data-status="confirmed">Potvrdi</button><button type="button" data-reservation="'+r.id+'" data-status="declined">Odbij</button>':""}</div></article>`).join(""):'<p>Nema rezervacija za ovaj lokal.</p>';
    return `<section class="owner-cafe owner-profile">
<form class="cafe-profile-form owner-profile-form" data-cafe-profile="${esc(cafe.id)}">
<section class="detail-hero owner-detail-hero">
<div class="detail-copy">
<p class="eyebrow">UREĐIVANJE JAVNOG PROFILA · ${esc(statusLabel(cafe.status))}</p>
<label class="owner-field owner-name-field">Naziv lokala<input name="name" required maxlength="120" value="${esc(cafe.name||"")}" placeholder="Naziv lokala"></label>
<label class="owner-field">URL adresa profila (slug)<input name="slug" required pattern="[a-z0-9-]+" maxlength="140" value="${esc(cafe.slug||"")}" placeholder="naziv-lokala"></label>
<label class="owner-field">Opis lokala<textarea name="description" rows="4" maxlength="2000" placeholder="Opiši lokal, atmosferu i ponudu...">${esc(cafe.description||"")}</textarea></label>
<div class="detail-links owner-edit-links"><span>Ovde uređuješ sadržaj koji gosti vide na javnoj stranici.</span></div>
</div>
<div class="owner-gallery-block">
<div class="gallery owner-gallery-preview">
${galleryPhotos.length?'<img class="gallery-main" src="'+esc(galleryPhotos[0])+'" alt="Glavna fotografija lokala">':'<div class="owner-empty-photo">Dodaj fotografije svog lokala</div>'}
</div>
<div class="owner-gallery-editor"><h3>Fotografije lokala</h3><p>Označi fotografije koje želiš da zadržiš ili dodaj nove sa uređaja. Do 12 fotografija, najviše 8 MB po slici.</p><div class="owner-photo-grid">${galleryPhotos.map((url,index)=>`<label class="owner-photo-item"><img src="${esc(url)}" alt="Fotografija ${index+1}" loading="lazy"><span><input type="checkbox" data-keep-photo value="${esc(url)}" checked> Zadrži</span></label>`).join("")||"<p>Još nema dodatih fotografija.</p>"}</div><label>Dodaj linkove fotografija<textarea name="gallery_links" rows="3" placeholder="https://... (jedan link po redu)"></textarea></label><small>Možeš dodati direktne linkove do slika, svaki u novi red.</small><label>ILI dodaj fotografije sa uređaja<input name="gallery_files" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple></label><small>JPG, PNG, WEBP i GIF · najviše 8 MB po fajlu.</small></div>
</div>
</section>
<section class="detail-body owner-detail-body">
<div class="owner-profile-sections">
<p class="eyebrow">DETALJI LOKALA</p><h2>Uredi svoje <em>mesto.</em></h2>
<section class="profile-panel"><h3>Osnovne informacije</h3>
<label>Kategorija<select name="category"><option value="">Nije navedeno</option>${[["cafe","Kafić"],["pub","Pab"],["bar","Bar"],["restaurant","Restoran"],["cocktail","Koktel bar"],["lounge","Lounge bar"],["specialty","Specialty kafa"]].map(([v,l])=>'<option value="'+v+'" '+(cafe.category===v?'selected':'')+'>'+l+'</option>').join("")}</select></label>
<label>Adresa<input name="address" maxlength="250" value="${esc(cafe.address||"")}" placeholder="Ulica i broj"></label>
<label>Deo grada / naselje<input name="neighborhood" maxlength="120" value="${esc(cafe.neighborhood||"")}" placeholder="Npr. Dorćol"></label>
<label>Grad<input name="city" maxlength="100" value="${esc(cafe.city||"")}" placeholder="Grad"></label>
<div class="booking-grid"><label>Geografska širina<input name="latitude" type="number" step="any" value="${cafe.latitude??""}" placeholder="44.813985"></label><label>Geografska dužina<input name="longitude" type="number" step="any" value="${cafe.longitude??""}" placeholder="20.455629"></label></div>
<label>Cenovni rang<select name="price_level"><option value="">Nije navedeno</option>${[1,2,3,4].map(v=>'<option value="'+v+'" '+(Number(cafe.price_level)===v?'selected':'')+'>'+('€'.repeat(v))+'</option>').join("")}</select></label>
</section>
<section class="profile-panel"><h3>Radno vreme</h3><p>Unesi dane redom, od ponedeljka do nedelje, i vreme za svaki dan.</p><label>Radno vreme (JSON)<textarea name="opening_hours" rows="7" placeholder='{"ponedeljak":"08:00–22:00","utorak":"08:00–22:00"}'>${esc(JSON.stringify(Object.fromEntries(Object.entries(cafe.opening_hours&&typeof cafe.opening_hours==="object"?cafe.opening_hours:{}).sort(([a],[b])=>{const order=["ponedeljak","utorak","sreda","četvrtak","petak","subota","nedelja"];const norm=x=>String(x).trim().toLocaleLowerCase("sr-RS");const ai=order.indexOf(norm(a)),bi=order.indexOf(norm(b));return (ai<0?99:ai)-(bi<0?99:bi)})),null,2))}</textarea></label></section>
<section class="profile-panel"><h3>Cenovnik i meni</h3><p>Dodaj sekcije, a zatim pića i njihove cene. Na primer: Kafa, Pivo, Žestina.</p><div class="menu-editor" data-menu-editor>${(()=>{const raw=Array.isArray(cafe.menu_items)?cafe.menu_items:[];const groups=raw.filter(x=>x&&typeof x==="object"&&Array.isArray(x.items));if(groups.length)return groups.map(g=>'<div class="menu-editor-group" data-menu-group><div class="menu-editor-heading"><input data-menu-category aria-label="Naziv sekcije" value="'+esc(g.category||g.name||"")+'" placeholder="Naziv sekcije"><button type="button" class="menu-remove" data-menu-remove-group>Ukloni sekciju</button></div><div data-menu-rows>'+g.items.map(item=>'<div class="menu-editor-row" data-menu-row><input data-menu-name aria-label="Naziv stavke" value="'+esc(item.name||"")+'" placeholder="Naziv pića"><input data-menu-price aria-label="Cena" value="'+esc(item.price||"")+'" placeholder="Cena"><button type="button" class="menu-remove" data-menu-remove-item>×</button></div>').join("")+'</div><button type="button" class="menu-add-item" data-menu-add-item>+ Dodaj stavku</button></div>').join("");return raw.length?'<div class="menu-editor-group" data-menu-group><div class="menu-editor-heading"><input data-menu-category aria-label="Naziv sekcije" value="Ostalo" placeholder="Naziv sekcije"></div><div data-menu-rows>'+raw.map(item=>'<div class="menu-editor-row" data-menu-row><input data-menu-name aria-label="Naziv stavke" value="'+esc(typeof item==="string"?item:item.name||item.title||"")+'" placeholder="Naziv pića"><input data-menu-price aria-label="Cena" value="'+esc(typeof item==="object"?(item.price||""):"")+'" placeholder="Cena"><button type="button" class="menu-remove" data-menu-remove-item>×</button></div>').join("")+'</div><button type="button" class="menu-add-item" data-menu-add-item>+ Dodaj stavku</button></div>':""})()}</div><button type="button" class="menu-add-group" data-menu-add-group>+ Dodaj sekciju</button><label>Link ka kompletnom meniju<input name="menu_url" type="url" value="${esc(cafe.menu_url||"")}" placeholder="https://..."></label></section>
<section class="profile-panel"><h3>Kontakt i društvene mreže</h3><label>Telefon<input name="phone" type="tel" value="${esc(cafe.phone||"")}" placeholder="+381..."></label><label>Zvanični sajt<input name="website" type="url" value="${esc(cafe.website||"")}" placeholder="https://..."></label><label>Instagram URL<input name="instagram" type="url" value="${esc(cafe.instagram||"")}" placeholder="https://instagram.com/..."></label><label>Facebook URL<input name="facebook" type="url" value="${esc(cafe.facebook||"")}" placeholder="https://facebook.com/..."></label><label>WhatsApp link<input name="whatsapp" type="url" value="${esc(cafe.whatsapp||"")}" placeholder="https://wa.me/..."></label><label>TikTok URL<input name="tiktok" type="url" value="${esc(cafe.tiktok||"")}" placeholder="https://tiktok.com/@..."></label></section>
</div>
<aside class="owner-profile-side"><div class="booking-card owner-save-card"><p class="eyebrow">TVOJ JAVNI PROFIL</p><h2>Sačuvaj izmene.</h2><p class="fine-print">Sva popunjena polja biće prikazana gostima na stranici lokala. Prazna polja ostaju skrivena.</p><button class="button full" type="submit">Sačuvaj karticu ↗</button><p class="form-message" data-profile-message role="status"></p></div><div class="owner-stats"><div class="stat-card"><strong>${uniqueViews}</strong><span>Jedinstvenih pregleda</span></div><div class="stat-card"><strong>${reservations.count||rows.length}</strong><span>Aktuelne rezervacije</span></div><div class="stat-card"><strong>${pending}</strong><span>Rezervacija na čekanju</span></div></div><div class="owner-amenities"><h2>Pogodnosti lokala</h2><p>Označi samo pogodnosti koje lokal zaista nudi.</p><div class="amenity-checks" data-amenities="${esc(cafe.id)}"></div><p class="form-message" data-amenity-message></p></div></aside>
</section>
</form>
<section class="owner-reservations"><h2>Rezervacije</h2>${reservationHtml}</section>
`;
   }));
   panel.innerHTML=blocks.join("");
   const {data:allAmenities,error:allError}=await client.from("amenities").select("id,name,icon").order("name");if(allError)throw allError;
   for(const cafe of cafes){const host=panel.querySelector("[data-amenities=\""+cafe.id+"\"]");if(!host)continue;const {data:assigned,error:assignedError}=await client.from("cafe_amenities").select("amenity_id").eq("cafe_id",cafe.id);if(assignedError)throw assignedError;const chosen=new Set((assigned||[]).map(x=>x.amenity_id));host.innerHTML=(allAmenities||[]).map(a=>"<label><input type=\"checkbox\" data-amenity-id=\""+a.id+"\" "+(chosen.has(a.id)?"checked":"")+"> "+esc(a.name)+"</label>").join("");}
  }catch(err){document.getElementById("dashboardMessage").textContent="Nije moguće učitati statistiku: "+(err.message||"greška");}
 }
 if(panel)loadDashboard();
 panel?.addEventListener("submit",async e=>{
  const form=e.target.closest("[data-cafe-profile]");if(!form)return;
  e.preventDefault();const button=form.querySelector('button[type="submit"]'),msg=form.querySelector("[data-profile-message]"),fd=new FormData(form);
  button.disabled=true;button.textContent="Čuvam...";
  const existingGallery=[...form.querySelectorAll("[data-keep-photo]:checked")].map(input=>input.value);
  const files=[...fd.getAll("gallery_files")].filter(file=>file instanceof File&&file.size>0);
  const linkedGallery=String(fd.get("gallery_links")||"").split(/\\r?\\n/).map(x=>x.trim()).filter(Boolean);
  const validUrl=x=>{try{const u=new URL(x);return ["https:","http:"].includes(u.protocol)}catch{return false}};
  const allowedTypes=["image/jpeg","image/png","image/webp","image/gif"];
  if(existingGallery.some(x=>!validUrl(x))){msg.textContent="Jedna od postojećih fotografija ima neispravnu adresu.";msg.className="form-message error";button.disabled=false;button.textContent="Sačuvaj karticu ↗";return}
  if(linkedGallery.some(x=>!validUrl(x))){msg.textContent="Proveri linkove fotografija — svaki mora biti ispravna http ili https adresa.";msg.className="form-message error";button.disabled=false;button.textContent="Sačuvaj karticu ↗";return}
  if(files.some(file=>!allowedTypes.includes(file.type))){msg.textContent="Dozvoljene su samo JPG, PNG, WEBP i GIF fotografije.";msg.className="form-message error";button.disabled=false;button.textContent="Sačuvaj podatke ↗";return}
  if(files.some(file=>file.size>8*1024*1024)){msg.textContent="Svaka fotografija mora biti manja od 8 MB.";msg.className="form-message error";button.disabled=false;button.textContent="Sačuvaj podatke ↗";return}
  if(new Set([...existingGallery,...linkedGallery]).size+files.length>12){msg.textContent="Možeš imati najviše 12 fotografija ukupno. Ukloni neku postojeću ili dodaj manje novih.";msg.className="form-message error";button.disabled=false;button.textContent="Sačuvaj podatke ↗";return}
  let openingHours,menuItems;
  try{openingHours=JSON.parse(String(fd.get("opening_hours")||"{}"));if(!openingHours||typeof openingHours!=="object"||Array.isArray(openingHours))throw new Error("Radno vreme mora biti JSON objekat.");}catch(err){msg.textContent="Neispravno radno vreme: "+err.message;msg.className="form-message error";button.disabled=false;button.textContent="Sačuvaj karticu ↗";return}
  menuItems=[...form.querySelectorAll("[data-menu-group]")].map(group=>({category:String(group.querySelector("[data-menu-category]")?.value||"").trim(),items:[...group.querySelectorAll("[data-menu-row]")].map(row=>({name:String(row.querySelector("[data-menu-name]")?.value||"").trim(),price:String(row.querySelector("[data-menu-price]")?.value||"").trim()})).filter(item=>item.name||item.price)})).filter(group=>group.category&&group.items.length);
  const numberOrNull=value=>String(value??"").trim()===""?null:Number(value);
  const payload={name:String(fd.get("name")||"").trim(),slug:String(fd.get("slug")||"").trim().toLowerCase(),description:String(fd.get("description")||"").trim()||null,category:String(fd.get("category")||"").trim()||null,address:String(fd.get("address")||"").trim()||null,neighborhood:String(fd.get("neighborhood")||"").trim()||null,city:String(fd.get("city")||"").trim()||null,latitude:numberOrNull(fd.get("latitude")),longitude:numberOrNull(fd.get("longitude")),price_level:numberOrNull(fd.get("price_level")),phone:String(fd.get("phone")||"").trim()||null,website:String(fd.get("website")||"").trim()||null,facebook:String(fd.get("facebook")||"").trim()||null,instagram:String(fd.get("instagram")||"").trim()||null,whatsapp:String(fd.get("whatsapp")||"").trim()||null,tiktok:String(fd.get("tiktok")||"").trim()||null,menu_url:String(fd.get("menu_url")||"").trim()||null,menu_items:menuItems,opening_hours:openingHours};
  for(const key of ["website","instagram","facebook","whatsapp","tiktok","menu_url"])if(payload[key]&&!validUrl(payload[key])){msg.textContent="Unesi ispravne URL adrese društvenih mreža.";msg.className="form-message error";button.disabled=false;button.textContent="Sačuvaj podatke ↗";return}
  try{
   const uploaded=[];
   for(const file of files){
    const extension=({ "image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif" })[file.type];
    const path=form.dataset.cafeProfile+"/"+crypto.randomUUID()+"."+extension;
    const {error:uploadError}=await client.storage.from("cafe-photos").upload(path,file,{contentType:file.type,cacheControl:"31536000",upsert:false});
    if(uploadError)throw uploadError;
    uploaded.push(client.storage.from("cafe-photos").getPublicUrl(path).data.publicUrl);
   }
   payload.gallery_image_urls=[...new Set([...existingGallery,...linkedGallery,...uploaded])];
   payload.cover_image_url=payload.gallery_image_urls[0]||null;
   const {error}=await client.from("cafes").update(payload).eq("id",form.dataset.cafeProfile);
   if(error)throw error;
   msg.textContent="Podaci i fotografije su sačuvani. Izmene su odmah dostupne na javnom profilu.";
   msg.className="form-message";
   loadDashboard();
  }catch(err){msg.textContent="Čuvanje nije uspelo: "+(err.message||"greška");msg.className="form-message error"}
  button.disabled=false;button.textContent="Sačuvaj podatke ↗";
 });
 panel?.addEventListener("click",e=>{const addGroup=e.target.closest("[data-menu-add-group]");if(addGroup){const group=document.createElement("div");group.className="menu-editor-group";group.dataset.menuGroup="";group.innerHTML='<div class="menu-editor-heading"><input data-menu-category placeholder="Npr. Kafa"><button type="button" class="menu-remove" data-menu-remove-group>Ukloni sekciju</button></div><div data-menu-rows></div><button type="button" class="menu-add-item" data-menu-add-item>+ Dodaj stavku</button>';addGroup.previousElementSibling.append(group);group.querySelector("input").focus();return;}const addItem=e.target.closest("[data-menu-add-item]");if(addItem){const row=document.createElement("div");row.className="menu-editor-row";row.dataset.menuRow="";row.innerHTML='<input data-menu-name placeholder="Naziv pića"><input data-menu-price placeholder="Cena"><button type="button" class="menu-remove" data-menu-remove-item>×</button>';addItem.previousElementSibling.append(row);row.querySelector("input").focus();return;}if(e.target.closest("[data-menu-remove-group]"))e.target.closest("[data-menu-group]").remove();if(e.target.closest("[data-menu-remove-item]"))e.target.closest("[data-menu-row]").remove();});
panel?.addEventListener("change",async e=>{const input=e.target.closest("[data-amenity-id]");if(!input||!client)return;const host=input.closest("[data-amenities]"),msg=host?.parentElement.querySelector("[data-amenity-message]");input.disabled=true;try{if(input.checked){const result=await client.from("cafe_amenities").insert({cafe_id:host.dataset.amenities,amenity_id:input.dataset.amenityId});if(result.error&&result.error.code!=="23505")throw result.error;}else{const result=await client.from("cafe_amenities").delete().eq("cafe_id",host.dataset.amenities).eq("amenity_id",input.dataset.amenityId);if(result.error)throw result.error;}if(msg)msg.textContent="Pogodnosti su ažurirane.";}catch(err){input.checked=!input.checked;if(msg){msg.textContent="Izmena nije uspela: "+err.message;msg.className="form-message error";}}finally{input.disabled=false;}});
 panel?.addEventListener("click",async e=>{
  const b=e.target.closest("[data-reservation]");if(!b||!client)return;
  b.disabled=true;const id=b.dataset.reservation,status=b.dataset.status;
  const {error}=await client.from("reservations").update({status}).eq("id",id);
  if(error){b.disabled=false;alert("Promena statusa nije uspela: "+error.message);return}
  loadDashboard();
 });
 const notifyButton=document.getElementById("enableNotifications");
 if(notifyButton&&("Notification" in window)){notifyButton.hidden=false;notifyButton.addEventListener("click",async()=>{const permission=await Notification.requestPermission();notifyButton.textContent=permission==="granted"?"Obaveštenja uključena":permission==="denied"?"Obaveštenja blokirana":"Uključi obaveštenja";});}
 let knownPending=new Set(),notificationPrimed=false;
 async function checkNewReservations(){if(!client||!("Notification" in window)||Notification.permission!=="granted")return;const result=await client.auth.getUser();const user=result.data.user;if(!user)return;const ownedResult=await client.from("cafes").select("id,name").eq("owner_id",user.id);const owned=ownedResult.data;if(!owned||!owned.length)return;const pendingResult=await client.from("reservations").select("id,cafe_id,guest_name,reservation_date,reservation_time").in("cafe_id",owned.map(c=>c.id)).eq("status","pending").gte("reservation_date",new Date().toISOString().slice(0,10)).order("created_at",{ascending:false}).limit(30);const pending=pendingResult.data;if(pendingResult.error||!pending)return;const current=new Set(pending.map(r=>r.id));if(notificationPrimed){for(const r of pending){if(!knownPending.has(r.id)){const cafe=owned.find(c=>c.id===r.cafe_id);new Notification("Nova rezervacija — "+(cafe?cafe.name:"PopiNesto"),{body:r.guest_name+" · "+r.reservation_date+" u "+String(r.reservation_time).slice(0,5)});}}}knownPending=current;notificationPrimed=true;}
 checkNewReservations();setInterval(checkNewReservations,45000);
 const logout=document.getElementById("logoutButton");
 if(logout)logout.addEventListener("click",async()=>{if(client)await client.auth.signOut();location.href="index.html"});
 function statusLabel(s){return ({pending:"ČEKA POTVRDU",confirmed:"POTVRĐENA",declined:"ODBIJENA",cancelled:"OTKAZANA",completed:"ZAVRŠENA",published:"OBJAVLJEN",rejected:"ODBIJEN",suspended:"SUSPENDOVAN"})[s]||String(s||"").toUpperCase()}
})();