import {getApp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {processImage} from "./image-tools.js?v=3";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {getFirestore,doc,getDoc,setDoc,serverTimestamp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const ADMIN_EMAIL="anktk250@gmail.com";
const auth=getAuth(getApp()),db=getFirestore(getApp()),$=id=>document.getElementById(id);
const ref=doc(db,"siteSettings","ledDisplay"),msg=$("moLedMessage"),save=$("moLedSave");
let allowed=false,rainbowPreviewAnimation=null;
const status=t=>{if(msg)msg.textContent=t;};
const value=(id,fallback="")=>$(id)?.value??fallback;
const checked=id=>!!$(id)?.checked;
const setValue=(id,v)=>{const el=$(id);if(el&&v!==undefined&&v!==null)el.value=String(v);};

function applyTextColor(el,mode,c1,c2){
 if(!el)return;
 if(rainbowPreviewAnimation){rainbowPreviewAnimation.cancel();rainbowPreviewAnimation=null;}
 el.classList.remove("mo-led-rainbow-flow");
 el.style.backgroundImage="none";el.style.backgroundSize="auto";el.style.backgroundClip="border-box";el.style.webkitBackgroundClip="border-box";
 el.style.color=c1;el.style.webkitTextFillColor=c1;
 if(mode==="double"||mode==="rainbow"){
  el.style.backgroundImage=mode==="double"?`linear-gradient(90deg,${c1},${c2})`:"linear-gradient(90deg,#ff0000,#ff8000,#ffff00,#008000,#0000ff,#800080,#ff69b4,#d4af37,#ff0000)";
  el.style.backgroundSize=mode==="double"?"100% 100%":"300% 100%";
  el.style.backgroundClip="text";el.style.webkitBackgroundClip="text";el.style.color="transparent";el.style.webkitTextFillColor="transparent";
  if(mode==="rainbow"&&typeof el.animate==="function")rainbowPreviewAnimation=el.animate([{backgroundPosition:"0% 50%"},{backgroundPosition:"100% 50%"}],{duration:4000,iterations:Infinity,easing:"linear"});
 }
}
function preview(){
 const p=$("moLedPreview"),t=$("moLedPreviewText"),st=$("moLedPreviewSubtext");if(!p||!t)return;
 t.textContent=value("moLedText")||"M.Onais — اسکرین کا نمونہ";
 st.textContent=value("moLedSubtext")||"نیچے والی عبارت کا نمونہ";
 const isUrdu=/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(t.textContent||"");
 const urduFonts={nastaliq:'"Noto Nastaliq Urdu","Noto Naskh Arabic",serif',naskh:'"Noto Naskh Arabic",Tahoma,serif'};
 const englishFonts={arial:"Arial,sans-serif",georgia:"Georgia,serif",verdana:"Verdana,sans-serif",serif:"serif"};
 const legacyFonts={urdu:urduFonts.nastaliq,naskh:urduFonts.naskh,english:englishFonts.arial,serif:englishFonts.georgia};
 const applyPreviewLanguage=el=>{
  const urdu=/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(el.textContent||"");
  el.style.fontFamily=urdu?(urduFonts[value("moLedUrduFont","nastaliq")]||legacyFonts[value("moLedFont","urdu")]||urduFonts.nastaliq):(englishFonts[value("moLedEnglishFont","arial")]||legacyFonts[value("moLedFont","english")]||englishFonts.arial);
  el.style.direction=urdu?"rtl":"ltr";el.style.textAlign=urdu?"right":"left";
 };
 applyPreviewLanguage(t);applyPreviewLanguage(st);
 const sizes={small:"10px",medium:"13px",large:"16px"};
 t.style.fontSize=sizes[value("moLedSize","medium")]||sizes.medium;
 st.style.fontSize=sizes[value("moLedSubtextSize","medium")]||sizes.medium;
 st.style.color=value("moLedSubtextColor","#e8faff");
 p.style.background=value("moLedBgColor","#07152f");
 applyTextColor(t,value("moLedTextColorMode","single"),value("moLedTextColor","#ffe77a"),value("moLedTextColor2","#22d3ee"));
 p.classList.toggle("is-marquee",value("moLedEffect")==="marquee");
 p.classList.toggle("is-glow",value("moLedEffect")==="glow");
 p.classList.toggle("is-3d",value("moLedEffect")==="3d");
}
function bindPalette(selectId,colorId){const s=$(selectId),c=$(colorId);s?.addEventListener("change",()=>{if(s.value&&c)c.value=s.value;preview();});}
[["moLedTextPreset","moLedTextColor"],["moLedTextPreset2","moLedTextColor2"],["moLedSubtextPreset","moLedSubtextColor"],["moLedBgPreset","moLedBgColor"]].forEach(x=>bindPalette(...x));
["moLedText","moLedSubtext","moLedSubtextColor","moLedTextColor","moLedTextColor2","moLedTextColorMode","moLedBgColor","moLedFont","moLedUrduFont","moLedEnglishFont","moLedUrduDirection","moLedEnglishDirection","moLedSize","moLedSubtextSize","moLedEffect"].forEach(id=>{const el=$(id);el?.addEventListener("input",preview);el?.addEventListener("change",preview);});

function loadForm(d){
 setValue("moLedText",d.text||"");setValue("moLedSubtext",d.subtext||"");
 setValue("moLedSubtextColor",d.subtextColor||"#e8faff");setValue("moLedTextColor",d.textColor||"#ffe77a");
 setValue("moLedTextColor2",d.textColor2||"#22d3ee");setValue("moLedTextColorMode",d.textColorMode||"single");
 setValue("moLedBgColor",d.bgColor||"#07152f");setValue("moLedFont",d.font||"urdu");
 setValue("moLedUrduFont",d.urduFont||((d.font==="naskh")?"naskh":"nastaliq"));
 setValue("moLedEnglishFont",d.englishFont||((d.font==="serif")?"georgia":"arial"));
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
   textColor2:value("moLedTextColor2","#22d3ee"),textColorMode:value("moLedTextColorMode","single"),
   bgColor:value("moLedBgColor","#07152f"),font:value("moLedFont","urdu"),
   urduFont:value("moLedUrduFont","nastaliq"),englishFont:value("moLedEnglishFont","arial"),
   urduDirection:value("moLedUrduDirection","ltr"),englishDirection:value("moLedEnglishDirection","rtl"),
   size:value("moLedSize","medium"),subtextSize:value("moLedSubtextSize","medium"),
   effect:value("moLedEffect","3d"),mode:value("moLedMode","text"),
   maxLeft:Number(value("moLedMaxLeft",800)),maxCenter:Number(value("moLedMaxCenter",800)),maxRight:Number(value("moLedMaxRight",800)),
   displayLeft:Number(value("moLedDisplayLeft",23)),displayCenter:Number(value("moLedDisplayCenter",29)),displayRight:Number(value("moLedDisplayRight",23)),
   ...images,images:[],active:checked("moLedActive"),updatedAt:serverTimestamp(),updatedBy:auth.currentUser.email
  };
  await setDoc(ref,payload);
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
