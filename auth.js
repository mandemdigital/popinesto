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
  const {data:invite,error:inviteError}=await client.from("cafe_owner_invites").select("cafe_id").maybeSingle();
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
   const {data:cafes,error}=await client.from("cafes").select("id,name,slug,address,neighborhood,status,website").eq("owner_id",user.id).order("name");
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
    const reservationHtml=rows.length?rows.map(r=>`<article class="reservation-row"><div><h3>${esc(r.guest_name)} · ${r.party_size} ${r.party_size===1?"osoba":"osoba"}</h3><p>${esc(r.reservation_date)} u ${esc(String(r.reservation_time).slice(0,5))} · ${esc(r.guest_phone)}</p><p>${esc(r.note||"Bez napomene")} · Status: <b>${esc(statusLabel(r.status))}</b></p></div><div class="reservation-actions">${r.status==="pending"?'<button type="button" data-reservation="'+r.id+'" data-status="confirmed">Potvrdi</button><button type="button" data-reservation="'+r.id+'" data-status="declined">Odbij</button>':""}</div></article>`).join(""):'<p>Nema rezervacija za ovaj lokal.</p>';
    return `<section class="owner-cafe"><article><span class="status">${esc(statusLabel(cafe.status))}</span><h2>${esc(cafe.name)}</h2><p>${esc(cafe.address||cafe.neighborhood||"Beograd")} · <a href="https://mandem.digital" target="_blank" rel="noopener">mandem.digital</a></p></article><div class="owner-stats"><div class="stat-card"><strong>${uniqueViews}</strong><span>Jedinstvenih pregleda (browsera)</span></div><div class="stat-card"><strong>${reservations.count||rows.length}</strong><span>Aktuelne rezervacije</span></div><div class="stat-card"><strong>${pending}</strong><span>Rezervacija na čekanju</span></div></div><h2>Rezervacije</h2>${reservationHtml}</section>`;
   }));
   panel.innerHTML=blocks.join("");
  }catch(err){document.getElementById("dashboardMessage").textContent="Nije moguće učitati statistiku: "+(err.message||"greška");}
 }
 if(panel)loadDashboard();
 panel?.addEventListener("click",async e=>{
  const b=e.target.closest("[data-reservation]");if(!b||!client)return;
  b.disabled=true;const id=b.dataset.reservation,status=b.dataset.status;
  const {error}=await client.from("reservations").update({status}).eq("id",id);
  if(error){b.disabled=false;alert("Promena statusa nije uspela: "+error.message);return}
  loadDashboard();
 });
 const logout=document.getElementById("logoutButton");
 if(logout)logout.addEventListener("click",async()=>{if(client)await client.auth.signOut();location.href="index.html"});
 function statusLabel(s){return ({pending:"ČEKA POTVRDU",confirmed:"POTVRĐENA",declined:"ODBIJENA",cancelled:"OTKAZANA",completed:"ZAVRŠENA",published:"OBJAVLJEN",rejected:"ODBIJEN",suspended:"SUSPENDOVAN"})[s]||String(s||"").toUpperCase()}
})();