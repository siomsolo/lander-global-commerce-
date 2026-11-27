import React, { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDownToLine, Sparkles, ImagePlus, LayoutTemplate, MessageCircle, UploadCloud, Languages, Check, Copy, Smartphone, WandSparkles, Menu, X, Trash2, Package, Plus } from 'lucide-react';
import './styles.css';

const labels = {
  en: {
    greeting:'Build a product landing page. Download it. Sell anywhere.',
    subtitle:'One clean template, your product photos, and a WhatsApp button. No store hosting, checkout or tracking.',
    create:'Create your landing page', intro:'Add your product details and up to two advertising images.',
    product:'Product name', productHint:'e.g. Ceramic coffee cup', price:'Price (optional)', priceHint:'e.g. 149 MAD',
    phone:'WhatsApp number', phoneHint:'Country code + number, e.g. 212600000000',
    market:'Market', language:'Page language', productPhoto:'Main product photo',
    adPhotos:'Advertising images (up to 2)', upload:'Choose image', uploadHint:'PNG, JPG or WEBP · max 5 MB each',
    generate:'Prepare page preview', preview:'Page preview', headline:'A better choice for your everyday life.',
    description:'Discover the details that make this product a great fit for your needs.',
    benefits:'Why choose this product', benefit1:'Made for everyday use', benefit2:'A practical choice', benefit3:'Simple and useful design',
    whatsapp:'Order on WhatsApp', noPhone:'Add a WhatsApp number to activate the order button.',
    download:'Download HTML page', copyPrompt:'Copy ad-image prompt', copied:'Prompt copied. Paste it into the local image app.',
    generated:'Preview ready', localNote:'Text and page layout are prepared locally. Generate ad images in the local Android model app, then upload them here.',
    noImage:'Your product photo appears here', faq:'Product information', faqA:'How do I order?', faqB:'Contact us directly on WhatsApp.',
    footer:'A simple page you own and can upload anywhere.', required:'Add a product name and WhatsApp number.',
    remove:'Remove image', maxAds:'You can add up to two advertising images.'
  },
  fr: {
    greeting:'Créez une page produit. Téléchargez-la. Vendez partout.',
    subtitle:'Un modèle simple, vos photos et un bouton WhatsApp. Sans hébergement, paiement ni suivi.',
    create:'Créer votre page de vente', intro:'Ajoutez les détails du produit et jusqu’à deux images publicitaires.',
    product:'Nom du produit', productHint:'Ex. Tasse en céramique', price:'Prix (facultatif)', priceHint:'Ex. 149 MAD',
    phone:'Numéro WhatsApp', phoneHint:'Indicatif + numéro, ex. 212600000000',
    market:'Marché', language:'Langue de la page', productPhoto:'Photo principale du produit',
    adPhotos:'Images publicitaires (2 maximum)', upload:'Choisir une image', uploadHint:'PNG, JPG ou WEBP · 5 Mo max chacune',
    generate:'Préparer l’aperçu', preview:'Aperçu de la page', headline:'Un meilleur choix pour votre quotidien.',
    description:'Découvrez les détails qui rendent ce produit adapté à vos besoins.',
    benefits:'Pourquoi choisir ce produit', benefit1:'Conçu pour un usage quotidien', benefit2:'Un choix pratique', benefit3:'Un design simple et utile',
    whatsapp:'Commander sur WhatsApp', noPhone:'Ajoutez un numéro WhatsApp pour activer le bouton de commande.',
    download:'Télécharger la page HTML', copyPrompt:'Copier le prompt publicitaire', copied:'Prompt copié. Collez-le dans l’application IA locale.',
    generated:'Aperçu prêt', localNote:'Le texte et la mise en page sont préparés localement. Générez les images dans l’application Android locale, puis ajoutez-les ici.',
    noImage:'La photo du produit apparaîtra ici', faq:'Informations produit', faqA:'Comment commander ?', faqB:'Contactez-nous directement sur WhatsApp.',
    footer:'Une page simple que vous possédez et pouvez héberger partout.', required:'Ajoutez le nom du produit et le numéro WhatsApp.',
    remove:'Supprimer l’image', maxAds:'Vous pouvez ajouter deux images publicitaires maximum.'
  },
  ar: {
    greeting:'أنشئ صفحة منتجك، حمّلها، وبع أينما تريد.',
    subtitle:'قالب بسيط وصور منتجك وزر واتساب. دون استضافة متجر أو دفع أو تتبع.',
    create:'إنشاء صفحة هبوط', intro:'أضف معلومات المنتج وصورتين إعلانيتين كحد أقصى.',
    product:'اسم المنتج', productHint:'مثال: كوب قهوة سيراميك', price:'السعر (اختياري)', priceHint:'مثال: 149 درهم',
    phone:'رقم واتساب', phoneHint:'رمز الدولة ثم الرقم، مثال 212600000000',
    market:'السوق', language:'لغة الصفحة', productPhoto:'الصورة الرئيسية للمنتج',
    adPhotos:'صور إعلانية (صورتان كحد أقصى)', upload:'اختر صورة', uploadHint:'PNG أو JPG أو WEBP · 5 ميغابايت كحد أقصى للصورة',
    generate:'تحضير معاينة الصفحة', preview:'معاينة الصفحة', headline:'اختيار أفضل لتفاصيل يومك.',
    description:'اكتشف التفاصيل التي تجعل هذا المنتج مناسباً لاحتياجاتك.',
    benefits:'لماذا تختار هذا المنتج؟', benefit1:'مناسب للاستخدام اليومي', benefit2:'اختيار عملي', benefit3:'تصميم بسيط ومفيد',
    whatsapp:'اطلب عبر واتساب', noPhone:'أضف رقم واتساب لتفعيل زر الطلب.',
    download:'تحميل صفحة HTML', copyPrompt:'نسخ وصف الصورة الإعلانية', copied:'تم نسخ الوصف. ألصقه في تطبيق توليد الصور المحلي.',
    generated:'المعاينة جاهزة', localNote:'يتم إعداد النص والتصميم محلياً. أنشئ الصور الإعلانية في تطبيق النموذج المحلي على Android ثم ارفعها هنا.',
    noImage:'ستظهر صورة المنتج هنا', faq:'معلومات المنتج', faqA:'كيف أطلب المنتج؟', faqB:'تواصل معنا مباشرة عبر واتساب.',
    footer:'صفحة بسيطة تملكها ويمكنك رفعها أينما تريد.', required:'أضف اسم المنتج ورقم واتساب.',
    remove:'حذف الصورة', maxAds:'يمكنك إضافة صورتين إعلانيتين كحد أقصى.'
  }
};

const escapeHtml = (value='') => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const readImage = file => new Promise((resolve,reject) => {
  if (!file || !file.type.startsWith('image/')) return reject(new Error('Choose a valid image file.'));
  if (file.size > 5 * 1024 * 1024) return reject(new Error('Each image must be 5 MB or smaller.'));
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(new Error('Could not read this image.'));
  reader.readAsDataURL(file);
});
const normalizePhone = value => String(value || '').replace(/[^0-9]/g,'');
const localCopy = (product, lang) => {
  const name = product.trim();
  if (lang === 'ar') return {headline: name ? `اكتشف ${name}` : 'اختيار عملي لحياتك اليومية', description: `تعرف على ${name || 'هذا المنتج'} واكتشف تفاصيله ومميزاته. اطلبه بسهولة عبر واتساب.`, benefits:['جودة وعناية بالتفاصيل','مناسب لاحتياجاتك اليومية','اطلبه مباشرة عبر واتساب']};
  if (lang === 'fr') return {headline: name ? `Découvrez ${name}` : 'Un choix pratique au quotidien', description:`Découvrez ${name || 'ce produit'}, ses détails et ses avantages. Commandez simplement par WhatsApp.`, benefits:['Une attention portée aux détails','Pensé pour vos besoins quotidiens','Commande directe sur WhatsApp']};
  return {headline: name ? `Discover ${name}` : 'A practical choice for everyday life', description:`Explore ${name || 'this product'}, its details and benefits. Order directly through WhatsApp.`, benefits:['Thoughtful attention to detail','Made for everyday needs','Direct WhatsApp ordering']};
};

function App(){
  const [uiLang,setUiLang]=useState('ar');
  const [pageLang,setPageLang]=useState('fr');
  const [product,setProduct]=useState('');
  const [price,setPrice]=useState('');
  const [phone,setPhone]=useState('');
  const [market,setMarket]=useState('Morocco');
  const [productImage,setProductImage]=useState('');
  const [adImages,setAdImages]=useState([]);
  const [notice,setNotice]=useState('');
  const [ready,setReady]=useState(false);
  const [menuOpen,setMenuOpen]=useState(false);
  const productRef=useRef(null);
  const adRef=useRef(null);
  const t=labels[uiLang];
  const pageText=localCopy(product,pageLang);
  const digits=normalizePhone(phone);
  const whatsappUrl=digits ? `https://wa.me/${digits}?text=${encodeURIComponent(pageLang==='ar'?`مرحباً، أريد طلب ${product}`:pageLang==='fr'?`Bonjour, je souhaite commander ${product}`:`Hello, I would like to order ${product}`)}` : '';

  const handleProductFile=async file=>{try{setProductImage(await readImage(file));setNotice('');}catch(e){setNotice(e.message);}};
  const handleAdFiles=async files=>{
    try{
      const picked=Array.from(files||[]).slice(0,2-adImages.length);
      const results=await Promise.all(picked.map(readImage));
      setAdImages(current=>[...current,...results].slice(0,2));setNotice('');
    }catch(e){setNotice(e.message);}
  };
  const imagePrompt=()=>{
    const productName=product.trim()||'the exact product shown in the reference image';
    return `Create a premium ecommerce advertising photograph for ${productName}. Use the uploaded reference product image as the exact product reference. Preserve the product identity, silhouette, packaging, label, logo, printed text, colors and proportions. Do not redesign or replace the product. Place it in a clean premium commercial setting for the ${market} market, attractive studio lighting, realistic materials, professional product photography, uncluttered composition, generous negative space for later page layout, no added text, no watermark. Output one square 1:1 image. If using image-to-image, keep denoising/strength low (around 0.20–0.30) to protect the real product.`;
  };
  const copyPrompt=async()=>{try{await navigator.clipboard.writeText(imagePrompt());setNotice(t.copied);}catch{setNotice(imagePrompt());}};
  const downloadPage=()=>{
    if(!product.trim()||!digits){setNotice(t.required);return;}
    const dir=pageLang==='ar'?'rtl':'ltr';
    const title=escapeHtml(product);
    const description=escapeHtml(pageText.description);
    const headline=escapeHtml(pageText.headline);
    const benefits=pageText.benefits.map(x=>`<li>${escapeHtml(x)}</li>`).join('');
    const gallery=adImages.map((src,i)=>`<img class="ad" src="${src}" alt="Product advertising image ${i+1}">`).join('');
    const priceHtml=price.trim()? `<p class="price">${escapeHtml(price)}</p>`:'';
    const html=`<!doctype html><html lang="${pageLang}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${escapeHtml(description)}"><meta name="theme-color" content="#f7f4ef"><style>*{box-sizing:border-box}body{margin:0;background:#f7f4ef;color:#252525;font-family:Arial,sans-serif;line-height:1.65}.wrap{max-width:980px;margin:auto;padding:28px 18px}.hero{display:grid;grid-template-columns:1fr 1fr;gap:30px;align-items:center;background:white;border-radius:22px;padding:24px}.main-photo{width:100%;max-height:520px;object-fit:contain;border-radius:14px;background:#f5f2ed}.copy h1{font-size:clamp(28px,4vw,44px);line-height:1.2;margin:10px 0}.copy p{color:#686868}.price{font-size:24px;font-weight:800;color:#222}.cta{display:inline-flex;background:#168b58;color:white;text-decoration:none;padding:14px 22px;border-radius:10px;font-weight:700;margin-top:12px}.benefits{background:white;border-radius:18px;padding:22px;margin-top:18px}.benefits li{margin:8px 0}.gallery{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:18px}.ad{width:100%;border-radius:16px;object-fit:cover;background:white}.footer{text-align:center;color:#888;padding:24px;font-size:13px}@media(max-width:680px){.hero{grid-template-columns:1fr;padding:15px}.main-photo{max-height:360px}.gallery{grid-template-columns:1fr}}</style></head><body><main class="wrap"><section class="hero">${productImage?`<img class="main-photo" src="${productImage}" alt="${title}">`:'<div class="main-photo"></div>'}<div class="copy"><small>${escapeHtml(market)}</small><h1>${headline}</h1><p>${description}</p>${priceHtml}<a class="cta" href="${whatsappUrl}" target="_blank" rel="noopener">${escapeHtml(labels[pageLang].whatsapp)}</a></div></section>${gallery?`<section class="gallery">${gallery}</section>`:''}<section class="benefits"><h2>${escapeHtml(labels[pageLang].benefits)}</h2><ul>${benefits}</ul></section><footer class="footer">${escapeHtml(product)}</footer></main></body></html>`;
    const blob=new Blob([html],{type:'text/html;charset=utf-8'});
    const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`${product.trim().toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/gi,'-').replace(/^-|-$/g,'')||'lander-page'}.html`;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);setNotice(t.generated);
  };
  return <div className="app" dir={uiLang==='ar'?'rtl':'ltr'}>
    <aside className={'sidebar '+(menuOpen?'open':'')}>
      <div className="brand"><div className="brand-mark"><Sparkles size={20}/></div><span>lander<span className="brand-dot">.</span><small style={{display:'block',fontSize:9,letterSpacing:1,color:'#9a9caf'}}>LANDING PAGE BUILDER</small></span><button className="mobile-close" onClick={()=>setMenuOpen(false)}><X size={18}/></button></div>
      <div className="workspace-label">SIMPLE PRODUCT PAGES</div>
      <nav><button className="nav-item active"><LayoutTemplate size={18}/><span>{t.create}</span></button></nav>
      <div className="sidebar-bottom"><div className="plan-card"><div className="plan-icon"><WandSparkles size={16}/></div><strong>Local-first workflow</strong><span>No paid image API is called by this page builder.</span><button onClick={copyPrompt}><Copy size={14}/> Copy image prompt</button></div><div className="profile"><div className="avatar">L</div><div><strong>Lander</strong><small>HTML export</small></div></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMenuOpen(true)}><Menu size={20}/></button><div className="crumb">Lander <span>/</span> <b>{t.create}</b></div><div className="top-actions"><button className="language" onClick={()=>setUiLang(uiLang==='ar'?'fr':uiLang==='fr'?'en':'ar')}><Languages size={16}/>{uiLang.toUpperCase()}<Plus size={14}/></button><div className="avatar small">L</div></div></header>
      <section className="welcome"><div><div className="eyebrow"><span className="pulse"></span> LOCAL-FIRST · DOWNLOADABLE HTML</div><h1>{t.greeting}</h1><p>{t.subtitle}</p></div><button className="primary" onClick={downloadPage}><ArrowDownToLine size={18}/>{t.download}</button></section>
      <section className="builder-grid">
        <div className="creator-card">
          <div className="section-heading"><div><span className="step">01 — PRODUCT DETAILS</span><h2>{t.create}</h2><p>{t.intro}</p></div><div className="sparkle-bubble"><WandSparkles size={19}/></div></div>
          <div className="dropzone has-image" onClick={()=>productRef.current?.click()}>
            <input ref={productRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e=>handleProductFile(e.target.files?.[0])}/>
            {productImage?<><img src={productImage} alt="Product"/><button className="remove-image" onClick={e=>{e.stopPropagation();setProductImage('')}}><Trash2 size={15}/></button></>:<><div className="upload-icon"><UploadCloud size={24}/></div><strong>{t.productPhoto}</strong><span>{t.uploadHint}</span><button className="browse" type="button">{t.upload}</button></>}
          </div>
          <div className="form-grid">
            <label className="full">{t.product}<input value={product} onChange={e=>setProduct(e.target.value)} placeholder={t.productHint}/></label>
            <label>{t.price}<input value={price} onChange={e=>setPrice(e.target.value)} placeholder={t.priceHint}/></label>
            <label>{t.market}<select value={market} onChange={e=>setMarket(e.target.value)}><option>Morocco</option><option>France</option><option>Senegal</option><option>Ivory Coast</option><option>Global</option></select></label>
            <label className="full">{t.phone}<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder={t.phoneHint} inputMode="tel"/></label>
            <label className="full">{t.language}<select value={pageLang} onChange={e=>setPageLang(e.target.value)}><option value="fr">Français</option><option value="ar">العربية</option><option value="en">English</option></select></label>
          </div>
          <div style={{marginTop:18}}>
            <div className="step">{t.adPhotos}</div>
            <p style={{fontSize:10,color:'#9295a7',margin:'6px 0 10px'}}>{t.uploadHint}</p>
            <input ref={adRef} type="file" accept="image/png,image/jpeg,image/webp" hidden multiple onChange={e=>handleAdFiles(e.target.files)}/>
            <button className="browse" type="button" onClick={()=>adRef.current?.click()}><ImagePlus size={14} style={{verticalAlign:'middle',marginInlineEnd:5}}/>{t.upload}</button>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,marginTop:10}}>{adImages.map((src,i)=><div key={i} style={{position:'relative',height:100,background:'#f4f2f8',borderRadius:8,overflow:'hidden'}}><img src={src} alt={`Ad image ${i+1}`} style={{width:'100%',height:'100%',objectFit:'cover'}}/><button className="remove-image" onClick={()=>setAdImages(current=>current.filter((_,j)=>j!==i))}><Trash2 size={14}/></button></div>)}</div>
          </div>
          <button className="generate" onClick={()=>{if(!product.trim()||!digits){setNotice(t.required);return;}setReady(true);setNotice(t.generated);}}><Sparkles size={17}/>{t.generate}<Check size={16}/></button>
          <button className="generate" style={{background:'#292a40',marginTop:9}} onClick={copyPrompt}><Copy size={16}/>{t.copyPrompt}</button>
          {notice&&<div className="generation-error" role="status">{notice}</div>}
          <div className="privacy-note"><Check size={13}/> {t.localNote}</div>
        </div>
        <div className="preview-panel">
          <div className="preview-top"><div><span className="step">02 — DOWNLOADABLE PAGE</span><h2>{t.preview}</h2></div><div className="device-switch"><Smartphone size={16}/></div></div>
          <div className="store-preview">
            <div className="store-nav"><div className="mini-logo">your<span>product.</span></div><div className="mini-menu">{market}</div><Package size={16}/></div>
            <div className="store-hero">
              <div className="store-image">{productImage?<img src={productImage} alt={product||'Product'}/>:<div className="placeholder-art"><Package size={46}/><span>{t.noImage}</span></div>}</div>
              <div className="store-copy"><span className="mini-tag">{market.toUpperCase()}</span><h3>{pageText.headline}</h3><p>{pageText.description}</p>{price&&<div className="price-line"><strong>{price}</strong></div>}{whatsappUrl?<a className="order-button" href={whatsappUrl} target="_blank" rel="noreferrer" style={{textDecoration:'none'}}><MessageCircle size={14}/>{t.whatsapp}</a>:<div className="cod-note">{t.noPhone}</div>}</div>
            </div>
            {adImages.length>0&&<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:7,padding:'0 16px 14px'}}>{adImages.map((src,i)=><img key={i} src={src} alt="Ad" style={{width:'100%',height:110,objectFit:'cover',borderRadius:7}}/>)}</div>}
            <div className="benefit-row">{pageText.benefits.map((b,i)=><div key={i}><Check size={13}/>{b}</div>)}</div>
            <div className="mini-faq"><strong>{t.faq}</strong><span>{t.faqA}<Plus size={13}/></span><span>{t.faqB}<Plus size={13}/></span></div>
          </div>
          <div className="preview-footer"><span><span className="live-dot"></span> {ready?t.generated:t.localNote}</span><button onClick={downloadPage}><ArrowDownToLine size={14}/>{t.download}</button></div>
          <div style={{fontSize:10,color:'#9699ad',marginTop:12,lineHeight:1.6}}>The exported file contains the images inside the HTML. No analytics, pixels, remote fonts, checkout or Lander-hosted order links.</div>
        </div>
      </section>
      <footer className="footer">{t.footer}<span>LANDER © 2026</span></footer>
    </main>
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
