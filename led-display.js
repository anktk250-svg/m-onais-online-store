import {getApp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {getFirestore,doc,onSnapshot} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
const db=getFirestore(getApp()),screen=document.getElementById("moLedDisplay");
if(screen){
 const headline=document.getElementById("moLedHeadline"),subline=document.getElementById("moLedSubline"),ads=document.getElementById("moLedAds");
 let timer=null,dataNow={},motionAnimations=[];
 const rainbowStyle=document.createElement("style");
 rainbowStyle.textContent="#moLedDisplay .mo-led-rainbow-flow{background-size:300% 100%!important;background-repeat:no-repeat!important;background-position:0% 50%;background-clip:text!important;-webkit-background-clip:text!important;color:transparent!important;-webkit-text-fill-color:transparent!important}";
 document.head.appendChild(rainbowStyle);
 const inlineImageStyle=document.createElement("style");
 inlineImageStyle.textContent=`#moLedDisplay .mo-led-copy{width:100%;padding:0 27px;box-sizing:border-box;align-items:flex-start!important}#moLedDisplay .mo-led-inline-image{position:absolute!important;top:50%!important;display:block!important;object-fit:contain!important;margin:0!important;padding:0!important;border:0!important;border-radius:3px!important;background:transparent!important;box-shadow:none!important;z-index:5!important;transform:translate(-50%,-50%)!important;pointer-events:none!important}#moLedDisplay .mo-led-inline-image.left{left:12px!important}#moLedDisplay .mo-led-inline-image.center{left:50%!important}#moLedDisplay .mo-led-inline-image.right{left:calc(100% - 12px)!important}`;
 document.head.appendChild(inlineImageStyle);
 const stop=()=>{if(timer){clearInterval(timer);timer=null;}motionAnimations.forEach(animation=>{try{animation.cancel();}catch(e){}});motionAnimations=[];};
 const imageList=()=>["imageLeft","imageCenter","imageRight"].map(k=>dataNow[k]).filter(x=>typeof x==="string"&&x.startsWith("data:image/"));
 function clearInline(){screen.querySelectorAll(".mo-led-inline-image").forEach(img=>img.remove());}
 function showText(){screen.classList.remove("has-image");}
 function showAd(src){if(!src)return;screen.classList.add("has-image");ads.innerHTML="";const img=document.createElement("img");img.alt="M.Onais advertisement";img.src=src;img.style.cssText="display:block;width:100%;height:100%;object-fit:contain;";ads.appendChild(img);}
 function showInlineImages(){
  const copy=screen.querySelector(".mo-led-copy");if(!copy)return;clearInline();
  const positions=[["left","imageLeft","displayLeft",23],["center","imageCenter","displayCenter",29],["right","imageRight","displayRight",23]];
  for(const [place,key,sizeKey,defaultSize] of positions){
   const src=dataNow[key];if(typeof src!=="string"||!src.startsWith("data:image/"))continue;
   const img=document.createElement("img");img.className="mo-led-inline-image "+place;img.alt="";img.setAttribute("aria-hidden","true");
   const px=Math.max(12,Math.min(54,Number(dataNow[sizeKey])||defaultSize));
   img.style.width=px+"px";img.style.height=px+"px";img.src=src;copy.appendChild(img);
  }
 }
 function applyTextColors(line,c1,c2,mode){
  line.classList.remove("mo-led-two-colors","mo-led-rainbow-flow");
  line.style.setProperty("background-image","none","important");
  line.style.setProperty("background-clip","border-box","important");
  line.style.setProperty("-webkit-background-clip","border-box","important");
  line.style.setProperty("background-size","auto","important");
  line.style.removeProperty("animation");
  line.style.setProperty("color",c1,"important");
  line.style.setProperty("-webkit-text-fill-color",c1,"important");
  if(mode==="double"||mode==="rainbow"){
   const rainbow="linear-gradient(90deg,#ff1744 0%,#ff9100 7.14%,#ffea00 14.28%,#00e676 21.42%,#00b0ff 28.56%,#304ffe 35.7%,#8e24aa 42.84%,#ff1744 50%,#ff9100 57.14%,#ffea00 64.28%,#00e676 71.42%,#00b0ff 78.56%,#304ffe 85.7%,#8e24aa 92.84%,#ff1744 100%)";
   const gradient=mode==="double"?`linear-gradient(90deg,${c1},${c2})`:rainbow;
   line.style.setProperty("background-image",gradient,"important");
   line.style.setProperty("background-size",mode==="rainbow"?"300% 100%":"100% 100%","important");
   line.style.setProperty("background-repeat","no-repeat","important");
   line.style.setProperty("background-position","0% 50%");
   line.style.setProperty("background-clip","text","important");
   line.style.setProperty("-webkit-background-clip","text","important");
   line.style.setProperty("color","transparent","important");
   line.style.setProperty("-webkit-text-fill-color","transparent","important");
   if(mode==="rainbow"){
    line.classList.add("mo-led-rainbow-flow");
    if(typeof line.animate==="function"){
     const rainbowAnimation=line.animate([{backgroundPosition:"0% 50%"},{backgroundPosition:"100% 50%"}],{duration:4800,iterations:Infinity,easing:"linear"});
     motionAnimations.push(rainbowAnimation);
    }
   }else line.classList.add("mo-led-two-colors");
  }
 }
 function render(data){
  stop();dataNow=data||{};clearInline();screen.classList.remove("has-image","is-glow","is-3d");
  if(dataNow.active===false){headline.textContent="";subline.textContent="";ads.innerHTML="";return;}
  headline.textContent=String(dataNow.text||"M.Onais").slice(0,70);subline.textContent=String(dataNow.subtext||"ONLINE AUTOS & MEGA MART").slice(0,100);
  const ledBackground=/^#[0-9a-f]{6}$/i.test(String(dataNow.bgColor||""))?String(dataNow.bgColor):"#07152f";
  screen.style.setProperty("background-image","none","important");
  screen.style.setProperty("background-color",ledBackground,"important");
  screen.style.setProperty("background",ledBackground,"important");
  ads.style.setProperty("background-color",ledBackground,"important");
  headline.style.setProperty("--mo-led-text-color",dataNow.textColor||"#ffe77a");headline.style.setProperty("--mo-led-text-color-2",dataNow.textColor2||"#22d3ee");
  const colorModeVersion=Number(dataNow.colorModeVersion)>=2;
  const headlineMode=colorModeVersion?(dataNow.textColorMode||"rainbow"):"rainbow";
  const sublineMode=colorModeVersion?(dataNow.subtextColorMode||"rainbow"):"rainbow";
  applyTextColors(headline,dataNow.textColor||"#ffe77a",dataNow.textColor2||"#22d3ee",headlineMode);
  applyTextColors(subline,dataNow.subtextColor||"#e8faff",dataNow.textColor2||"#22d3ee",sublineMode);
  // Keep the full rainbow fill visible; allow the selected 3D effect to supply its own outline.
  headline.style.removeProperty("text-shadow");
  headline.style.removeProperty("-webkit-text-stroke-width");
  if(headlineMode==="rainbow"){
   headline.style.setProperty("text-shadow","0 0 2px rgba(255,255,255,.18)","important");
   headline.style.setProperty("-webkit-text-stroke-width","0px","important");
  }
  const isUrduLine=line=>/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(line.textContent||"");
  const urduFonts={nastaliq:'"Noto Nastaliq Urdu","Noto Naskh Arabic",serif',naskh:'"Noto Naskh Arabic",Tahoma,serif'};
  const englishFonts={arial:"Arial,sans-serif",georgia:"Georgia,serif",verdana:"Verdana,sans-serif",serif:"serif"};
  const applyLanguageStyle=line=>{
   const urdu=isUrduLine(line),font=urdu?(urduFonts[dataNow.urduFont]||urduFonts.nastaliq):(englishFonts[dataNow.englishFont]||englishFonts.arial);
   line.style.setProperty("font-family",font,"important");line.style.setProperty("direction",urdu?"rtl":"ltr","important");line.style.setProperty("text-align",urdu?"right":"left","important");
  };
  applyLanguageStyle(headline);applyLanguageStyle(subline);
  const sizes={small:"10px",medium:"13px",large:"16px"};
  headline.style.setProperty("font-size",sizes[dataNow.size]||sizes.medium,"important");subline.style.setProperty("font-size",sizes[dataNow.subtextSize]||sizes.medium,"important");
  if(dataNow.effect==="glow")screen.classList.add("is-glow");if(dataNow.effect==="3d")screen.classList.add("is-3d");
  [headline,subline].forEach(line=>{
   line.classList.remove("mo-led-english-left","mo-led-urdu-right");
   line.style.setProperty("display","inline-block","important");
   line.style.setProperty("width","max-content","important");
   line.style.setProperty("max-width","none","important");
   line.style.setProperty("overflow","visible","important");
  });
  const mode=dataNow.mode||"text",images=imageList();
  if(mode!=="ads"&&dataNow.effect==="marquee"){
   requestAnimationFrame(()=>{
    [headline,subline].forEach(line=>{
     const direction=(isUrduLine(line)?dataNow.urduDirection:dataNow.englishDirection)||(isUrduLine(line)?"ltr":"rtl");
     const travel=Math.ceil(screen.clientWidth+line.getBoundingClientRect().width);
     const from=direction==="ltr"?-travel:travel,to=-from;
     const duration=Math.max(4000,Math.min(60000,(travel/45)*1000));
     if(typeof line.animate==="function"){
      const animation=line.animate([{translate:`${from}px 0px`},{translate:`${to}px 0px`}],{duration,iterations:Infinity,easing:"linear"});
      motionAnimations.push(animation);
     }
    });
   });
  }
  if(mode==="ads"&&images.length){let i=0;showAd(images[i]);timer=setInterval(()=>{i=(i+1)%images.length;showAd(images[i]);},4500);}
  else if(mode==="both"){showText();showInlineImages();}
  else{showText();}
 }
 onSnapshot(doc(db,"siteSettings","ledDisplay"),snap=>render(snap.exists()?snap.data():{}),err=>console.warn("LED display settings:",err));
}
