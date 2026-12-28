(() => {
 const cfg=window.POPINESTO_CONFIG||{};
 const ready=window.supabase&&cfg.supabaseUrl&&cfg.supabaseAnonKey&&!cfg.supabaseUrl.startsWith("UNESI_")&&!cfg.supabaseAnonKey.startsWith("UNESI_");
 const client=ready?window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey):null;
 const message=document.getElementById("formMessage");
 function say(text,error=false){if(message){message.textContent=text;message.className="form-message"+(error?" error":"")}}
 function slugify(s){return s.toLocaleLowerCase("sr").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"dj").replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,"")}
 async function createOwnerRecords(user){
  const m=user.user_metadata||{};
  if(!m.cafe_name)return;
  const {error:profileError}=await client.from("profiles").upsert({id:user.id,full_name:m.full_name||"",phone:m.phone||""},{onConflict:"id"});
  if(profileError)throw profileError;
  const {data:existing,error:readError}=await client.from("cafes").select("id").eq("owner_id",user.id).limit(1);
  if(readError)throw readError;
  if(existing&&existing.length)return;
  const slug=slugify(m.cafe_name)+"-"+user.id.slice(0,6);
  const {error}=await client.from("cafes").insert({owner_id:user.id,name:m.cafe_name,slug,address:m.address||"",neighborhood:m.neighborhood||"",city:"Beograd",description:m.description||"",phone:m.phone||"",status:"pending"});
  if(error)throw error;
 }
 const register=document.getElementById("registerForm");
 if(register)register.addEventListener("submit",async e=>{e.preventDefault();if(!client){say("Poveži Supabase u fajlu supabase-config.js pre registracije.",true);return}const f=new FormData(register);const submit=register.querySelector("button[type=submit]");submit.disabled=true;submit.textContent="Slanje...";try{const {data,error}=await client.auth.signUp({email:f.get("email"),password:f.get("password"),options:{emailRedirectTo:new URL("partneri.html",location.href).href,data:{full_name:f.get("fullName"),phone:f.get("phone"),cafe_name:f.get("cafeName"),address:f.get("address"),neighborhood:f.get("neighborhood"),description:f.get("description")}}});if(error)throw error;if(data.session&&data.user){await createOwnerRecords(data.user);location.href="partneri.html"}else{say("Prijava je kreirana. Proveri email i potvrdi adresu, zatim se prijavi na partnerski nalog.")}}catch(err){say(err.message||"Registracija nije uspela. Pokušaj ponovo.",true)}finally{submit.disabled=false;submit.textContent="Pošalji prijavu ↗"}});
 const login=document.getElementById("loginForm");
 if(login)login.addEventListener("submit",async e=>{e.preventDefault();if(!client){say("Poveži Supabase u fajlu supabase-config.js pre prijave.",true);return}const f=new FormData(login);const submit=login.querySelector("button");submit.disabled=true;try{const {data,error}=await client.auth.signInWithPassword({email:f.get("email"),password:f.get("password")});if(error)throw error;await createOwnerRecords(data.user);location.href="partneri.html"}catch(err){say(err.message||"Prijava nije uspela.",true)}finally{submit.disabled=false}});
 const panel=document.getElementById("cafePanel");
 if(panel){(async()=>{if(!client){location.href="prijava.html";return}const {data:{user}}=await client.auth.getUser();if(!user){location.href="prijava.html";return}try{await createOwnerRecords(user);const {data,error}=await client.from("cafes").select("name,address,neighborhood,status").eq("owner_id",user.id);if(error)throw error;document.getElementById("dashboardMessage").textContent="Prijavljen si kao "+user.email+". Ovde možeš da pratiš status svog lokala.";panel.innerHTML=data&&data.length?data.map(c=>'<article><span class="status">'+statusLabel(c.status)+'</span><h2>'+escapeHtml(c.name)+'</h2><p>'+escapeHtml(c.address)+' · '+escapeHtml(c.neighborhood)+'</p></article>').join(""):"Nema prijavljenih lokala na ovom nalogu."}catch(err){document.getElementById("dashboardMessage").textContent="Nije moguće učitati podatke: "+err.message}})()}
 const logout=document.getElementById("logoutButton");if(logout)logout.addEventListener("click",async()=>{if(client)await client.auth.signOut();location.href="index.html"});
 function statusLabel(status){return ({pending:"ČEKA PREGLED",published:"OBJAVLJEN",rejected:"ODBIJEN",suspended:"SUSPENDOVAN"})[status]||String(status||"").toUpperCase()}
 function escapeHtml(s){return String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
})();