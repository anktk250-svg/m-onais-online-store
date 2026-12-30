import {getApp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {getFirestore,collection,getDocs,addDoc,doc,updateDoc,deleteDoc,serverTimestamp,setDoc,getDoc,deleteField} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
const app=getApp(),auth=getAuth(app),db=getFirestore(app),$=id=>document.getElementById(id),ADMIN="anktk250@gmail.com";
let ads=[],editing=null;
const places={"top-offer":"آفر اشتہار","daily-choice":"آفر اشتہار (پرانا Daily Choice)","wide-banner":"عام اشتہار — اوپر بڑا بینر","flash-sale":"سیل بینر"};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let processedAdImageData="",processingImage=false;
async function compress(file){
 if(!file||!file.type.startsWith("image/"))throw Error("صرف تصویر منتخب کریں۔");
 let bitmap;
 try{bitmap=await createImageBitmap(file);}catch(e){throw Error("تصویر نہیں کھل سکی؛ JPG، PNG یا WebP تصویر منتخب کریں۔");}
 try{
  let scale=Math.min(1,1100/Math.max(bitmap.width,bitmap.height));
  for(let sizeAttempt=0;sizeAttempt<5;sizeAttempt++){
   const canvas=document.createElement("canvas");
   canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
   const ctx=canvas.getContext("2d");if(!ctx)throw Error("تصویر تیار کرنے کے لیے جگہ دستیاب نہیں۔");
   ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
   for(const quality of [.84,.76,.68,.60,.52,.44,.36]){
    const data=canvas.toDataURL("image/webp",quality);
    if(data.startsWith("data:image/webp")&&data.length<=225000)return data;
   }
   scale*=.78;
  }
  throw Error("تصویر کا سائز ابھی بھی زیادہ ہے؛ چھوٹی تصویر منتخب کریں۔");
 }finally{bitmap.close();}
}
function reset(){processedAdImageData="";processingImage=false;editing=null;$("moAdForm").reset();$("moAdImagePreview").style.display="none";$("moAdOverlayText").value="";$("moAdOverlaySubtext").value="";$("moAdOverlayColor").value="#ffffff";$("moAdOverlayFont").value="urdu";$("moAdOverlaySize").value="medium";$("moAdSave").textContent="اشتہار محفوظ کریں";$("moAdFormTitle").textContent="نیا اشتہار شامل کریں";setWideAdMode();}
async function adImage(a){if(a.imageData||a.imageUrl)return a.imageData||a.imageUrl;try{const s=await getDoc(doc(db,"advertisementImages",a.id));return s.exists()?String(s.data().imageData||""):"";}catch(e){console.warn("Advertisement image unavailable:",a.id,e);return "";}}
function list(){const groups=[["moAdListOffer",["top-offer","daily-choice"],"ابھی کوئی آفر شامل نہیں کی گئی۔"],["moAdListWide",["wide-banner"],"ابھی کوئی بڑا اشتہار شامل نہیں کیا گیا۔"],["moAdListSale",["flash-sale"],"ابھی کوئی سیل بینر شامل نہیں کیا گیا۔"]];for(const [id,placements,empty] of groups){const h=$(id);if(!h)continue;const items=ads.filter(a=>placements.includes(a.placement));h.innerHTML=items.length?items.map(a=>'<article class="mo-admin-ad">'+('<img data-ad-thumb="'+esc(a.id)+'" src="'+esc(a.imageData||a.imageUrl||"")+'" alt="">')+'<div class="mo-admin-ad-copy"><b>'+esc(a.title)+'</b><small>'+esc(places[a.placement]||a.placement)+' · '+(a.active?"فعال":"بند")+'</small><small>ترتیب: '+Number(a.sortOrder||0)+'</small></div><div class="mo-admin-ad-actions"><button type="button" data-edit="'+esc(a.id)+'">ترمیم</button><button type="button" data-toggle="'+esc(a.id)+'">'+(a.active?"بند کریں":"فعال کریں")+'</button><button type="button" data-delete="'+esc(a.id)+'">مکمل حذف کریں</button></div></article>').join(""):'<p class="muted">'+empty+'</p>';h.querySelectorAll("[data-ad-thumb]").forEach(async im=>{const ad=items.find(x=>x.id===im.dataset.adThumb);if(ad&&!ad.imageData&&!ad.imageUrl){const data=await adImage(ad);if(data)im.src=data;else im.replaceWith(Object.assign(document.createElement("span"),{textContent:"🎁"}));}});h.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>edit(b.dataset.edit));h.querySelectorAll("[data-toggle]").forEach(b=>b.onclick=()=>toggle(b.dataset.toggle));h.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>remove(b.dataset.delete));}}
async function load(){try{const s=await getDocs(collection(db,"advertisements"));ads=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>Number(a.sortOrder||0)-Number(b.sortOrder||0));let migrated=0;for(const ad of ads){if(ad.imageData){await setDoc(doc(db,"advertisementImages",ad.id),{imageData:ad.imageData,updatedAt:serverTimestamp()});await updateDoc(doc(db,"advertisements",ad.id),{imageData:deleteField()});delete ad.imageData;migrated++;}}list();$("moAdMessage").textContent=migrated?"اشتہارات لوڈ ہوگئے؛ "+migrated+" پرانی تصاویر الگ محفوظ کر دی گئیں۔":"اشتہارات لوڈ ہوگئے۔";}catch(e){const msg="اشتہارات لوڈ نہیں ہوئے: "+(e.code||"")+" "+e.message+"۔ ایڈمن لاگ اِن اور Firestore Rules چیک کریں۔";for(const id of ["moAdListOffer","moAdListWide","moAdListSale"]){const h=$(id);if(h)h.textContent=msg;}$("moAdMessage").textContent=msg;}}
async function edit(id){const a=ads.find(x=>x.id===id);if(!a)return;editing=id;$("moAdTitle").value=a.title||"";$("moAdSubtitle").value=a.subtitle||"";$("moAdPlacement").value=a.placement==="daily-choice"?"top-offer":(a.placement||"top-offer");$("moAdTargetType").value=a.targetType||"none";$("moAdTargetId").value=a.targetId||"";$("moAdTargetUrl").value=a.targetUrl||"";$("moAdSort").value=Number(a.sortOrder||0);$("moAdActive").checked=a.active===true;const currentImage=await adImage(a);$("moAdImagePreviewImg").src=currentImage||"";$("moAdImagePreview").style.display=currentImage?"block":"none";$("moAdOverlayText").value=a.overlayText||"";$("moAdOverlaySubtext").value=a.overlaySubtext||"";$("moAdOverlayColor").value=a.overlayColor||"#ffffff";$("moAdOverlayFont").value=a.overlayFont||"urdu";$("moAdOverlaySize").value=a.overlaySize||"medium";$("moAdFormTitle").textContent="اشتہار میں ترمیم";$("moAdSave").textContent="تبدیلی محفوظ کریں";setWideAdMode();$("moAdForm").scrollIntoView({behavior:"smooth"});}
async function toggle(id){const a=ads.find(x=>x.id===id);if(!a)return;try{await updateDoc(doc(db,"advertisements",id),{active:!a.active,updatedAt:serverTimestamp()});await load();}catch(e){alert("حالت تبدیل نہیں ہوئی: "+e.message);}}
async function remove(id){const a=ads.find(x=>x.id===id);if(!confirm("کیا یہ اشتہار مکمل طور پر حذف کرنا ہے؟"+(a?.title?"\n"+a.title:"")))return;try{await deleteDoc(doc(db,"advertisements",id));await deleteDoc(doc(db,"advertisementImages",id));$("moAdMessage").textContent="اشتہار مکمل حذف ہوگیا۔";await load();}catch(e){$("moAdMessage").textContent="اشتہار حذف نہیں ہوا: "+(e.code||"")+" "+e.message;}}
function setTargetMode(){
 const type=$("moAdTargetType").value;
 const targetId=$("moAdTargetId"),targetUrl=$("moAdTargetUrl");
 const idLabel=targetId.previousElementSibling,urlLabel=targetUrl.previousElementSibling;
 const showId=type==="product"||type==="category",showUrl=type==="url";
 targetId.style.display=showId?"":"none";if(idLabel)idLabel.style.display=showId?"":"none";
 targetUrl.style.display=showUrl?"":"none";if(urlLabel)urlLabel.style.display=showUrl?"":"none";
}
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
 $("moAdOverlayEditor").style.display=wide?"block":"none";
 $("moAdFormTitle").textContent=wide?"تصویر اور اختیاری تحریر":"نیا اشتہار شامل کریں";
 $("moAdSave").textContent=wide?"اشتہار محفوظ کریں":(editing?"تبدیلی محفوظ کریں":"اشتہار محفوظ کریں");
 setTargetMode();
}
$("moAdPlacement").addEventListener("change",()=>{setWideAdMode();const f=$("moAdImage").files[0];if(f)handleAdImageSelection(f);});
$("moAdTargetType").addEventListener("change",setTargetMode);
async function handleAdImageSelection(file){
 processedAdImageData="";
 if(!file){$("moAdImagePreview").style.display="none";return;}
 if(!file.type.startsWith("image/")){$("moAdMessage").textContent="صرف تصویر منتخب کریں۔";$("moAdImage").value="";return;}
 const saveButton=$("moAdSave");processingImage=true;saveButton.disabled=true;
 $("moAdMessage").textContent="تصویر تیار ہو رہی ہے...";
 try{
  processedAdImageData=await compress(file);
  $("moAdImagePreviewImg").src=processedAdImageData;
  $("moAdImagePreview").style.display="block";
  $("moAdMessage").textContent="✓ تصویر تیار ہے؛ اصل تناسب اور شفاف بیک گراؤنڈ برقرار رکھا گیا ہے۔ اب اشتہار محفوظ کیا جا سکتا ہے۔";
 }catch(err){
  $("moAdImagePreview").style.display="none";
  $("moAdMessage").textContent="تصویر تیار نہیں ہو سکی: "+(err.message||"نامعلوم خرابی");
 }finally{processingImage=false;saveButton.disabled=false;}
}
$("moAdImage").addEventListener("change",()=>handleAdImageSelection($("moAdImage").files[0]));
$("moAdForm").addEventListener("submit",async e=>{e.preventDefault();const title=$("moAdTitle").value.trim(),type=$("moAdTargetType").value,targetId=$("moAdTargetId").value.trim(),targetUrl=$("moAdTargetUrl").value.trim(),old=ads.find(x=>x.id===editing),file=$("moAdImage").files[0],isWideForm=$("moAdPlacement").value==="wide-banner";if(!isWideForm&&!title){$("moAdMessage").textContent="براہِ کرم اشتہار کا نام درج کریں۔";$("moAdTitle").focus();return;}if(!isWideForm&&type==="product"&&!targetId){$("moAdMessage").textContent="پروڈکٹ منتخب کرنے کے لیے اس کی Product ID درج کریں۔";$("moAdTargetId").focus();return;}if(!isWideForm&&type==="category"&&!targetId){$("moAdMessage").textContent="براہِ کرم مطلوبہ کیٹیگری کا نام درج کریں۔";$("moAdTargetId").focus();return;}if(type==="url"&&targetUrl&&!/^https?:\/\//i.test(targetUrl)){ $("moAdMessage").textContent="اگر ویب لنک دیں تو وہ https:// سے شروع ہونا چاہیے۔";$("moAdTargetUrl").focus();return;}const previousImage=!file&&old?await adImage(old):"";if(!file&&!previousImage){$("moAdMessage").textContent="براہِ کرم اشتہار کی تصویر منتخب کریں۔";$("moAdImage").focus();return;}if(!auth.currentUser||String(auth.currentUser.email||"").toLowerCase()!==ADMIN){$("moAdMessage").textContent="صرف مجاز ایڈمن اشتہار محفوظ کر سکتا ہے۔";return;}const b=$("moAdSave");b.disabled=true;$("moAdMessage").textContent="اشتہار محفوظ ہو رہا ہے...";try{if(processingImage)throw Error("تصویر کی تیاری مکمل ہونے تک انتظار کریں۔");const imageData=file?(processedAdImageData||await compress(file)):previousImage;if(!imageData)throw Error("اشتہار کی تصویر منتخب کریں۔");const isWide=$("moAdPlacement").value==="wide-banner";const data={title:isWide?"عام اشتہار":$("moAdTitle").value.trim(),subtitle:isWide?"":$("moAdSubtitle").value.trim(),placement:$("moAdPlacement").value,targetType:isWide?"url":$("moAdTargetType").value,targetId:isWide?"":$("moAdTargetId").value.trim(),targetUrl:isWide?"":$("moAdTargetUrl").value.trim(),sortOrder:isWide?0:Number($("moAdSort").value||0),active:isWide?true:$("moAdActive").checked,...(isWide?{overlayText:$("moAdOverlayText").value.trim(),overlaySubtext:$("moAdOverlaySubtext").value.trim(),overlayColor:$("moAdOverlayColor").value,overlayFont:$("moAdOverlayFont").value,overlaySize:$("moAdOverlaySize").value}:{}),updatedAt:serverTimestamp()};if(!data.title)throw Error("اشتہار کا نام لکھیں۔");let adRef;if(editing){adRef=doc(db,"advertisements",editing);await updateDoc(adRef,{...data,imageData:deleteField(),imageUrl:deleteField()});}else{adRef=doc(collection(db,"advertisements"));await setDoc(adRef,{...data,createdAt:serverTimestamp()});}await setDoc(doc(db,"advertisementImages",adRef.id),{imageData,updatedAt:serverTimestamp()});$("moAdMessage").textContent="اشتہار محفوظ ہوگیا۔";reset();await load();}catch(err){console.error("M.Onais advertisement upload failed:",err);$("moAdMessage").textContent="محفوظ نہیں ہو سکا — "+(err.code||"Upload error")+": "+(err.message||"نامعلوم خرابی");}finally{b.disabled=false;}});
$("moAdReset").addEventListener("click",reset);
onAuthStateChanged(auth,u=>{const ok=!!u&&String(u.email||"").toLowerCase()===ADMIN;$("moAdsAdminCard").hidden=!ok;if(ok)load();});