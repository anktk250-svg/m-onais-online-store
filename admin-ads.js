import {getApp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {getFirestore,collection,getDocs,addDoc,doc,updateDoc,deleteDoc,serverTimestamp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
const app=getApp(),auth=getAuth(app),db=getFirestore(app),$=id=>document.getElementById(id),ADMIN="anktk250@gmail.com";
let ads=[],editing=null;
const places={"top-offer":"آفر اشتہار","daily-choice":"آفر اشتہار (پرانا Daily Choice)","wide-banner":"عام اشتہار — اوپر بڑا بینر","flash-sale":"سیل بینر"};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function compress(file){return new Promise((ok,no)=>{const r=new FileReader();r.onerror=()=>no(Error("تصویر نہیں پڑھی جا سکی۔"));r.onload=()=>{const i=new Image();i.onerror=()=>no(Error("تصویر نہیں کھل سکی۔"));i.onload=()=>{const s=Math.min(1,1500/Math.max(i.width,i.height)),c=document.createElement("canvas");c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);const x=c.getContext("2d");if(!x){no(Error("تصویر تیار نہیں ہو سکی؛ دوبارہ کوشش کریں۔"));return;}x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);let q=.78,d="";for(let n=0;n<8;n++){d=c.toDataURL("image/jpeg",q);if(d.length<=620000)break;q-=.06;}if(!d||d.length>680000)no(Error("تصویر کا سائز ابھی بھی زیادہ ہے۔ براہِ کرم تصویر crop یا چھوٹی کرکے دوبارہ اپلوڈ کریں۔"));else ok(d);};i.src=r.result;};r.readAsDataURL(file);});}
function reset(){editing=null;$("moAdForm").reset();$("moAdImagePreview").style.display="none";$("moAdSave").textContent="اشتہار محفوظ کریں";$("moAdFormTitle").textContent="نیا اشتہار شامل کریں";setWideAdMode();}
function list(){const groups=[["moAdListOffer",["top-offer","daily-choice"],"ابھی کوئی آفر شامل نہیں کی گئی۔"],["moAdListWide",["wide-banner"],"ابھی کوئی بڑا اشتہار شامل نہیں کیا گیا۔"],["moAdListSale",["flash-sale"],"ابھی کوئی سیل بینر شامل نہیں کیا گیا۔"]];for(const [id,placements,empty] of groups){const h=$(id);if(!h)continue;const items=ads.filter(a=>placements.includes(a.placement));h.innerHTML=items.length?items.map(a=>'<article class="mo-admin-ad">'+(a.imageData?'<img src="'+esc(a.imageData)+'" alt="">':'<span>🎁</span>')+'<div class="mo-admin-ad-copy"><b>'+esc(a.title)+'</b><small>'+esc(places[a.placement]||a.placement)+' · '+(a.active?"فعال":"بند")+'</small><small>ترتیب: '+Number(a.sortOrder||0)+'</small></div><div class="mo-admin-ad-actions"><button type="button" data-edit="'+esc(a.id)+'">ترمیم</button><button type="button" data-toggle="'+esc(a.id)+'">'+(a.active?"بند کریں":"فعال کریں")+'</button><button type="button" data-delete="'+esc(a.id)+'">مکمل حذف کریں</button></div></article>').join(""):'<p class="muted">'+empty+'</p>';h.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>edit(b.dataset.edit));h.querySelectorAll("[data-toggle]").forEach(b=>b.onclick=()=>toggle(b.dataset.toggle));h.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>remove(b.dataset.delete));}}
async function load(){try{const s=await getDocs(collection(db,"advertisements"));ads=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>Number(a.sortOrder||0)-Number(b.sortOrder||0));list();$("moAdMessage").textContent="اشتہارات لوڈ ہوگئے۔";}catch(e){const msg="اشتہارات لوڈ نہیں ہوئے: "+(e.code||"")+" "+e.message+"۔ ایڈمن لاگ اِن اور Firestore Rules چیک کریں۔";for(const id of ["moAdListOffer","moAdListWide","moAdListSale"]){const h=$(id);if(h)h.textContent=msg;}$("moAdMessage").textContent=msg;}}
function edit(id){const a=ads.find(x=>x.id===id);if(!a)return;editing=id;$("moAdTitle").value=a.title||"";$("moAdSubtitle").value=a.subtitle||"";$("moAdPlacement").value=a.placement==="daily-choice"?"top-offer":(a.placement||"top-offer");$("moAdTargetType").value=a.targetType||"url";$("moAdTargetId").value=a.targetId||"";$("moAdTargetUrl").value=a.targetUrl||"";$("moAdSort").value=Number(a.sortOrder||0);$("moAdActive").checked=a.active===true;$("moAdImagePreviewImg").src=a.imageData||"";$("moAdImagePreview").style.display=a.imageData?"block":"none";$("moAdFormTitle").textContent="اشتہار میں ترمیم";$("moAdSave").textContent="تبدیلی محفوظ کریں";setWideAdMode();$("moAdForm").scrollIntoView({behavior:"smooth"});}
async function toggle(id){const a=ads.find(x=>x.id===id);if(!a)return;try{await updateDoc(doc(db,"advertisements",id),{active:!a.active,updatedAt:serverTimestamp()});await load();}catch(e){alert("حالت تبدیل نہیں ہوئی: "+e.message);}}
async function remove(id){const a=ads.find(x=>x.id===id);if(!confirm("کیا یہ اشتہار مکمل طور پر حذف کرنا ہے؟"+(a?.title?"\n"+a.title:"")))return;try{await deleteDoc(doc(db,"advertisements",id));$("moAdMessage").textContent="اشتہار مکمل حذف ہوگیا۔";await load();}catch(e){$("moAdMessage").textContent="اشتہار حذف نہیں ہوا: "+(e.code||"")+" "+e.message;}}
function setWideAdMode(){
 const wide=$("moAdPlacement").value==="wide-banner";
 const fields=["moAdTitle","moAdSubtitle","moAdTargetType","moAdTargetId","moAdTargetUrl","moAdSort","moAdActive"];
 fields.forEach(id=>{
  const el=$(id);
  if(!el)return;
  const label=el.closest("label")|| (el.previousElementSibling?.tagName==="LABEL"?el.previousElementSibling:null);
  if(label)label.style.display=wide?"none":"";
  el.style.display=wide?"none":"";
 });
 $("moAdFormTitle").textContent=wide?"صرف تصویر اپلوڈ کریں":"نیا اشتہار شامل کریں";
 $("moAdSave").textContent=wide?"عام بڑا اشتہار اپلوڈ کریں":(editing?"تبدیلی محفوظ کریں":"اشتہار محفوظ کریں");
}
$("moAdPlacement").addEventListener("change",setWideAdMode);
$("moAdImage").addEventListener("change",()=>{
 const f=$("moAdImage").files[0];
 if(!f){$("moAdImagePreview").style.display="none";return;}
 if(!f.type.startsWith("image/")){alert("صرف تصویر منتخب کریں۔");$("moAdImage").value="";return;}
 const u=URL.createObjectURL(f);$("moAdImagePreviewImg").onload=()=>URL.revokeObjectURL(u);$("moAdImagePreviewImg").src=u;$("moAdImagePreview").style.display="block";
 if($("moAdPlacement").value==="wide-banner"&&!editing){
  $("moAdMessage").textContent="عام بڑا اشتہار اپلوڈ ہو رہا ہے...";
  $("moAdForm").requestSubmit();
 }
});
$("moAdForm").addEventListener("submit",async e=>{e.preventDefault();if(!auth.currentUser||String(auth.currentUser.email||"").toLowerCase()!==ADMIN){$("moAdMessage").textContent="صرف مجاز ایڈمن اشتہار محفوظ کر سکتا ہے۔";return;}const b=$("moAdSave");b.disabled=true;$("moAdMessage").textContent="اشتہار محفوظ ہو رہا ہے...";try{const old=ads.find(x=>x.id===editing),file=$("moAdImage").files[0],imageData=file?await compress(file):(old?.imageData||"");if(!imageData)throw Error("اشتہار کی تصویر منتخب کریں۔");const isWide=$("moAdPlacement").value==="wide-banner";const data={title:isWide?"عام اشتہار":$("moAdTitle").value.trim(),subtitle:isWide?"":$("moAdSubtitle").value.trim(),placement:$("moAdPlacement").value,targetType:isWide?"url":$("moAdTargetType").value,targetId:isWide?"":$("moAdTargetId").value.trim(),targetUrl:isWide?"":$("moAdTargetUrl").value.trim(),sortOrder:isWide?0:Number($("moAdSort").value||0),active:isWide?true:$("moAdActive").checked,imageData,updatedAt:serverTimestamp()};if(!data.title)throw Error("اشتہار کا نام لکھیں۔");if(editing)await updateDoc(doc(db,"advertisements",editing),data);else await addDoc(collection(db,"advertisements"),{...data,createdAt:serverTimestamp()});$("moAdMessage").textContent="اشتہار محفوظ ہوگیا۔";reset();await load();}catch(err){console.error("M.Onais advertisement upload failed:",err);$("moAdMessage").textContent="محفوظ نہیں ہو سکا — "+(err.code||"Upload error")+": "+(err.message||"نامعلوم خرابی");}finally{b.disabled=false;}});
$("moAdReset").addEventListener("click",reset);
onAuthStateChanged(auth,u=>{const ok=!!u&&String(u.email||"").toLowerCase()===ADMIN;$("moAdsAdminCard").hidden=!ok;if(ok)load();});