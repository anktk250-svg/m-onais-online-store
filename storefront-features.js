import {getApp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {getFirestore,collection,getDocsFromServer,query,where,getDocFromServer,doc} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
const db=getFirestore(getApp()),$=id=>document.getElementById(id);
let ads=[],offerIndex=0,wideIndex=0,flashIndex=0,wideTimer=null,flashTimer=null,offerTimer=null;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const imageCache=new Map();
const img=a=>a.imageData||a.imageUrl||("mo-ad-image:"+a.id);
async function fetchAdImage(id){if(!imageCache.has(id)){const request=getDocFromServer(doc(db,"advertisementImages",id)).then(s=>s.exists()?String(s.data().imageData||""):"").catch(e=>{imageCache.delete(id);console.warn("Advertisement image could not load; a later view may retry:",id,e);return "";});imageCache.set(id,request);}return imageCache.get(id);}
function bindAdImages(root=document){const nodes=root.querySelectorAll('img[src^="mo-ad-image:"]');if(!nodes.length)return;const load=async el=>{const id=el.getAttribute("src").slice("mo-ad-image:".length);const data=await fetchAdImage(id);if(data){el.src=data;}else{el.style.display="none";}};if(!("IntersectionObserver" in window)){nodes.forEach(load);return;}const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){observer.unobserve(entry.target);load(entry.target);}});},{rootMargin:"180px"});nodes.forEach(el=>observer.observe(el));}
function target(a){
 if(a.targetType==="none")return;
 const id=String(a.targetId||"").trim();
 if(a.targetType==="category"&&id){
  const x=[...document.querySelectorAll(".navinner a[data-cat]")].find(n=>String(n.dataset.cat||"").trim().toLowerCase()===id.toLowerCase());
  if(x){x.click();$("products")?.scrollIntoView({behavior:"smooth",block:"start"});}
  else $("categories")?.scrollIntoView({behavior:"smooth",block:"start"});
  return;
 }
 if(a.targetType==="product"&&id){
  const all=[...document.querySelectorAll(".navinner a[data-cat]")].find(n=>n.dataset.cat==="All");
  if(all)all.click();
  $("products")?.scrollIntoView({behavior:"smooth",block:"start"});
  const open=()=>{const x=[...document.querySelectorAll("#productGrid [data-product-id]")].find(n=>String(n.dataset.productId)===id);if(x)x.click();};
  requestAnimationFrame(open);
  return;
 }
 const u=String(a.targetUrl||"").trim();
 if(u.startsWith("#"))document.querySelector(u)?.scrollIntoView({behavior:"smooth",block:"start"});
 else if(/^https?:\/\//i.test(u))window.location.assign(u);
 else $("products")?.scrollIntoView({behavior:"smooth",block:"start"});
}
function card(a,light){return '<button class="mo-offer-card" type="button" data-ad-id="'+esc(a.id)+'">'+(img(a)?'<img src="'+esc(img(a))+'" alt="" loading="lazy" decoding="async">':'<span class="mo-offer-gift">🎁</span>')+'<span class="mo-offer-copy"><b>'+esc(a.title||"Special offer")+'</b><small>'+esc(a.subtitle||"Tap to explore")+'</small></span>'+(light?'<span class="mo-offer-arrow">›</span>':'')+'</button>';}
function detail(a){const l=$("moOfferDetail");l.innerHTML='<div class="mo-offer-dialog" role="dialog" aria-modal="true"><button class="mo-offer-close" type="button">×</button>'+(img(a)?'<img class="mo-offer-detail-image" src="'+esc(img(a))+'" alt="">':'')+'<span class="mo-offer-label">M.ONAIS SPECIAL OFFER</span><h2>'+esc(a.title||"Special offer")+'</h2><p>'+esc(a.subtitle||"")+'</p><button class="mo-offer-action" type="button">View Offer ➜</button></div>';l.classList.add("show");bindAdImages(l);l.querySelector(".mo-offer-close").onclick=()=>l.classList.remove("show");l.querySelector(".mo-offer-action").onclick=()=>{l.classList.remove("show");target(a);};}
function allOffers(){const l=$("moOffersList"),list=ads.filter(a=>["top-offer","flash-sale","daily-choice"].includes(a.placement));l.innerHTML='<div class="mo-offers-dialog" role="dialog" aria-modal="true"><button class="mo-offer-close" type="button">×</button><span class="mo-offer-label">M.ONAIS</span><h2>Special Offers & Deals</h2><p>Browse current offers from our shop.</p>'+(list.length?'<div class="mo-offers-grid">'+list.map(a=>card(a,false)).join("")+'</div>':'<p class="mo-offers-empty">No special offers have been added yet.</p>')+'</div>';l.classList.add("show");bindAdImages(l);l.querySelector(".mo-offer-close").onclick=()=>l.classList.remove("show");l.querySelectorAll("[data-ad-id]").forEach(b=>b.onclick=()=>{const a=list.find(x=>x.id===b.dataset.adId);l.classList.remove("show");if(a)target(a);});}
function topOfferImages(){
 return ads.filter(a=>["top-offer","daily-choice"].includes(a.placement)&&!!img(a));
}
function showTopOffer(){
 const top=topOfferImages();
 const rail=$("moOfferRail");
 if(!rail)return;
 if(!top.length){
  rail.innerHTML="";
  return;
 }
 offerIndex=((offerIndex%top.length)+top.length)%top.length;
 const a=top[offerIndex];
 rail.innerHTML='<button class="mo-offer-card mo-offer-image-only" type="button" data-ad-id="'+esc(a.id)+'"><img src="'+esc(img(a))+'" alt="'+esc(a.title||"Special offer")+'" loading="eager" decoding="async" fetchpriority="high"></button>';
 bindAdImages(rail);
 const button=rail.querySelector("[data-ad-id]");
 if(button)button.onclick=()=>target(a);
}
function showFlash(){
 const flashBox=document.querySelector('[data-ad-slot="flash-sale"]');
 if(!flashBox)return;
 const matches=ads.filter(a=>a.placement==="flash-sale");
 const flash=matches.filter(a=>!!img(a));
 if(!flash.length){
  flashBox.innerHTML=matches.length
   ? '<div class="mo-led-empty">سیل بینر کی انٹری مل گئی، لیکن اس کے ساتھ تصویر موجود نہیں۔ ایڈمن پینل میں تصویر دوبارہ محفوظ کریں۔</div>'
   : '<div class="mo-led-empty">فعال سیل بینر ویب سائٹ کو نہیں ملا۔ ایڈمن پینل میں Placement کو “سیل بینر” منتخب کرکے محفوظ کریں۔</div>';
  return;
 }
 const a=flash[flashIndex%flash.length];
 flashBox.innerHTML='<button class="mo-wide-ad" type="button" data-flash-id="'+esc(a.id)+'"><img src="'+esc(img(a))+'" alt="'+esc(a.title||"Sale offer")+'" loading="eager" decoding="async" fetchpriority="high"></button>';
 bindAdImages(flashBox);
 flashBox.querySelector("button").onclick=()=>target(a);
}
function render(){
 showTopOffer();
 const hero=ads.filter(a=>a.placement==="wide-banner"&&!!img(a));
 const track=$("adCarouselTrack"),dots=$("adDots");
 if(track){
  if(hero.length){
   window.moAdsHeroReady=true;
   wideIndex=wideIndex%hero.length;
   track.innerHTML=hero.map((a,i)=>'<article class="ad-slide '+(i===wideIndex?'is-active':'')+'" data-mo-hero-id="'+esc(a.id)+'" role="button" tabindex="0"><div class="ad-slide-image"><img src="'+esc(img(a))+'" alt="'+esc(a.title||"Advertisement")+'" decoding="async" loading="'+(i===wideIndex?'eager':'lazy')+'" fetchpriority="'+(i===wideIndex?'high':'auto')+'">'+(a.overlayText||a.overlaySubtext?'<div class="mo-hero-overlay mo-font-'+esc(a.overlayFont||"urdu")+' mo-size-'+esc(a.overlaySize||"medium")+'" style="--mo-hero-text-color:'+esc(a.overlayColor||"#ffffff")+'"><strong>'+esc(a.overlayText||"")+'</strong>'+(a.overlaySubtext?'<span>'+esc(a.overlaySubtext)+'</span>':'')+'</div>':'')+'</div></article>').join("");
   if(dots)dots.innerHTML=hero.map((a,i)=>'<button type="button" class="ad-dot '+(i===wideIndex?'active':'')+'" data-mo-hero-dot="'+i+'" aria-label="Show advertisement '+(i+1)+'"></button>').join("");
   bindAdImages(track);
   track.querySelectorAll("[data-mo-hero-id]").forEach(b=>{const open=()=>{const a=hero.find(x=>x.id===b.dataset.moHeroId);if(a)target(a);};b.addEventListener("click",open);b.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open();}});});
   dots?.querySelectorAll("[data-mo-hero-dot]").forEach(b=>b.onclick=e=>{e.stopPropagation();showWide(Number(b.dataset.moHeroDot));});
  }else{
   /* No separately uploaded wide banner: keep the existing product-based
      featured carousel visible instead of replacing it with an empty state. */
   window.moAdsHeroReady=false;
  }
 }
 showFlash();
 const daily=ads.filter(a=>a.placement==="daily-choice");
 const dailyBox=document.querySelector('[data-ad-slot="daily-choice"]');
 if(dailyBox){
  dailyBox.innerHTML=daily.map(a=>'<button class="mo-wide-ad" type="button" data-daily-id="'+esc(a.id)+'">'+(img(a)?'<img src="'+esc(img(a))+'" alt="'+esc(a.title||"Offer")+'" loading="lazy" decoding="async">':'<span>'+esc(a.title||"Special offer")+'</span>')+'</button>').join("");
  bindAdImages(dailyBox);
  dailyBox.querySelectorAll("[data-daily-id]").forEach(b=>b.onclick=()=>{const a=daily.find(x=>x.id===b.dataset.dailyId);if(a)target(a);});
 }
}
function showWide(index){
 const hero=ads.filter(a=>a.placement==="wide-banner"&&!!img(a));
 if(!hero.length)return;
 wideIndex=(index+hero.length)%hero.length;
 const track=$("adCarouselTrack"),dots=$("adDots");
 track?.querySelectorAll("[data-mo-hero-id]").forEach((b,i)=>b.classList.toggle("is-active",i===wideIndex));
 dots?.querySelectorAll("[data-mo-hero-dot]").forEach((b,i)=>b.classList.toggle("active",i===wideIndex));
}
function service(title,body){const l=$("moServiceInfo");l.innerHTML='<div class="mo-service-dialog" role="dialog" aria-modal="true"><button class="mo-offer-close" type="button">×</button><h2>'+esc(title)+'</h2><p>'+esc(body)+'</p><button class="mo-service-contact" type="button">Contact M.Onais</button></div>';l.classList.add("show");bindAdImages(l);l.querySelector(".mo-offer-close").onclick=()=>l.classList.remove("show");l.querySelector(".mo-service-contact").onclick=()=>{l.classList.remove("show");window.contactWhatsApp?.();};}
async function loadActiveAds(){
 if(adsLoading)return;
 adsLoading=true;
 try{
  const s=await getDocsFromServer(query(collection(db,"advertisements"),where("active","==",true)));
  ads=s.docs.map(d=>({id:d.id,...d.data()})).filter(a=>a.active===true).sort((a,b)=>Number(a.sortOrder||0)-Number(b.sortOrder||0));
  render();
  clearInterval(offerTimer);clearInterval(wideTimer);clearInterval(flashTimer);
  const top=topOfferImages();
  if(top.length>1)offerTimer=setInterval(()=>{if(document.hidden)return;offerIndex=(offerIndex+1)%top.length;showTopOffer();},4000);
  if(ads.filter(a=>a.placement==="wide-banner"&&!!img(a)).length>1)wideTimer=setInterval(()=>{if(!document.hidden)showWide(wideIndex+1);},4500);
  const flashAds=ads.filter(a=>a.placement==="flash-sale"&&!!img(a));
  if(flashAds.length>1)flashTimer=setInterval(()=>{if(document.hidden)return;flashIndex=(flashIndex+1)%flashAds.length;showFlash();},5000);
 }catch(e){
  console.error("M.Onais advertisement loading failed:",e);
  const flashBox=document.querySelector('[data-ad-slot="flash-sale"]');
  if(flashBox)flashBox.innerHTML='<div class="mo-led-empty">سیل بینر لوڈ نہیں ہو سکا۔ انٹرنیٹ بحال ہونے پر خود دوبارہ کوشش ہوگی۔</div>';
 }finally{adsLoading=false;}
}
let adsLoading=false;
document.addEventListener("DOMContentLoaded",async()=>{
 $("moWhatsappRibbon")?.addEventListener("click",()=>window.contactWhatsApp?.());
 document.querySelectorAll("[data-mo-service]").forEach(b=>b.addEventListener("click",()=>service(b.dataset.title,b.dataset.body)));
 document.querySelectorAll("[data-mo-nav]").forEach(b=>b.addEventListener("click",()=>{const a=b.dataset.moNav;if(a==="home")window.scrollTo({top:0,behavior:"smooth"});if(a==="catalogue")window.location.href="./all-products.html";if(a==="messages")window.contactWhatsApp?.();if(a==="categories")$("categories")?.scrollIntoView({behavior:"smooth"});if(a==="offers")allOffers();if(a==="cart")window.openCart?.();if(a==="account")service("Customer Support","Customer account sign-in is not enabled yet. Contact M.Onais for product availability and order support.");document.querySelectorAll("[data-mo-nav]").forEach(x=>x.classList.toggle("active",x===b));}));
 ["moOfferDetail","moOffersList","moServiceInfo"].forEach(id=>$(id)?.addEventListener("click",e=>{if(e.target.id===id)e.currentTarget.classList.remove("show");}));
 document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelectorAll(".mo-offer-layer").forEach(x=>x.classList.remove("show"));});
 await loadActiveAds();
 window.addEventListener("online",()=>loadActiveAds());
});
