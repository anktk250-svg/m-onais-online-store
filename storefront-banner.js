import {getApp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {getFirestore,doc,onSnapshot} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
const db=getFirestore(getApp());
function connectBrandBanner(){const img=document.getElementById("moMainBrandBanner");if(!img)return;onSnapshot(doc(db,"siteSettings","brandBanner"),snap=>{const url=snap.exists()?snap.data().imageUrl:"";if(url&&/^https:\/\//i.test(url)){img.src=url;}},err=>console.warn("M.Onais banner setting is not available; showing the default banner.",err));}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",connectBrandBanner,{once:true});else connectBrandBanner();
