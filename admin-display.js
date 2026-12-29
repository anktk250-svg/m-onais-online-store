import {getApp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {getFirestore,doc,getDoc,setDoc,serverTimestamp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
const ADMIN_EMAIL="anktk250@gmail.com",auth=getAuth(getApp()),db=getFirestore(getApp()),$=id=>document.getElementById(id),ref=doc(db,"siteSettings","ledDisplay"),msg=$("moLedMessage"),save=$("moLedSave");let allowed=false;
const status=t=>{if(msg)msg.textContent=t;};
let rainbowPreviewAnimation=null;
function applyTextColor(el,mode,c1,c2){
 if(rainbowPreviewAnimation){rainbowPreviewAnimation.cancel();rainbowPreviewAnimation=null;}
 el.classList.remove("mo-led-rainbow-flow");
 el.style.backgroundImage="none";
 el.style.backgroundSize="auto";
 el.style.backgroundPosition="0% 50%";
 el.style.backgroundClip="border-box";
 el.style.webkitBackgroundClip="border-box";
 el.style.color=c1;
 el.style.webkitTextFillColor=c1;
 if(mode==="double"){
  el.style.backgroundImage=`linear-gradient(90deg,${c1},${c2})`;
  el.style.backgroundSize="100% 100%";
  el.style.backgroundClip="text";
  el.style.webkitBackgroundClip="text";
  el.style.color="transparent";
  el.style.webkitTextFillColor="transparent";
 }else if(mode==="rainbow"){
  el.style.backgroundImage="linear-gradient(90deg,#ff0000 0%,#ff8000 12.5%,#ffff00 25%,#008000 37.5%,#0000ff 50%,#800080 62.5%,#ff69b4 75%,#d4af37 87.5%,#ff0000 100%)";
  el.style.backgroundSize="300% 100%";
  el.style.backgroundClip="text";
  el.style.webkitBackgroundClip="text";
  el.style.color="transparent";
  el.style.webkitTextFillColor="transparent";
  if(typeof el.animate==="function"){
   rainbowPreviewAnimation=el.animate([{backgroundPosition:"0% 50%"},{backgroundPosition:"100% 50%"}],{duration:4000,iterations:Infinity,easing:"linear"});
  }
 }
}
function preview(){
 const p=$("moLedPreview"),t=$("moLedPreviewText"),st=$("moLedPreviewSubtext");
 if(!p||!t)return;
 t.textContent=$("moLedText").value||"M.Onais — اسکرین کا نمونہ";
 const previewSizes={small:"10px",medium:"13px",large:"16px"};
 t.style.fontSize=previewSizes[$("moLedSize").value]||previewSizes.medium;
 if(st){st.textContent=$("moLedSubtext").value||"نیچے والی عبارت کا نمونہ";st.style.color=$("moLedSubtextColor").value;const subSizes={small:"10px",medium:"13px",large:"16px"};st.style.fontSize=subSizes[$("moLedSubtextSize")?.value]||subSizes.medium;}
 p.style.background=$("moLedBgColor").value;
 applyTextColor(t,$("moLedTextColorMode").value,$("moLedTextColor").value,$("moLedTextColor2").value);
}
function bindPalette(selectId,colorId){const select=$(selectId),color=$(colorId);if(select&&color)select.addEventListener("change",()=>{if(select.value)color.value=select.value;preview();});}
["moLedTextPreset","moLedTextPreset2","moLedSubtextPreset","moLedBgPreset"].forEach((id,i)=>bindPalette(id,["moLedTextColor","moLedTextColor2","moLedSubtextColor","moLedBgColor"][i]));
["moLedText","moLedSubtext","moLedSubtextColor","moLedTextColor","moLedTextColor2","moLedTextColorMode","moLedBgColor"].forEach(id=>{const el=$(id);el?.addEventListener("input",preview);el?.addEventListener("change",preview);});$("moLedSize")?.addEventListener("change",preview);$("moLedSubtextSize")?.addEventListener("change",preview);["moLedTextColorMode"].forEach(id=>$(id)?.addEventListener("change",preview));
onAuthStateChanged(auth,async user=>{
 allowed=!!user&&(user.email||"").toLowerCase()===ADMIN_EMAIL;const fold=$("moLedAdminFold");if(fold)fold.hidden=!allowed;if(!allowed)return;
 try{const snap=await getDoc(ref);if(snap.exists()){const d=snap.data();$("moLedText").value=d.text||"";$("moLedSubtext").value=d.subtext||"";$("moLedSubtextColor").value=d.subtextColor||"#e8faff";$("moLedTextColor").value=d.textColor||"#ffe77a";$("moLedTextColor2").value=d.textColor2||"#22d3ee";$("moLedTextColorMode").value=d.textColorMode||"single";$("moLedBgColor").value=d.bgColor||"#07152f";$("moLedFont").value=d.font||"urdu";$("moLedSize").value=d.size||"medium";$("moLedSubtextSize").value=d.subtextSize||"medium";$("moLedEffect").value=d.effect||"3d";$("moLedMode").value=d.mode||"text";$("moLedActive").checked=d.active!==false;preview();}}
 catch(e){status("پرانا ڈسپلے لوڈ نہیں ہوا: "+e.message);}
});
async function makeImage(file,removeBackground=false){
 if(!file.type.startsWith("image/"))throw new Error("صرف تصویر منتخب کریں۔");
 let source=file;
 if(removeBackground){
  status("AI بیک گراؤنڈ ہٹا رہا ہے؛ پہلی بار ماڈل ڈاؤن لوڈ ہونے میں وقت لگ سکتا ہے...");
  const bgModule=await import("https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm");
  const removeFn=bgModule.removeBackground||bgModule.default;
  if(typeof removeFn!=="function")throw new Error("بیک گراؤنڈ ہٹانے والا ماڈیول دستیاب نہیں۔");
  source=await removeFn(file,{model:"small",output:{format:"image/png",quality:0.9}});
 }
 const bitmap=await createImageBitmap(source);
 const transparent=removeBackground;
 let scale=Math.min(1,(transparent?360:800)/Math.max(bitmap.width,bitmap.height));
 let data="";
 if(transparent){
  for(let attempt=0;attempt<7;attempt++){
   const canvas=document.createElement("canvas");
   canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
   canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);
   data=canvas.toDataURL("image/png");
   if(data.length<=180000)break;
   scale*=0.82;
  }
 }else{
  const canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  const ctx=canvas.getContext("2d");
  if(!ctx)throw new Error("تصویر تیار نہیں ہو سکی۔");
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
  let q=.82;data=canvas.toDataURL("image/webp",q);
  while(data.length>150000&&q>.35){q-=.08;data=canvas.toDataURL("image/webp",q);}
  if(!data.startsWith("data:image/webp"))data=canvas.toDataURL("image/png");
 }
 bitmap.close();
 if(data.length>180000)throw new Error("شفاف تصویر کا سائز زیادہ ہے؛ چھوٹی تصویر منتخب کریں۔");
 return data;
}
save?.addEventListener("click",async()=>{
 if(!allowed||!auth.currentUser||(auth.currentUser.email||"").toLowerCase()!==ADMIN_EMAIL){status("صرف مجاز ایڈمن یہ تبدیلی کر سکتا ہے۔");return;}
 save.disabled=true;status("ڈسپلے محفوظ ہو رہا ہے...");
 try{
  const oldSnap=await getDoc(ref),oldData=oldSnap.exists()?oldSnap.data():{};
  const slots=[["Left","imageLeft"],["Center","imageCenter"],["Right","imageRight"]];
  const imagesByPosition={};
  for(const [suffix,field] of slots){
   const file=$("moLedImage"+suffix)?.files?.[0];
   imagesByPosition[field]=file?await makeImage(file,!!$("moLedRemoveBg"+suffix)?.checked):(oldData[field]||"");
  }
  await setDoc(ref,{text:$("moLedText").value.trim(),subtext:$("moLedSubtext").value.trim(),subtextColor:$("moLedSubtextColor").value,textColor:$("moLedTextColor").value,textColor2:$("moLedTextColor2").value,textColorMode:$("moLedTextColorMode").value,bgColor:$("moLedBgColor").value,font:$("moLedFont").value,size:$("moLedSize").value,subtextSize:$("moLedSubtextSize").value,effect:$("moLedEffect").value,mode:$("moLedMode").value,images:Array.isArray(oldData.images)?oldData.images:[],...imagesByPosition,active:$("moLedActive").checked,updatedAt:serverTimestamp(),updatedBy:auth.currentUser.email});
  ["Left","Center","Right"].forEach(suffix=>{const el=$("moLedImage"+suffix);if(el)el.value="";});
  status("تینوں تصویری جگہوں کی سیٹنگ محفوظ ہوگئی۔ ویب سائٹ کی LED خود اپ ڈیٹ ہو جائے گی۔");
 }catch(e){status("محفوظ نہیں ہوا: "+e.message);}finally{save.disabled=false;}
});
$("moLedClear")?.addEventListener("click",()=>{if(!allowed)return;$("moLedText").value="";$("moLedSubtext").value="";$("moLedMode").value="text";$("moLedActive").checked=true;preview();status("فارم صاف ہوگیا؛ ویب سائٹ پر تبدیلی لانے کے لیے محفوظ کریں۔");});
