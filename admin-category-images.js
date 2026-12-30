import {getApp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {getFirestore,collection,getDocs,doc,setDoc,deleteDoc,serverTimestamp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
const db=getFirestore(getApp()),auth=getAuth(getApp()),$=id=>document.getElementById(id),admin="anktk250@gmail.com";
const cats=[["motorcycle","Motorcycle Spare Parts","category-motorcycle.jpg","🏍️"],["bicycle","Bicycle Spare Parts","category-bicycle.jpg","🚲"],["electrical","Electrical Items","category-electrical.jpg","⚡"],["tools","Tools & Accessories","category-tools.jpg","🛠️"],["kitchen","Kitchen Products","category-kitchen.jpg","🍳"],["general","General Products","category-general.jpg","🛍️"]];
let saved={};
const say=t=>$("categoryImageMessage").textContent=t;
async function makeImage(file){
 if(!file||!file.type.startsWith("image/"))throw Error("صرف تصویر منتخب کریں۔");
 const bmp=await createImageBitmap(file);
 try{let scale=Math.min(1,1200/Math.max(bmp.width,bmp.height));for(let n=0;n<7;n++){const c=document.createElement("canvas");c.width=Math.max(1,Math.round(bmp.width*scale));c.height=Math.max(1,Math.round(bmp.height*scale));c.getContext("2d").drawImage(bmp,0,0,c.width,c.height);for(const q of [.84,.74,.64,.54,.44,.34]){const data=c.toDataURL("image/webp",q);if(data.startsWith("data:image/webp")&&data.length<=600000)return data;}scale*=.82;}throw Error("تصویر بہت بڑی ہے؛ چھوٹی تصویر منتخب کریں۔");}finally{bmp.close();}
}
function draw(){
 const host=$("categoryImageManager");
 host.innerHTML=cats.map(([id,name,fallback,icon])=>'<div style="display:grid;grid-template-columns:76px minmax(0,1fr);gap:10px;align-items:center;padding:12px 0;border-bottom:1px solid #e2e8f0"><img data-prev="'+id+'" src="'+(saved[id]?.imageData||fallback)+'" alt="" style="width:76px;height:76px;object-fit:contain;background:#f1f5f9;border-radius:8px"><div><b>'+icon+' '+name+'</b><input type="file" accept="image/*" data-file="'+id+'"><div class="actions"><button type="button" class="gold" data-save="'+id+'">تصویر محفوظ کریں</button><button type="button" class="danger" data-reset="'+id+'">ڈیفالٹ بحال کریں</button></div><small>'+(saved[id]?.imageData?"اپلوڈ کردہ تصویر":"اصل ڈیفالٹ تصویر")+'</small></div></div>').join("");
 host.querySelectorAll("[data-file]").forEach(el=>el.addEventListener("change",()=>{const f=el.files?.[0];if(!f)return;const u=URL.createObjectURL(f),im=host.querySelector('[data-prev="'+el.dataset.file+'"]');im.onload=()=>URL.revokeObjectURL(u);im.src=u;}));
 host.querySelectorAll("[data-save]").forEach(el=>el.onclick=()=>save(el.dataset.save));
 host.querySelectorAll("[data-reset]").forEach(el=>el.onclick=()=>reset(el.dataset.reset));
}
async function load(){try{const s=await getDocs(collection(db,"categoryImages"));saved={};s.docs.forEach(d=>saved[d.id]=d.data());draw();say("کیٹیگری تصاویر لوڈ ہوگئیں۔");}catch(e){say("لوڈ نہیں ہوئیں: "+(e.code||"")+" "+e.message);}}
async function save(id){const f=$("categoryImageManager").querySelector('[data-file="'+id+'"]').files?.[0];if(!f){say("پہلے تصویر منتخب کریں۔");return;}say("تصویر محفوظ ہو رہی ہے...");try{const imageData=await makeImage(f);await setDoc(doc(db,"categoryImages",id),{imageData,updatedAt:serverTimestamp(),updatedBy:auth.currentUser.email});saved[id]={imageData};draw();say("تصویر محفوظ ہوگئی۔");}catch(e){say("محفوظ نہیں ہوئی: "+(e.code||"")+" "+e.message);}}
async function reset(id){if(!confirm("اپلوڈ کردہ تصویر حذف کرکے اصل ڈیفالٹ تصویر بحال کریں؟"))return;say("ڈیفالٹ تصویر بحال ہو رہی ہے...");try{await deleteDoc(doc(db,"categoryImages",id));delete saved[id];draw();say("ڈیفالٹ تصویر بحال ہوگئی۔");}catch(e){say("حذف نہیں ہوئی: "+(e.code||"")+" "+e.message);}}
onAuthStateChanged(auth,u=>{const ok=!!u&&(u.email||"").toLowerCase()===admin;$("categoryImageAdminCard").hidden=!ok;if(ok)load();});
