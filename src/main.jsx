import React, { useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUpRight, Sparkles, ImagePlus, LayoutTemplate, ShoppingBag, Globe2, ChevronDown, WandSparkles, Check, Copy, ExternalLink, Smartphone, MousePointer2, Package, Plus, Eye, Languages, Zap, Menu, X, Trash2, MessageCircle, UploadCloud, Palette, Type, Settings2 } from 'lucide-react';
import './styles.css';

const copy = {
  en: {
    nav:'Workspace', projects:'My pages', templates:'Templates', orders:'Orders', settings:'Settings',
    greeting:'Your next best-selling page starts here.', subtitle:'Turn one product photo into a storefront that is ready to sell.',
    newPage:'Create product page', recent:'Recent pages', viewAll:'View all', products:'Products created',
    published:'Published pages', ordersCount:'Orders received', createTitle:'Create a product page',
    createSub:'Upload a product photo. Lander will prepare your sales page content and layout.',
    upload:'Drop your product image here', uploadSub:'PNG, JPG or WEBP · up to 10 MB', browse:'Choose image',
    productName:'Product name', productPlaceholder:'e.g. Everyday smart bottle', language:'Page language',
    market:'Target market', generate:'Generate my page', preview:'Live preview', edit:'Edit content',
    headline:'A better everyday starts with the little things.', description:'Thoughtfully designed for your daily routine. Discover the difference in quality, comfort and simplicity.',
    benefits:'Why customers love it', benefit1:'Designed for everyday use', benefit2:'Quality materials', benefit3:'Simple, thoughtful details',
    order:'Order now', cod:'Cash on delivery available', name:'Full name', phone:'Phone number', address:'Delivery address',
    sample:'Sample product', ready:'Your page preview is ready', readySub:'This is a starter preview. AI generation will be connected in the next integration step.',
    copyLink:'Copy page link', save:'Save draft', faq:'Frequently asked questions', faqA:'How long does delivery take?', faqB:'Can I pay when my order arrives?',
    footer:'Built for sellers everywhere.', noImage:'Add a product photo to see your page preview.'
  },
  fr: {
    nav:'Espace de travail', projects:'Mes pages', templates:'Modèles', orders:'Commandes', settings:'Paramètres',
    greeting:'Votre prochaine page qui vend commence ici.', subtitle:'Transformez une photo de produit en une boutique prête à vendre.',
    newPage:'Créer une page produit', recent:'Pages récentes', viewAll:'Tout voir', products:'Produits créés',
    published:'Pages publiées', ordersCount:'Commandes reçues', createTitle:'Créer une page produit',
    createSub:'Ajoutez une photo. Lander préparera le contenu et la mise en page de votre page de vente.',
    upload:'Déposez votre image ici', uploadSub:'PNG, JPG ou WEBP · 10 Mo maximum', browse:'Choisir une image',
    productName:'Nom du produit', productPlaceholder:'Ex. Bouteille intelligente', language:'Langue de la page',
    market:'Marché cible', generate:'Générer ma page', preview:'Aperçu en direct', edit:'Modifier le contenu',
    headline:'Un quotidien meilleur commence par les petits détails.', description:'Conçu avec soin pour votre quotidien. Découvrez la qualité, le confort et la simplicité.',
    benefits:'Pourquoi les clients l’adorent', benefit1:'Conçu pour tous les jours', benefit2:'Matériaux de qualité', benefit3:'Des détails bien pensés',
    order:'Commander', cod:'Paiement à la livraison disponible', name:'Nom complet', phone:'Téléphone', address:'Adresse de livraison',
    sample:'Produit exemple', ready:'Aperçu de votre page prêt', readySub:'Aperçu de démonstration. La génération IA sera connectée à la prochaine étape.',
    copyLink:'Copier le lien', save:'Enregistrer le brouillon', faq:'Questions fréquentes', faqA:'Quel est le délai de livraison ?', faqB:'Puis-je payer à la réception ?',
    footer:'Conçu pour les vendeurs du monde entier.', noImage:'Ajoutez une photo pour voir l’aperçu.'
  },
  ar: {
    nav:'مساحة العمل', projects:'صفحاتي', templates:'القوالب', orders:'الطلبات', settings:'الإعدادات',
    greeting:'صفحة البيع القادمة تبدأ من هنا.', subtitle:'حوّل صورة واحدة لمنتجك إلى صفحة بيع جاهزة لاستقبال الطلبات.',
    newPage:'إنشاء صفحة منتج', recent:'الصفحات الأخيرة', viewAll:'عرض الكل', products:'المنتجات المنشأة',
    published:'الصفحات المنشورة', ordersCount:'الطلبات المستلمة', createTitle:'أنشئ صفحة منتج',
    createSub:'ارفع صورة المنتج وسنجهز لك محتوى صفحة البيع وتصميمها.',
    upload:'أفلت صورة المنتج هنا', uploadSub:'PNG أو JPG أو WEBP · حتى 10 ميغابايت', browse:'اختر صورة',
    productName:'اسم المنتج', productPlaceholder:'مثال: زجاجة ذكية يومية', language:'لغة الصفحة',
    market:'السوق المستهدف', generate:'أنشئ صفحتي', preview:'معاينة مباشرة', edit:'تعديل المحتوى',
    headline:'اجعل تفاصيل يومك أفضل.', description:'تصميم مدروس يناسب روتينك اليومي. اكتشف الفرق في الجودة والراحة والبساطة.',
    benefits:'لماذا سيحبه العملاء؟', benefit1:'مصمم للاستخدام اليومي', benefit2:'مواد عالية الجودة', benefit3:'تفاصيل بسيطة ومدروسة',
    order:'اطلب الآن', cod:'الدفع عند الاستلام متاح', name:'الاسم الكامل', phone:'رقم الهاتف', address:'عنوان التوصيل',
    sample:'منتج تجريبي', ready:'معاينة صفحتك جاهزة', readySub:'هذه معاينة أولية. سيتم ربط توليد الذكاء الاصطناعي في مرحلة التكامل التالية.',
    copyLink:'نسخ رابط الصفحة', save:'حفظ كمسودة', faq:'الأسئلة الشائعة', faqA:'كم يستغرق التوصيل؟', faqB:'هل يمكن الدفع عند الاستلام؟',
    footer:'صُمم للبائعين في كل مكان.', noImage:'أضف صورة المنتج لمشاهدة المعاينة.'
  }
};

function App(){
  const [lang,setLang]=useState('en');
  const [active,setActive]=useState('workspace');
  const [image,setImage]=useState('');
  const [product,setProduct]=useState('');
  const [market,setMarket]=useState('Morocco');
  const [pageLang,setPageLang]=useState('fr');
  const [generated,setGenerated]=useState(false);
  const [generatedContent,setGeneratedContent]=useState(null);
  const [generating,setGenerating]=useState(false);
  const [generationError,setGenerationError]=useState('');
  const [menuOpen,setMenuOpen]=useState(false);
  const inputRef=useRef(null);
  const t=copy[lang];
  const rtl=lang==='ar';
  const pageCopy=copy[pageLang] || copy.fr;
  const direction=rtl?'rtl':'ltr';
  const onFile=(file)=>{ if(!file)return; if(!file.type.startsWith('image/'))return; if(file.size>5*1024*1024){setGenerationError('Image must be 5 MB or smaller for AI generation.');return;} setGenerationError(''); const reader=new FileReader(); reader.onload=()=>setImage(reader.result); reader.readAsDataURL(file); };
  const title=generatedContent?.title || product.trim() || t.sample;
  const stats=[{label:t.products,value:'12',icon:Package},{label:t.published,value:'8',icon:Globe2},{label:t.ordersCount,value:'36',icon:ShoppingBag}];
  const nav=[{id:'workspace',label:t.nav,icon:LayoutTemplate},{id:'pages',label:t.projects,icon:Globe2},{id:'templates',label:t.templates,icon:Palette},{id:'orders',label:t.orders,icon:ShoppingBag},{id:'settings',label:t.settings,icon:Settings2}];
  const create=async()=>{
    setGenerating(true);setGenerationError('');
    try{
      const response=await fetch('/api/generate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({productName:product,market,language:pageLang,imageData:image})});
      const payload=await response.json();
      if(!response.ok) throw new Error(payload.message || 'Generation failed. Check Gemini configuration.');
      setGeneratedContent(payload.content);setGenerated(true);setActive('workspace');
    }catch(error){setGenerationError(error.message || 'Could not generate content.');}
    finally{setGenerating(false);}
  };
  const copyLink=()=>{navigator.clipboard?.writeText('https://lander.example/p/'+(product.toLowerCase().replace(/[^a-z0-9]+/g,'-')||'my-product'));};
  return <div className="app" dir={direction}>
    <aside className={'sidebar '+(menuOpen?'open':'')}>
      <div className="brand"><div className="brand-mark"><Sparkles size={20}/></div><span>lander<span className="brand-dot">.</span></span><button className="mobile-close" onClick={()=>setMenuOpen(false)}><X size={18}/></button></div>
      <div className="workspace-label">GLOBAL COMMERCE</div>
      <nav>{nav.map(n=><button key={n.id} className={'nav-item '+(active===n.id?'active':'')} onClick={()=>{setActive(n.id);setMenuOpen(false)}}><n.icon size={18}/><span>{n.label}</span>{n.id==='orders'&&<b className="nav-count">4</b>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="plan-card"><div className="plan-icon"><Zap size={16}/></div><strong>Free workspace</strong><span>Start building your store today.</span><button onClick={()=>setActive('settings')}>Explore plans <ArrowUpRight size={14}/></button></div><div className="profile"><div className="avatar">S</div><div><strong>My workspace</strong><small>Free plan</small></div><ChevronDown size={16}/></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMenuOpen(true)}><Menu size={20}/></button><div className="crumb">Workspace <span>/</span> <b>{active==='workspace'?'Overview':nav.find(n=>n.id===active)?.label}</b></div><div className="top-actions"><button className="language" onClick={()=>setLang(lang==='en'?'fr':lang==='fr'?'ar':'en')}><Languages size={16}/>{lang.toUpperCase()}<ChevronDown size={14}/></button><button className="help">?</button><div className="avatar small">S</div></div></header>
      {active==='workspace'?<>
        <section className="welcome"><div><div className="eyebrow"><span className="pulse"></span> YOUR COMMERCE, SIMPLIFIED</div><h1>{t.greeting}</h1><p>{t.subtitle}</p></div><button className="primary" onClick={()=>document.getElementById('creator')?.scrollIntoView({behavior:'smooth'})}><Plus size={18}/>{t.newPage}</button></section>
        <section className="stats">{stats.map((s,i)=><div className="stat-card" key={s.label}><div className="stat-top"><span>{s.label}</span><s.icon size={18}/></div><strong>{s.value}</strong><small><span>↗</span> +{[3,2,8][i]} this week</small></div>)}</section>
        <section className="builder-grid" id="creator">
          <div className="creator-card"><div className="section-heading"><div><span className="step">01 — START WITH A PHOTO</span><h2>{t.createTitle}</h2><p>{t.createSub}</p></div><div className="sparkle-bubble"><WandSparkles size={19}/></div></div>
            <div className={'dropzone '+(image?'has-image':'')} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();onFile(e.dataTransfer.files?.[0])}} onClick={()=>inputRef.current?.click()}>
              <input ref={inputRef} type="file" accept="image/*" hidden onChange={e=>onFile(e.target.files?.[0])}/>
              {image?<><img src={image} alt="Product upload"/><button className="remove-image" onClick={e=>{e.stopPropagation();setImage('')}}><Trash2 size={15}/></button></>:<><div className="upload-icon"><UploadCloud size={24}/></div><strong>{t.upload}</strong><span>{t.uploadSub}</span><button className="browse" type="button">{t.browse}</button></>}
            </div>
            <div className="form-grid"><label>{t.productName}<input value={product} onChange={e=>setProduct(e.target.value)} placeholder={t.productPlaceholder}/></label><label>{t.market}<select value={market} onChange={e=>setMarket(e.target.value)}><option>Morocco</option><option>Saudi Arabia</option><option>United Arab Emirates</option><option>France</option><option>Senegal</option><option>Ivory Coast</option><option>Global</option></select></label><label className="full">{t.language}<select value={pageLang} onChange={e=>setPageLang(e.target.value)}><option value="fr">Français</option><option value="ar">العربية</option><option value="en">English</option></select></label></div>
            <button className="generate" onClick={create} disabled={generating||(!image&&!product.trim())}><Sparkles size={17}/>{generating?'Generating…':t.generate}<ArrowUpRight size={17}/></button>{generationError&&<div className="generation-error" role="alert">{generationError}</div>}<div className="privacy-note"><Check size={13}/> Your product data stays in your workspace.</div>
          </div>
          <div className="preview-panel"><div className="preview-top"><div><span className="step">02 — YOUR STOREFRONT</span><h2>{t.preview}</h2></div><div className="device-switch"><Smartphone size={16}/></div></div>
            <div className="store-preview"><div className="store-nav"><div className="mini-logo">your<span>store.</span></div><div className="mini-menu">Home　 Shop　 Contact</div><ShoppingBag size={16}/></div><div className="store-hero"><div className="store-image">{image?<img src={image} alt={title}/>:<div className="placeholder-art"><Package size={46}/><span>{t.noImage}</span></div>}</div><div className="store-copy"><span className="mini-tag">NEW COLLECTION</span><h3>{generatedContent?.headline || (generated?title:t.headline)}</h3><p>{generatedContent?.description || t.description}</p><div className="price-line"><strong>$29.00</strong><del>$39.00</del><span>-25%</span></div><button className="order-button">{t.order}<ArrowUpRight size={14}/></button><div className="cod-note"><Check size={12}/>{t.cod}</div></div></div><div className="benefit-row">{(generatedContent?.benefits?.length?generatedContent.benefits:[t.benefit1,t.benefit2,t.benefit3]).map((benefit,i)=><div key={i}><Check size={13}/>{benefit}</div>)}</div><div className="mini-faq"><strong>{t.faq}</strong>{(generatedContent?.faq?.length?generatedContent.faq:[{question:t.faqA},{question:t.faqB}]).map((item,i)=><span key={i}>{item.question}<Plus size={13}/></span>)}</div></div>
            <div className="preview-footer"><span><span className="live-dot"></span> {generated?t.ready:t.readySub}</span><button onClick={copyLink}><Copy size={14}/>{t.copyLink}</button></div>
          </div>
        </section>
        <section className="recent"><div className="recent-head"><div><span className="step">KEEP BUILDING</span><h2>{t.recent}</h2></div><button>{t.viewAll}<ArrowUpRight size={15}/></button></div><div className="recent-list"><div className="recent-thumb"><Package size={23}/></div><div className="recent-info"><strong>Minimal everyday bottle</strong><span>Updated 2 hours ago · French</span></div><span className="status draft">Draft</span><button className="more">•••</button></div><div className="recent-list"><div className="recent-thumb purple"><ShoppingBag size={23}/></div><div className="recent-info"><strong>Wireless mini speaker</strong><span>Updated yesterday · English</span></div><span className="status published">Published</span><button className="more">•••</button></div></section>
      </>:<section className="empty-section"><div className="empty-icon"><LayoutTemplate size={28}/></div><h2>{nav.find(n=>n.id===active)?.label}</h2><p>This workspace section is being prepared. Your product-page builder is ready to explore.</p><button className="primary" onClick={()=>setActive('workspace')}>Back to workspace <ArrowUpRight size={16}/></button></section>}
      <footer className="footer">{t.footer}<span>LANDER © 2026</span></footer>
    </main>
  </div>
}
createRoot(document.getElementById('root')).render(<App/>);