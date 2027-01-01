let backgroundRemovalModulePromise;

async function getBackgroundRemovalModule(){
 if(!backgroundRemovalModulePromise){
  backgroundRemovalModulePromise=import("https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.7.0/+esm").catch(error=>{
   backgroundRemovalModulePromise=null;
   throw new Error("بیک گراؤنڈ ریموو ماڈیول ڈاؤن لوڈ نہیں ہو سکا۔ انٹرنیٹ بحال ہونے پر دوبارہ کوشش کریں۔");
  });
 }
 return backgroundRemovalModulePromise;
}

async function removeImageBackground(file){
 const module=await getBackgroundRemovalModule();
 const remove=module.removeBackground||module.default;
 if(typeof remove!=="function")throw new Error("بیک گراؤنڈ ریموو سروس دستیاب نہیں۔");
 try{
  return await remove(file,{model:"small",output:{format:"image/png",quality:0.9}});
 }catch(error){
  throw new Error("AI بیک گراؤنڈ ریموو مکمل نہیں کر سکا۔ دوبارہ کوشش کریں؛ اصل تصویر محفوظ ہے۔");
 }
}

export async function processImage(file,options={}){
 if(!file||!String(file.type||"").startsWith("image/"))throw new Error("صرف تصویر منتخب کریں۔");
 const removeBackground=options.removeBackground===true;
 const maxDimension=Math.min(2400,Math.max(240,Number(options.maxDimension)||1200));
 const maxBytes=Math.max(50000,Number(options.maxBytes)||600000);
 const quality=Math.min(.92,Math.max(.35,Number(options.quality)||.82));
 let source=file;
 if(removeBackground)source=await removeImageBackground(file);
 let bitmap;
 try{bitmap=await createImageBitmap(source);}catch(error){throw new Error("تصویر نہیں کھل سکی؛ JPG، PNG یا WebP منتخب کریں۔");}
 try{
  let scale=Math.min(1,maxDimension/Math.max(bitmap.width,bitmap.height));
  for(let attempt=0;attempt<10;attempt++){
   const canvas=document.createElement("canvas");
   canvas.width=Math.max(1,Math.round(bitmap.width*scale));
   canvas.height=Math.max(1,Math.round(bitmap.height*scale));
   const context=canvas.getContext("2d");
   if(!context)throw new Error("تصویر تیار کرنے کے لیے میموری دستیاب نہیں۔");
   context.clearRect(0,0,canvas.width,canvas.height);
   context.drawImage(bitmap,0,0,canvas.width,canvas.height);
   let data=canvas.toDataURL("image/webp",quality);
   if(!data.startsWith("data:image/webp")){
    const preserveAlpha=removeBackground||/image\/(?:png|webp)/i.test(String(source.type||file.type||""));
    data=preserveAlpha?canvas.toDataURL("image/png"):canvas.toDataURL("image/jpeg",quality);
   }
   if(data.length<=maxBytes)return data;
   scale*=.82;
  }
  throw new Error("تصویر مقررہ سائز میں نہیں آ رہی؛ تصویر کا سائز کم منتخب کریں۔");
 }finally{bitmap.close();}
}


/* Slot-aware responsive profiles. Every variant preserves the source aspect ratio. */
export function getResponsiveImageProfiles(slot="product",maxDimension){
 const presets={
  product:{mobile:[360,85000],tablet:[720,145000],desktop:[1200,210000]},
  category:{mobile:[320,60000],tablet:[560,100000],desktop:[900,150000]},
  offer:{mobile:[320,70000],tablet:[640,125000],desktop:[1000,190000]},
  hero:{mobile:[480,90000],tablet:[960,165000],desktop:[1600,230000]}
 };
 const preset=presets[slot]||presets.product;
 const requested=Math.min(2400,Math.max(320,Number(maxDimension)||preset.desktop[0]));
 const ratio=requested/preset.desktop[0];
 return Object.fromEntries(Object.entries(preset).map(([name,[dimension,bytes]])=>[
  name,
  {maxDimension:Math.max(240,Math.round(dimension*ratio)),maxBytes:bytes}
 ]));
}

export async function processResponsiveImages(file,options={}){
 if(!file||!String(file.type||"").startsWith("image/"))throw new Error("صرف تصویر منتخب کریں۔");
 const removeBackground=options.removeBackground===true;
 const profiles=options.profiles||getResponsiveImageProfiles(options.slot||"product",options.maxDimension);
 const quality=Math.min(.92,Math.max(.35,Number(options.quality)||.82));
 let source=file;
 if(removeBackground)source=await removeImageBackground(file);
 let bitmap;
 try{bitmap=await createImageBitmap(source);}catch(error){throw new Error("تصویر نہیں کھل سکی؛ JPG، PNG یا WebP منتخب کریں۔");}
 try{
  const output={};
  for(const [name,profile] of Object.entries(profiles)){
   const maxDimension=Math.min(2400,Math.max(240,Number(profile.maxDimension)||1200));
   const maxBytes=Math.max(30000,Number(profile.maxBytes)||160000);
   let scale=Math.min(1,maxDimension/Math.max(bitmap.width,bitmap.height));
   let data="";
   for(let attempt=0;attempt<10;attempt++){
    const canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const context=canvas.getContext("2d");
    if(!context)throw new Error("تصویر تیار کرنے کے لیے میموری دستیاب نہیں۔");
    context.clearRect(0,0,canvas.width,canvas.height);
    context.drawImage(bitmap,0,0,canvas.width,canvas.height);
    data=canvas.toDataURL("image/webp",quality);
    if(!data.startsWith("data:image/webp")){
     const preserveAlpha=removeBackground||/image\/(?:png|webp)/i.test(String(source.type||file.type||""));
     data=preserveAlpha?canvas.toDataURL("image/png"):canvas.toDataURL("image/jpeg",quality);
    }
    if(data.length<=maxBytes)break;
    data="";
    scale*=.82;
   }
   if(!data)throw new Error("تصویر کا "+name+" ورژن مقررہ سائز میں نہیں آ رہا؛ کم ریزولوشن منتخب کریں۔");
   output[name]=data;
  }
  return output;
 }finally{bitmap.close();}
}
