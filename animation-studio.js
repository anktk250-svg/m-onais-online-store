import {getApp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {getFirestore,doc,onSnapshot} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
const db=getFirestore(getApp());
const targets={wideBanner:"#adCarousel",categories:"#categories",saleBanner:".mo-sale-banner",brandBanner:".banner",products:"#products",middleLED:"#moLedDisplay"};
const css=document.createElement("style");
css.textContent=`
.mo3d-target-image{transform-style:preserve-3d;backface-visibility:visible;will-change:transform,filter;transition:filter .25s ease}
.mo3d-target-image.mo3d-depth{filter:drop-shadow(0 8px 7px rgba(0,0,0,.45));transform:perspective(900px) rotateX(2deg) translateZ(5px)}
.mo3d-target-image.mo3d-rainbow{filter:hue-rotate(0deg) drop-shadow(0 7px 8px rgba(0,0,0,.4))}
.mo3d-target-image.mo3d-gold{filter:sepia(.28) saturate(1.35) drop-shadow(0 7px 8px rgba(0,0,0,.5))}
.mo3d-target-image.mo3d-neon{filter:drop-shadow(0 0 8px var(--mo3d-color2))}
.mo3d-target-image.mo3d-float{animation:mo3dFloat var(--mo3d-speed) ease-in-out infinite alternate}
.mo3d-target-image.mo3d-rotate{animation:mo3dRotate var(--mo3d-speed) ease-in-out infinite alternate}
.mo3d-target-image.mo3d-flip{animation:mo3dFlip var(--mo3d-speed) ease-in-out infinite alternate}
.mo3d-target-image.mo3d-zoom{animation:mo3dZoom var(--mo3d-speed) ease-in-out infinite alternate}
.mo3d-target-image.mo3d-pulse{animation:mo3dPulse var(--mo3d-speed) ease-in-out infinite alternate}
.mo3d-overlay{position:absolute!important;z-index:20!important;left:4%!important;right:4%!important;top:50%!important;transform:translateY(-50%) translateZ(var(--mo3d-depth))!important;text-align:center!important;pointer-events:none!important;font-weight:900!important;line-height:1.35!important;overflow-wrap:anywhere!important;text-shadow:0 3px 5px #000!important}
.mo3d-overlay.mo3d-rainbow{background:linear-gradient(90deg,#ff1744,#ff9100,#ffea00,#00e676,#00b0ff,#8e24aa,#ff1744)!important;background-size:250% 100%!important;background-clip:text!important;-webkit-background-clip:text!important;color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:0 3px 4px #111!important}
.mo3d-overlay.mo3d-gold{color:#ffd76a!important;text-shadow:0 1px 0 #fff1b8,0 3px 0 #a66b00,0 6px 9px #000!important}
.mo3d-overlay.mo3d-neon{color:var(--mo3d-color)!important;text-shadow:0 0 5px #fff,0 0 13px var(--mo3d-color2),0 0 24px var(--mo3d-color)!important}
.mo3d-overlay.mo3d-depth{color:var(--mo3d-color)!important;text-shadow:0 1px 0 #fff,0 2px 0 #777,0 4px 0 #333,0 7px 10px #000!important}
.mo3d-overlay.mo3d-float{animation:mo3dFloat var(--mo3d-speed) ease-in-out infinite alternate}
.mo3d-overlay.mo3d-rotate{animation:mo3dRotate var(--mo3d-speed) ease-in-out infinite alternate}
.mo3d-overlay.mo3d-flip{animation:mo3dFlip var(--mo3d-speed) ease-in-out infinite alternate}
.mo3d-overlay.mo3d-zoom{animation:mo3dZoom var(--mo3d-speed) ease-in-out infinite alternate}
.mo3d-overlay.mo3d-pulse{animation:mo3dPulse var(--mo3d-speed) ease-in-out infinite alternate}
@keyframes mo3dFloat{to{transform:perspective(800px) translateY(-8px) rotateX(7deg)}}
@keyframes mo3dRotate{to{transform:perspective(800px) rotateY(16deg) rotateX(7deg)}}
@keyframes mo3dFlip{to{transform:perspective(800px) rotateY(180deg)}}
@keyframes mo3dZoom{to{transform:scale(1.12)}}
@keyframes mo3dPulse{to{transform:scale(1.07);filter:brightness(1.3)}}
@media(prefers-reduced-motion:reduce){.mo3d-target-image,.mo3d-overlay{animation:none!important;transition:none!important}}
`;
document.head.appendChild(css);
let current=null,observer=null,scheduled=false;
function clear(){
 document.querySelectorAll(".mo3d-target-image").forEach(el=>el.classList.remove("mo3d-target-image","mo3d-depth","mo3d-rainbow","mo3d-gold","mo3d-neon","mo3d-float","mo3d-rotate","mo3d-flip","mo3d-zoom","mo3d-pulse"));
 document.querySelectorAll(".mo3d-overlay").forEach(el=>el.remove());
}
function render(){
 if(!current)return;clear();
 const d=current;if(!d.enabled||d.style==="none")return;
 const selector=targets[d.target];if(!selector)return;
 const root=document.querySelector(selector);if(!root)return;
 const style=d.style,mode=d.mode||"image",speed=d.speed==="fast"?"1.1s":d.speed==="slow"?"4s":"2.2s";
 root.style.setProperty("--mo3d-speed",speed);root.style.setProperty("--mo3d-depth",Math.max(1,Math.min(12,Number(d.depth)||5))+"px");root.style.setProperty("--mo3d-color",d.color||"#ffe77a");root.style.setProperty("--mo3d-color2",d.color2||"#22d3ee");
 if(mode==="image"||mode==="both"){
  const imgs=[];if(root instanceof HTMLImageElement)imgs.push(root);else imgs.push(...root.querySelectorAll("img"));
  imgs.forEach(img=>{img.classList.add("mo3d-target-image","mo3d-"+style);});
 }
 if((mode==="text"||mode==="both")&&String(d.text||"").trim()){
  let overlay=root.querySelector(":scope > .mo3d-overlay");
  if(!overlay){overlay=document.createElement("div");overlay.className="mo3d-overlay";root.appendChild(overlay);}
  overlay.textContent=String(d.text).slice(0,100);overlay.classList.add("mo3d-"+style);overlay.style.setProperty("--mo3d-color",d.color||"#ffe77a");overlay.style.setProperty("--mo3d-color2",d.color2||"#22d3ee");
  overlay.style.fontFamily=d.font==="nastaliq"?"'Noto Nastaliq Urdu',serif":d.font==="naskh"?"'Noto Naskh Arabic',serif":d.font==="arial"?"Arial,sans-serif":d.font==="georgia"?"Georgia,serif":"inherit";
  overlay.dir=/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(d.text)?"rtl":"ltr";
  overlay.style.fontSize=root.id==="moLedDisplay"?"clamp(10px,2vw,18px)":"clamp(16px,3vw,34px)";
  if(style==="rainbow")overlay.classList.add("mo3d-rainbow");
 }
}
function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;render();});}
onSnapshot(doc(db,"siteSettings","ledDisplay"),snap=>{current=snap.exists()?snap.data().animationStudio||null:null;schedule();},err=>console.warn("3D animation settings:",err));
const watch=()=>{if(observer)observer.disconnect();observer=new MutationObserver(mutations=>{if(mutations.some(m=>[...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===1&&!n.classList?.contains("mo3d-overlay"))))schedule();});Object.values(targets).forEach(selector=>{const el=document.querySelector(selector);if(el)observer.observe(el,{childList:true,subtree:true});});};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>{watch();schedule();});else{watch();schedule();}
