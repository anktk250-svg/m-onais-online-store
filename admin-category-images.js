import {getApp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {processImage} from "./image-tools.js?v=2";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {getFirestore,collection,getDocsFromServer,doc,setDoc,deleteDoc,serverTimestamp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
const db=getFirestore(getApp()),auth=getAuth(getApp()),$=id=>document.getElementById(id),admin="anktk250@gmail.com";
const cats=[["motorcycle","Motorcycle Spare Parts","category-motorcycle.jpg","🏍️"],["bicycle","Bicycle Spare Parts","category-bicycle.jpg","🚲"],["electrical","Electrical Items","category-electrical.jpg","⚡"],["tools","Tools & Accessories","category-tools.jpg","🛠️"],["kitchen","Kitchen Products","category-kitchen.jpg","🍳"],["general","General Products","category-general.jpg","🛍️"]];
let saved={};
const say=t=>$("categoryImageMessage").textContent=t;
async function makeImage(file,removeBackground=false,maxDimension=1000){
 return processImage(file,{removeBackground,maxDimension,maxBytes:160000,quality:.82});
}
function draw(){
 const host=$("categoryImageManager");
 host.innerHTML=cats.map(([id,name,fallback,icon])=>'<div style="display:grid;grid-template-columns:76px minmax(0,1fr);gap:10px;align-items:center;padding:12px 0;border-bottom:1px solid #e2e8f0"><img data-prev="'+id+'" src="'+(saved[id]?.imageData||fallback)+'" alt="" style="width:76px;height:76px;object-fit:contain;background:#f1f5f9;border-radius:8px"><div><b>'+icon+' '+name+'</b><input type="file" accept="image/*" data-file="'+id+'"><label style="display:flex;align-items:center;gap:6px;font-size:12px"><input type="checkbox" data-remove="'+id+'" style="width:auto"> بیک گراؤنڈ ریموو</label><label style="display:block;font-size:12px">تصویر کا سائز <input type="range" min="320" max="1600" step="80" value="1000" data-size="'+id+'"></label><div class="actions"><button type="button" class="gold" data-save="'+id+'">تصویر محفوظ کریں</button><button type="button" class="danger" data-reset="'+id+'">ڈیفالٹ بحال کریں</button></div><small>'+(saved[id]?.imageData?"اپلوڈ کردہ تصویر":"اصل ڈیفالٹ تصویر")+'</small></div></div>').join("");
 host.querySelectorAll("[data-file]").forEach(el=>el.addEventListener("change",()=>{const f=el.files?.[0];if(!f)return;const u=URL.createObjectURL(f),im=host.querySelector('[data-prev="'+el.dataset.file+'"]');im.onload=()=>URL.revokeObjectURL(u);im.src=u;}));
 host.querySelectorAll("[data-save]").forEach(el=>el.onclick=()=>save(el.dataset.save));
 host.querySelectorAll("[data-reset]").forEach(el=>el.onclick=()=>reset(el.dataset.reset));
}
async function load(){try{const s=await getDocsFromServer(collection(db,"categoryImages"));saved={};s.docs.forEach(d=>saved[d.id]=d.data());draw();say("کیٹیگری تصاویر لوڈ ہوگئیں۔");}catch(e){say("لوڈ نہیں ہوئیں: "+(e.code||"")+" "+e.message);}}
async function save(id){const f=$("categoryImageManager").querySelector('[data-file="'+id+'"]').files?.[0];if(!f){say("پہلے تصویر منتخب کریں۔");return;}say("تصویر محفوظ ہو رہی ہے...");try{const controls=$("categoryImageManager"),remove=!!controls.querySelector('[data-remove="'+id+'"]')?.checked,size=Number(controls.querySelector('[data-size="'+id+'"]')?.value||1000);const imageData=await makeImage(f,remove,size);await setDoc(doc(db,"categoryImages",id),{imageData,updatedAt:serverTimestamp(),updatedBy:auth.currentUser.email});saved[id]={imageData};draw();say("تصویر محفوظ ہوگئی۔");}catch(e){say("محفوظ نہیں ہوئی: "+(e.code||"")+" "+e.message);}}
async function reset(id){if(!confirm("اپلوڈ کردہ تصویر حذف کرکے اصل ڈیفالٹ تصویر بحال کریں؟"))return;say("ڈیفالٹ تصویر بحال ہو رہی ہے...");try{await deleteDoc(doc(db,"categoryImages",id));delete saved[id];draw();say("ڈیفالٹ تصویر بحال ہوگئی۔");}catch(e){say("حذف نہیں ہوئی: "+(e.code||"")+" "+e.message);}}
onAuthStateChanged(auth,u=>{const ok=!!u&&(u.email||"").toLowerCase()===admin;$("categoryImageAdminCard").hidden=!ok;if(ok)load();});
