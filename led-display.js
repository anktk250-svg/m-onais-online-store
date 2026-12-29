import {getApp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {getFirestore,doc,onSnapshot} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
const db=getFirestore(getApp()),screen=document.getElementById("moLedDisplay");
if(screen){
 const headline=document.getElementById("moLedHeadline"),subline=document.getElementById("moLedSubline"),ads=document.getElementById("moLedAds");
 let timer=null,slides=[],position=0,showImage=false,dataNow={},rainbowAnimation=null;
const inlineImageStyle=document.createElement("style");
inlineImageStyle.textContent=`@keyframes moLedImageTravel{0%{left:0;transform:translateY(-50%)}100%{left:calc(100% - 40px);transform:translateY(-50%)}}#moLedDisplay .mo-led-copy{width:100%;padding-right:40px;box-sizing:border-box;align-items:flex-start!important}#moLedDisplay .mo-led-inline-image{position:absolute!important;left:0!important;right:auto!important;top:50%!important;transform:translateY(-50%)!important;display:block!important;width:40px!important;height:40px!important;max-width:40px!important;max-height:40px!important;object-fit:contain!important;margin:0!important;padding:0!important;border:0!important;border-radius:4px!important;background:transparent!important;box-shadow:none!important;z-index:5!important;animation:moLedImageTravel 9s linear infinite alternate!important;}`;
document.head.appendChild(inlineImageStyle);

 const stop=()=>{if(timer){clearInterval(timer);timer=null;}};
 function showText(){screen.classList.remove("has-image");}
 function showAd(){if(!slides.length)return;screen.classList.add("has-image");ads.innerHTML='<img src="'+slides[position]+'" alt="M.Onais advertisement">';}
 function showInlineImages(){
  const copy=screen.querySelector(".mo-led-copy");
  if(!copy||!slides.length)return;
  copy.querySelectorAll(".mo-led-inline-image").forEach(img=>img.remove());
  const img=document.createElement("img");
  img.className="mo-led-inline-image";img.alt="";img.setAttribute("aria-hidden","true");
  img.src=slides[position];copy.appendChild(img);
 }

 function render(data){
  stop();dataNow=data||{};subline.style.setProperty("color",dataNow.subtextColor||"#e8faff","important");slides=Array.isArray(dataNow.images)?dataNow.images.filter(x=>typeof x==="string"&&x.startsWith("data:image/")):[];
  screen.classList.remove("has-image","is-marquee","is-glow","is-3d");
  if(dataNow.active===false){headline.textContent="M.Onais";subline.textContent="ONLINE AUTOS & MEGA MART";return;}
  headline.textContent=String(dataNow.text||"M.Onais").slice(0,70);subline.textContent=String(dataNow.subtext||"ONLINE AUTOS & MEGA MART").slice(0,100);
  const bg=dataNow.bgColor||"#07152f",c1=dataNow.textColor||"#ffe77a",c2=dataNow.textColor2||"#22d3ee",two=dataNow.textColorMode==="double",rainbow=dataNow.textColorMode==="rainbow";
  if(rainbowAnimation){rainbowAnimation.cancel();rainbowAnimation=null;}
  screen.style.setProperty("background",bg,"important");
  headline.style.setProperty("--mo-led-text-color",c1);
  headline.style.setProperty("--mo-led-text-color-2",c2);
  headline.classList.toggle("mo-led-two-colors",two||rainbow);
  headline.classList.toggle("mo-led-rainbow-flow",rainbow);
  headline.style.setProperty("background-image","none","important");
  headline.style.setProperty("display","block","important");
  headline.style.setProperty("width","100%","important");
  headline.style.setProperty("max-width","100%","important");
  headline.style.setProperty("background-size","auto","important");
  headline.style.setProperty("background-position","0% 50%");
  headline.style.setProperty("background-clip","border-box","important");
  headline.style.setProperty("-webkit-background-clip","border-box","important");
  headline.style.setProperty("color",c1,"important");
  headline.style.setProperty("-webkit-text-fill-color",c1,"important");
  headline.style.removeProperty("text-shadow");
  headline.style.removeProperty("filter");
  if(two){
   headline.style.setProperty("background-image",`linear-gradient(90deg,${c1},${c2})`,"important");
   headline.style.setProperty("background-size","100% 100%","important");
   headline.style.setProperty("background-clip","text","important");
   headline.style.setProperty("-webkit-background-clip","text","important");
   headline.style.setProperty("color","transparent","important");
   headline.style.setProperty("-webkit-text-fill-color","transparent","important");
  }else if(rainbow){
   headline.style.setProperty("display","inline-block","important");
   headline.style.setProperty("width","max-content","important");
   headline.style.setProperty("max-width","100%","important");
   headline.style.setProperty("background-image","linear-gradient(90deg,#ff0000 0%,#ff8000 7.1%,#ffff00 14.2%,#008000 21.3%,#0000ff 28.4%,#800080 35.5%,#ff69b4 42.6%,#d4af37 49.7%,#ff0000 56.8%,#ff8000 63.9%,#ffff00 71%,#008000 78.1%,#0000ff 85.2%,#800080 92.3%,#ff69b4 99%,#d4af37 100%)","important");
   headline.style.setProperty("background-size","200% 100%","important");
   headline.style.setProperty("background-clip","text","important");
   headline.style.setProperty("-webkit-background-clip","text","important");
   headline.style.setProperty("color","transparent","important");
   headline.style.setProperty("-webkit-text-fill-color","transparent","important");
   headline.style.setProperty("text-shadow","none","important");
   headline.style.setProperty("filter","none","important");
   if(typeof headline.animate==="function"){
    rainbowAnimation=headline.animate([{backgroundPosition:"0% 50%"},{backgroundPosition:"100% 50%"}],{duration:4000,iterations:Infinity,easing:"linear"});
   }
  }
  const fonts={urdu:'"Noto Nastaliq Urdu","Noto Naskh Arabic",serif',naskh:'"Noto Naskh Arabic",Tahoma,serif',english:'Arial,sans-serif',serif:'Georgia,serif'};
  headline.style.fontFamily=fonts[dataNow.font]||fonts.urdu;
  const ledFontSizes={small:"10px",medium:"13px",large:"16px"};headline.style.setProperty("font-size",ledFontSizes[dataNow.size]||ledFontSizes.medium,"important");
  const sublineFontSizes={small:"10px",medium:"13px",large:"16px"};subline.style.setProperty("font-size",sublineFontSizes[dataNow.subtextSize]||sublineFontSizes.medium,"important");
  const copy=screen.querySelector(".mo-led-copy");
  if(copy){
   [headline,subline].forEach(line=>{
    line.classList.remove("mo-led-english-left","mo-led-urdu-right");
    line.style.setProperty("width","max-content","important");
    line.style.setProperty("max-width","none","important");
   });
   requestAnimationFrame(()=>{
    const available=Math.max(0,screen.clientWidth-8);
    [headline,subline].forEach(line=>{
     const isUrdu=/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(line.textContent||"");
     line.classList.add(isUrdu?"mo-led-urdu-right":"mo-led-english-left");
     const textWidth=Math.max(1,line.scrollWidth);
     const durationSeconds=Math.min(60,Math.max(4,(textWidth*2)/50));
     line.style.setProperty("--mo-led-duration",durationSeconds.toFixed(2)+"s");
    });
   });
  }
  if(dataNow.effect==="marquee")screen.classList.add("is-marquee");
  if(dataNow.effect==="glow")screen.classList.add("is-glow");
  if(dataNow.effect==="3d")screen.classList.add("is-3d");
  const mode=dataNow.mode||"text";position=0;showImage=false;showText();
  if(slides.length&&mode==="ads"){showAd();timer=setInterval(()=>{position=(position+1)%slides.length;showAd();},4500);}
  else if(slides.length&&mode==="both"){showText();showInlineImages();timer=setInterval(()=>{position=(position+1)%slides.length;screen.querySelectorAll(".mo-led-inline-image").forEach(img=>{img.src=slides[position];});},3500);}
 }
 onSnapshot(doc(db,"siteSettings","ledDisplay"),snap=>render(snap.exists()?snap.data():{}),err=>console.warn("LED display settings:",err));
}