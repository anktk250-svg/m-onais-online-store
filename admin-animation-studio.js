import {getApp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {getFirestore,doc,getDoc,setDoc,serverTimestamp} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";
const ADMIN_EMAIL="anktk250@gmail.com",auth=getAuth(getApp()),db=getFirestore(getApp()),ref=doc(db,"siteSettings","ledDisplay"),$=id=>document.getElementById(id);
const ids=["mo3dTarget","mo3dMode","mo3dText","mo3dStyle","mo3dFont","mo3dColor","mo3dColor2","mo3dSpeed","mo3dDepth","mo3dEnabled"];
let authorized=false,previewTimer=0;
const get=id=>$(id)?.value??"",set=(id,v)=>{if($(id)&&v!==undefined)$(id).value=String(v);};
function renderPreview(){
 const box=$("mo3dPreview"),label=$("mo3dPreviewText");if(!box||!label)return;
 const text=get("mo3dText").trim()||"M.Onais — 3D Preview";
 label.textContent=text;label.style.color=get("mo3dColor")||"#ffe77a";
 label.style.backgroundImage="none";label.style.webkitBackgroundClip="border-box";label.style.webkitTextFillColor="currentColor";
 label.style.fontFamily=get("mo3dFont")==="nastaliq"?"'Noto Nastaliq Urdu',serif":get("mo3dFont")==="naskh"?"'Noto Naskh Arabic',serif":get("mo3dFont")==="georgia"?"Georgia,serif":get("mo3dFont")==="arial"?"Arial,sans-serif":"inherit";
 label.style.textShadow="";label.style.transform="";label.style.filter="";
 const style=get("mo3dStyle"),depth=Number(get("mo3dDepth")||5),speed=get("mo3dSpeed")==="fast"?"1.1s":get("mo3dSpeed")==="slow"?"4s":"2.2s";
 if(style==="rainbow"){label.style.backgroundImage="linear-gradient(90deg,#ff1744,#ff9100,#ffea00,#00e676,#00b0ff,#8e24aa,#ff1744)";label.style.backgroundClip="text";label.style.webkitBackgroundClip="text";label.style.color="transparent";label.style.webkitTextFillColor="transparent";label.style.textShadow="0 3px 0 #333,0 5px 8px #000";}
 if(style==="gold")label.style.textShadow="0 1px 0 #fff2b2,0 2px 0 #d49b22,0 4px 0 #875500,0 7px 10px #000";
 if(style==="depth")label.style.textShadow="0 1px 0 #fff,0 2px 0 #777,0 4px 0 #333,0 7px 9px #000";
 if(style==="neon")label.style.textShadow="0 0 5px #fff,0 0 12px "+get("mo3dColor2")+",0 0 22px "+get("mo3dColor");
 if(["float","rotate","flip","zoom","pulse"].includes(style)){label.style.animation="mo3dPreview_"+style+" "+speed+" ease-in-out infinite alternate";box.style.perspective="700px";}
 box.dataset.style=style;box.style.setProperty("--mo3d-depth",depth+"px");
}
const style=document.createElement("style");
style.textContent="@keyframes mo3dPreview_float{to{transform:translateY(-9px) rotateX(8deg)}}@keyframes mo3dPreview_rotate{to{transform:rotateY(18deg) rotateX(8deg)}}@keyframes mo3dPreview_flip{to{transform:rotateY(180deg)}}@keyframes mo3dPreview_zoom{to{transform:scale(1.14)}}@keyframes mo3dPreview_pulse{to{transform:scale(1.08);filter:brightness(1.3)}}";
document.head.appendChild(style);
function load(data){const d=data.animationStudio||{};set("mo3dTarget",d.target||"wideBanner");set("mo3dMode",d.mode||"image");set("mo3dText",d.text||"");set("mo3dStyle",d.style||"none");set("mo3dFont",d.font||"auto");set("mo3dColor",d.color||"#ffe77a");set("mo3dColor2",d.color2||"#22d3ee");set("mo3dSpeed",d.speed||"normal");set("mo3dDepth",d.depth||5);$("mo3dEnabled").checked=d.enabled===true;renderPreview();}
onAuthStateChanged(auth,async user=>{authorized=!!user&&(user.email||"").toLowerCase()===ADMIN_EMAIL;const card=$("mo3dStudioCard");if(card)card.hidden=!authorized;if(!authorized)return;try{const snap=await getDoc(ref);load(snap.exists()?snap.data():{});}catch(e){$("mo3dMessage").textContent="3D سیٹنگ لوڈ نہیں ہوئی: "+e.message;}});
ids.forEach(id=>{const el=$(id);el?.addEventListener("input",renderPreview);el?.addEventListener("change",renderPreview);});
$("mo3dSave")?.addEventListener("click",async()=>{const user=auth.currentUser;if(!authorized||!user||(user.email||"").toLowerCase()!==ADMIN_EMAIL){$("mo3dMessage").textContent="صرف مجاز ایڈمن سیٹنگ محفوظ کر سکتا ہے۔";return;}const button=$("mo3dSave");button.disabled=true;$("mo3dMessage").textContent="سیٹنگ محفوظ ہو رہی ہے...";try{const payload={target:get("mo3dTarget"),mode:get("mo3dMode"),text:get("mo3dText").trim(),style:get("mo3dStyle"),font:get("mo3dFont"),color:get("mo3dColor"),color2:get("mo3dColor2"),speed:get("mo3dSpeed"),depth:Number(get("mo3dDepth")||5),enabled:$("mo3dEnabled").checked,updatedAt:serverTimestamp(),updatedBy:user.email};await setDoc(ref,{animationStudio:payload},{merge:true});$("mo3dMessage").textContent="3D Animation Studio کی سیٹنگ محفوظ ہوگئی۔ منتخب اسکرین ریفریش کے بعد ایفیکٹ دکھائے گی۔";}catch(e){$("mo3dMessage").textContent="محفوظ نہیں ہوا: "+(e?.message||"Firebase Rules یا انٹرنیٹ چیک کریں۔");}finally{button.disabled=false;}});
$("mo3dReset")?.addEventListener("click",async()=>{if(!authorized||!auth.currentUser)return;$("mo3dEnabled").checked=false;set("mo3dStyle","none");renderPreview();$("mo3dSave").click();});
