import {getApp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {processImage} from "./image-tools.js?v=3";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {getFirestore,doc,getDoc,setDoc,serverTimestamp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const ADMIN_EMAIL="anktk250@gmail.com";
const auth=getAuth(getApp()),db=getFirestore(getApp()),$=id=>document.getElementById(id);
const ref=doc(db,"siteSettings","ledDisplay"),msg=$("moLedMessage"),save=$("moLedSave");
let allowed=false,previewAnimations=[];
const previewRainbowStyle=document.createElement("style");
previewRainbowStyle.textContent="@keyframes moAdminLedRainbowFlow{from{background-position:0% 50%}to{background-position:100% 50%}}#moLedPreviewText.mo-led-rainbow-flow,#moLedPreviewSubtext.mo-led-rainbow-flow{background-size:300% 100%!important;background-repeat:repeat!important;background-position:0% 50%;background-clip:text!important;-webkit-background-clip:text!important;color:transparent!important;-webkit-text-fill-color:transparent!important;animation:moAdminLedRainbowFlow 4.8s linear infinite!important}";
document.head.appendChild(previewRainbowStyle);
const previewEffectStyle=document.createElement("style");
previewEffectStyle.textContent="@keyframes moAdminPreviewGlow{from{filter:brightness(.9);text-shadow:0 0 3px #fff,0 0 7px currentColor}to{filter:brightness(1.25);text-shadow:0 0 5px #fff,0 0 12px currentColor}}@keyframes moAdminPreviewMarquee{from{transform:translateX(-55px)}to{transform:translateX(55px)}}#moLedPreview.is-glow strong,#moLedPreview.is-glow small{animation:moAdminPreviewGlow 1.8s ease-in-out infinite alternate}#moLedPreview.is-3d strong{text-shadow:0 1px 0 #fff,0 2px 0 #b7791f,0 3px 0 #854d0e,0 5px 7px #000,0 0 9px #facc15}#moLedPreview.is-marquee strong,#moLedPreview.is-marquee small{animation:moAdminPreviewMarquee 4s linear infinite}#moLedPreview.is-disabled strong,#moLedPreview.is-disabled small{opacity:.25}";
document.head.appendChild(previewEffectStyle);
const status=t=>{if(msg)msg.textContent=t;};
const value=(id,fallback="")=>$(id)?.value??fallback;
const checked=id=>!!$(id)?.checked;
const setValue=(id,v)=>{const el=$(id);if(el&&v!==undefined&&v!==null)el.value=String(v);};

function applyTextColor(el,mode,c1,c2){
 if(!el)return;
 el.classList.remove("mo-led-rainbow-flow","mo-led-two-colors");
 el.style.display="inline-block";el.style.backgroundImage="none";el.style.backgroundSize="auto";el.style.backgroundClip="border-box";el.style.webkitBackgroundClip="border-box";el.style.animation="none";
 el.style.color=c1;el.style.webkitTextFillColor=c1;
 if(mode==="double"||mode==="rainbow"){
  const rainbow="linear-gradient(90deg,#ff1744 0%,#ff9100 7.14%,#ffea00 14.28%,#00e676 21.42%,#00b0ff 28.56%,#304ffe 35.7%,#8e24aa 42.84%,#ff1744 50%,#ff9100 57.14%,#ffea00 64.28%,#00e676 71.42%,#00b0ff 78.56%,#304ffe 85.7%,#8e24aa 92.84%,#ff1744 100%)";
  el.style.backgroundImage=mode==="double"?`linear-gradient(90deg,${c1},${c2})`:rainbow;
  el.style.backgroundSize=mode==="rainbow"?"300% 100%":"100% 100%";el.style.backgroundRepeat="no-repeat";el.style.backgroundPosition="0% 50%";
  el.style.backgroundClip="text";el.style.webkitBackgroundClip="text";el.style.color="transparent";el.style.webkitTextFillColor="transparent";
  if(mode==="rainbow"){
   el.classList.add("mo-led-rainbow-flow");
   if(typeof el.animate==="function")previewAnimations.push(el.animate([{backgroundPosition:"0% 50%"},{backgroundPosition:"100% 50%"}],{duration:4800,iterations:Infinity,easing:"linear"}));
  }else el.classList.add("mo-led-two-colors");
 }
}
function preview(){
 previewAnimations.forEach(a=>{try{a.cancel();}catch(e){}});previewAnimations=[];
 const p=$("moLedPreview"),t=$("moLedPreviewText"),st=$("moLedPreviewSubtext");if(!p||!t)return;
 t.textContent=value("moLedText")||"M.Onais — اسکرین کا نمونہ";
 st.textContent=value("moLedSubtext")||"نیچے والی عبارت کا نمونہ";
 const urduFonts={nastaliq:'"Noto Nastaliq Urdu","Noto Naskh Arabic",serif',naskh:'"Noto Naskh Arabic",Tahoma,serif'};
 const englishFonts={arial:"Arial,sans-serif",georgia:"Georgia,serif",verdana:"Verdana,sans-serif",serif:"serif"};
  const applyPreviewLanguage=el=>{
  const urdu=/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(el.textContent||"");
  el.style.fontFamily=urdu?(urduFonts[value("moLedUrduFont","nastaliq")]||urduFonts.nastaliq):(englishFonts[value("moLedEnglishFont","arial")]||englishFonts.arial);
  el.style.direction=urdu?"rtl":"ltr";el.style.textAlign=urdu?"right":"left";
 };
 applyPreviewLanguage(t);applyPreviewLanguage(st);
 const sizes={small:"10px",medium:"13px",large:"16px"};
 t.style.fontSize=sizes[value("moLedSize","medium")]||sizes.medium;
 st.style.fontSize=sizes[value("moLedSubtextSize","medium")]||sizes.medium;
 p.style.background=value("moLedBgColor","#07152f");
 applyTextColor(t,value("moLedTextColorMode","single"),value("moLedTextColor","#ffe77a"),value("moLedTextColor2","#22d3ee"));
 applyTextColor(st,value("moLedSubtextColorMode","single"),value("moLedSubtextColor","#e8faff"),value("moLedTextColor2","#22d3ee"));
 p.classList.toggle("is-marquee",value("moLedEffect")==="marquee");
 p.classList.toggle("is-glow",value("moLedEffect")==="glow");
 p.classList.toggle("is-3d",value("moLedEffect")==="3d");
 p.classList.toggle("is-disabled",!checked("moLedActive"));
 p.dataset.mode=value("moLedMode","text");
 if(value("moLedEffect")==="marquee"){
  [t,st].forEach(el=>{const isUrdu=/[\\u0600-\\u06FF\\u0750-\\u077F\\u08A0-\\u08FF]/.test(el.textContent||"");const dir=value(isUrdu?"moLedUrduDirection":"moLedEnglishDirection",isUrdu?"ltr":"rtl");const distance=Math.max(80,p.clientWidth+el.getBoundingClientRect().width);const from=dir==="ltr"?-distance:distance;previewAnimations.push(el.animate([{translate:`${from}px 0px`},{translate:`${-from}px 0px`}],{duration:Math.max(2500,Math.min(12000,distance*35)),iterations:Infinity,easing:"linear"}));});
 }
}
function bindPalette(selectId,colorId){const s=$(selectId),c=$(colorId);s?.addEventListener("change",()=>{if(s.value&&c)c.value=s.value;preview();});}
[["moLedTextPreset","moLedTextColor"],["moLedTextPreset2","moLedTextColor2"],["moLedSubtextPreset","moLedSubtextColor"],["moLedBgPreset","moLedBgColor"]].forEach(x=>bindPalette(...x));
["moLedText","moLedSubtext","moLedSubtextColor","moLedTextColor","moLedTextColor2","moLedTextColorMode","moLedSubtextColorMode","moLedBgColor","moLedUrduFont","moLedEnglishFont","moLedUrduDirection","moLedEnglishDirection","moLedSize","moLedSubtextSize","moLedEffect","moLedMode","moLedActive"].forEach(id=>{const el=$(id);el?.addEventListener("input",preview);el?.addEventListener("change",preview);});

function loadForm(d){
 setValue("moLedText",d.text||"");setValue("moLedSubtext",d.subtext||"");
 setValue("moLedSubtextColor",d.subtextColor||"#e8faff");setValue("moLedTextColor",d.textColor||"#ffe77a");
 setValue("moLedTextColor2",d.textColor2||"#22d3ee");setValue("moLedTextColorMode",Number(d.colorModeVersion)>=2?(d.textColorMode||"rainbow"):"rainbow");
 setValue("moLedSubtextColorMode",Number(d.colorModeVersion)>=2?(d.subtextColorMode||"rainbow"):"rainbow");
 setValue("moLedBgColor",d.bgColor||"#07152f");
 setValue("moLedUrduFont",d.urduFont||"nastaliq");
 setValue("moLedEnglishFont",d.englishFont||"arial");
 setValue("moLedUrduDirection",d.urduDirection||"ltr");setValue("moLedEnglishDirection",d.englishDirection||"rtl");
 setValue("moLedSize",d.size||"medium");setValue("moLedSubtextSize",d.subtextSize||"medium");
 setValue("moLedEffect",d.effect||"3d");setValue("moLedMode",d.mode||"text");
 $("moLedActive").checked=d.active!==false;
 for(const [suffix,field,defaultQuality,defaultDisplay] of [["Left","imageLeft",800,23],["Center","imageCenter",800,29],["Right","imageRight",800,23]]){
  setValue("moLedMax"+suffix,d["max"+suffix]||defaultQuality);
  setValue("moLedDisplay"+suffix,d["display"+suffix]||defaultDisplay);
  const del=$("moLedDelete"+suffix);if(del)del.checked=false;
 }
 preview();
}
onAuthStateChanged(auth,async user=>{
 allowed=!!user&&(user.email||"").toLowerCase()===ADMIN_EMAIL;
 const fold=$("moLedAdminFold");if(fold)fold.hidden=!allowed;
 if(!allowed)return;
 try{const snap=await getDoc(ref);loadForm(snap.exists()?snap.data():{});}
 catch(e){status("LED کی پرانی سیٹنگ لوڈ نہیں ہوئی: "+e.message);}
});

async function makeImage(file,removeBackground=false,maxDimension=800){
 status(removeBackground?"AI بیک گراؤنڈ ہٹا رہا ہے...":"تصویر تیار ہو رہی ہے...");
 return processImage(file,{removeBackground,maxDimension,maxBytes:180000,quality:.72});
}
save?.addEventListener("click",async()=>{
 if(!allowed||!auth.currentUser||(auth.currentUser.email||"").toLowerCase()!==ADMIN_EMAIL){status("صرف مجاز ایڈمن یہ تبدیلی کر سکتا ہے۔");return;}
 save.disabled=true;status("LED کی تمام سیٹنگ اور تصویریں محفوظ ہو رہی ہیں...");
 try{
  const snap=await getDoc(ref),old=snap.exists()?snap.data():{};
  const positions=[["Left","imageLeft"],["Center","imageCenter"],["Right","imageRight"]];
  const images={};
  for(const [suffix,field] of positions){
   const file=$("moLedImage"+suffix)?.files?.[0];
   if(checked("moLedDelete"+suffix))images[field]="";
   else if(file)images[field]=await makeImage(file,checked("moLedRemoveBg"+suffix),Number(value("moLedMax"+suffix,800)));
   else images[field]=old[field]||"";
  }
  const payload={
   text:value("moLedText").trim(),subtext:value("moLedSubtext").trim(),
   subtextColor:value("moLedSubtextColor","#e8faff"),textColor:value("moLedTextColor","#ffe77a"),
   textColor2:value("moLedTextColor2","#22d3ee"),textColorMode:value("moLedTextColorMode","rainbow"),
   subtextColorMode:value("moLedSubtextColorMode","rainbow"),colorModeVersion:2,
   bgColor:value("moLedBgColor","#07152f"),
   urduFont:value("moLedUrduFont","nastaliq"),englishFont:value("moLedEnglishFont","arial"),
   urduDirection:value("moLedUrduDirection","ltr"),englishDirection:value("moLedEnglishDirection","rtl"),
   size:value("moLedSize","medium"),subtextSize:value("moLedSubtextSize","medium"),
   effect:value("moLedEffect","3d"),mode:value("moLedMode","text"),
   maxLeft:Number(value("moLedMaxLeft",800)),maxCenter:Number(value("moLedMaxCenter",800)),maxRight:Number(value("moLedMaxRight",800)),
   displayLeft:Number(value("moLedDisplayLeft",23)),displayCenter:Number(value("moLedDisplayCenter",29)),displayRight:Number(value("moLedDisplayRight",23)),
   ...images,images:[],active:checked("moLedActive"),updatedAt:serverTimestamp(),updatedBy:auth.currentUser.email
  };
  await setDoc(ref,payload,{merge:true});
  ["Left","Center","Right"].forEach(s=>{const f=$("moLedImage"+s);if(f)f.value="";const d=$("moLedDelete"+s);if(d)d.checked=false;});
  status("LED کی تحریر، رنگ، فونٹ، حرکت اور تینوں تصویروں کی سیٹنگ محفوظ ہوگئی۔");
 }catch(e){status("LED محفوظ نہیں ہوا: "+(e?.message||"Firebase یا انٹرنیٹ چیک کریں۔"));}
 finally{save.disabled=false;}
});
$("moLedClear")?.addEventListener("click",()=>{
 if(!allowed)return;
 $("moLedText").value="";$("moLedSubtext").value="";$("moLedMode").value="text";$("moLedActive").checked=true;preview();
 status("صرف تحریر والا فارم صاف ہوا ہے؛ ویب سائٹ پر تبدیلی کے لیے محفوظ کریں۔");
});
