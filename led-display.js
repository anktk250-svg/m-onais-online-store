import {getApp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {getFirestore,doc,onSnapshot} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
const db=getFirestore(getApp()),screen=document.getElementById("moLedDisplay");
if(screen){
 const headline=document.getElementById("moLedHeadline"),subline=document.getElementById("moLedSubline"),ads=document.getElementById("moLedAds");
 let timer=null,slides=[],position=0,showImage=false,dataNow={};
 const stop=()=>{if(timer){clearInterval(timer);timer=null;}};
 function showText(){screen.classList.remove("has-image");}
 function showAd(){if(!slides.length)return;screen.classList.add("has-image");ads.innerHTML='<img src="'+slides[position]+'" alt="M.Onais advertisement">';}
 // Keep the text moving when the gentle glow style is selected, while reducing the glow intensity.
 if(!document.getElementById("moLedMotionTuning")){
  const style=document.createElement("style");style.id="moLedMotionTuning";
  style.textContent=`#moLedDisplay.is-marquee.is-glow #moLedHeadline{animation:moLedMarquee 7s linear infinite,moLedGlowSoft 2.8s ease-in-out infinite alternate!important}
  @keyframes moLedGlowSoft{from{filter:brightness(.97);text-shadow:0 0 2px #fff,0 0 4px currentColor}to{filter:brightness(1.06);text-shadow:0 0 3px #fff,0 0 6px currentColor}}`;
  document.head.appendChild(style);
 }
 function render(data){
  stop();dataNow=data||{};slides=Array.isArray(dataNow.images)?dataNow.images.filter(x=>typeof x==="string"&&x.startsWith("data:image/")):[];
  screen.classList.remove("has-image","is-marquee","is-glow","is-3d");
  if(dataNow.active===false){headline.textContent="M.Onais";subline.textContent="ONLINE AUTOS & MEGA MART";return;}
  headline.textContent=String(dataNow.text||"M.Onais").slice(0,70);subline.textContent=String(dataNow.subtext||"ONLINE AUTOS & MEGA MART").slice(0,100);
  screen.style.background=dataNow.bgColor||"#07152f";headline.style.color=dataNow.textColor||"#ffe77a";
  const fonts={urdu:'"Noto Nastaliq Urdu","Noto Naskh Arabic",serif',naskh:'"Noto Naskh Arabic",Tahoma,serif',english:'Arial,sans-serif',serif:'Georgia,serif'};
  headline.style.fontFamily=fonts[dataNow.font]||fonts.urdu;
  headline.style.fontSize=({small:"9px",medium:"12px",large:"15px"})[dataNow.size]||"12px";
  if(dataNow.effect==="marquee"||dataNow.effect==="glow")screen.classList.add("is-marquee");
  if(dataNow.effect==="glow")screen.classList.add("is-glow");
  if(dataNow.effect==="3d")screen.classList.add("is-3d");
  const mode=dataNow.mode||"text";position=0;showImage=false;showText();
  if(slides.length&&mode==="ads"){showAd();timer=setInterval(()=>{position=(position+1)%slides.length;showAd();},4500);}
  else if(slides.length&&mode==="both"){timer=setInterval(()=>{showImage=!showImage;if(showImage){showAd();}else{position=(position+1)%slides.length;showText();}},3500);}
 }
 onSnapshot(doc(db,"siteSettings","ledDisplay"),snap=>render(snap.exists()?snap.data():{}),err=>console.warn("LED display settings:",err));
}