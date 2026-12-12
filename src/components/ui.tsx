import {useEffect,useRef,useState,type ReactNode} from 'react'
import {createPortal} from 'react-dom'
import {useApp,type Img,type Pair} from '../lib/data'
export const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function Lattice({className=''}:{className?:string}){
  return <svg aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}>
    <defs><pattern id="rw" width="64" height="64" patternUnits="userSpaceOnUse">
      <path d="M32 2 41 23 62 32 41 41 32 62 23 41 2 32 23 23Z M0 0 23 23 M64 0 41 23 M0 64 23 41 M64 64 41 41" fill="none" stroke="#e3c77f" strokeWidth="1"/>
      <rect x="23" y="23" width="18" height="18" fill="none" stroke="#e3c77f"/></pattern></defs>
    <rect width="100%" height="100%" fill="url(#rw)"/></svg>
}
export function Reveal({children,className='',delay=0}:{children:ReactNode;className?:string;delay?:number}){
  const ref=useRef<HTMLDivElement>(null),[on,setOn]=useState(reduced())
  useEffect(()=>{const el=ref.current!;const o=new IntersectionObserver(([e])=>{if(e.isIntersecting){setOn(true);o.disconnect()}},{rootMargin:'0px 0px -8% 0px'});o.observe(el);return()=>o.disconnect()},[])
  return <div ref={ref} className={`reveal ${on?'in':''} ${className}`} style={{transitionDelay:delay+'ms'}}>{children}</div>
}
export function Pic({img,className='',eager,full,sizes='100vw'}:{img:Img;className?:string;eager?:boolean;full?:boolean;sizes?:string}){
  const {alt}=useApp();const [bad,setBad]=useState(false)
  if(bad)return <div className={`grid place-items-center bg-teal-deep/20 p-4 text-sm ${className}`} style={{aspectRatio:`${img.w}/${img.h}`}}>{alt(img)}</div>
  return <img src={'./'+(full?img.src:img.thumb)} srcSet={full?undefined:`./${img.thumb} ${Math.round(img.w*Math.min(1,760/Math.max(img.w,img.h)))}w, ./${img.src} ${img.w}w`} sizes={full?undefined:sizes}
    width={img.w} height={img.h} alt={alt(img)} loading={eager?'eager':'lazy'} decoding="async" className={className} onError={()=>setBad(true)}/>
}
export const Tag=({img}:{img:Img})=>{const {u}=useApp();const k=img.kind
  return k==='illustrative'?<span className="tag">{u('صورة توضيحية — ليست ميدانية','Illustrative — not a field photo')}</span>:k==='product'?<span className="tag">{u('صورة المنتج','Product image')}</span>:k==='poster'?<span className="tag">{u('تعميم توعوي','Awareness poster')}</span>:null}

export function Lightbox({images,index,onClose,onIndex}:{images:Img[];index:number;onClose:()=>void;onIndex:(n:number)=>void}){
  const {u,alt,lang}=useApp();const img=images[index];const [zoom,setZoom]=useState(false);const tx=useRef(0);const btn=useRef<HTMLButtonElement>(null)
  const go=(d:number)=>{setZoom(false);onIndex((index+d+images.length)%images.length)}
  useEffect(()=>{const prev=document.activeElement as HTMLElement|null;btn.current?.focus();document.body.style.overflow='hidden';return()=>{document.body.style.overflow='';prev?.focus()}},[])
  useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose();if(e.key==='ArrowLeft')go(lang==='ar'?1:-1);if(e.key==='ArrowRight')go(lang==='ar'?-1:1)};window.addEventListener('keydown',k);return()=>window.removeEventListener('keydown',k)})
  return createPortal(<div role="dialog" aria-modal="true" aria-label={alt(img)} className="fixed inset-0 z-[2000] flex flex-col bg-black/97 text-white"
    onTouchStart={e=>tx.current=e.touches[0].clientX} onTouchEnd={e=>{const d=e.changedTouches[0].clientX-tx.current;if(!zoom&&Math.abs(d)>50)go(d>0?1:-1)}}>
    <div className="flex items-center gap-3 p-3 text-sm"><button ref={btn} className="btn-ghost" onClick={onClose}>{u('إغلاق','Close')} ×</button>
      <span className="ms-auto">{index+1} / {images.length}</span><button className="btn-ghost" onClick={()=>setZoom(!zoom)}>{zoom?u('ملاءمة','Fit'):u('تكبير','Zoom')}</button>
      <a className="btn-ghost" href={'./'+img.src} download>{u('تنزيل','Download')}</a></div>
    <div className={`relative min-h-0 flex-1 ${zoom?'overflow-auto':'grid place-items-center overflow-hidden'}`}>
      <img key={img.src} src={'./'+img.src} alt={alt(img)} onClick={()=>setZoom(!zoom)} className={zoom?'max-w-none cursor-zoom-out':'max-h-full max-w-full cursor-zoom-in object-contain page-in'} style={zoom?{width:Math.max(img.w,window.innerWidth*1.8)}:undefined}/></div>
    <div className="flex items-center justify-between gap-3 p-3"><button className="btn-ghost" onClick={()=>go(-1)}>{u('السابق','Previous')}</button><p className="text-center text-sm">{alt(img)} <Tag img={img}/></p><button className="btn-ghost" onClick={()=>go(1)}>{u('التالي','Next')}</button></div>
  </div>,document.body)
}
/* justified masonry keeping every photo uncropped */
export function Gallery({images}:{images:Img[]}){
  const [at,setAt]=useState<number|null>(null)
  return <><div className="flex flex-wrap gap-2 md:gap-3">{images.map((m,i)=>{const r=m.w/m.h;return <button key={m.id??m.src} onClick={()=>setAt(i)} className="group relative overflow-hidden rounded-sm" style={{flexGrow:r,flexBasis:`calc(${r} * var(--row))`,maxWidth:`calc(${r} * var(--row) * 1.7)`}}>
    <Reveal><Pic img={m} sizes="(max-width:700px) 90vw, 40vw" className="block h-auto w-full transition-transform duration-700 group-hover:scale-[1.03]"/></Reveal><span className="absolute bottom-1 start-1"><Tag img={m}/></span></button>})}</div>
    {at!==null&&<Lightbox images={images} index={at} onClose={()=>setAt(null)} onIndex={setAt}/>}</>
}
export function BeforeAfter({pair,auto}:{pair:Pair;auto?:boolean}){
  const {u}=useApp();const [v,setV]=useState(50)
  useEffect(()=>{if(!auto||reduced())return;let f=0,t0=performance.now();const run=(t:number)=>{setV(50+42*Math.sin((t-t0)/1100));f=requestAnimationFrame(run)};f=requestAnimationFrame(run);return()=>cancelAnimationFrame(f)},[auto])
  const {before:b,after:a}=pair;const ratio=a.w/a.h
  return <figure className="m-0"><div dir="ltr" className="ba relative mx-auto select-none overflow-hidden rounded-sm bg-black" style={{aspectRatio:ratio,maxWidth:`min(100%, calc(72vh * ${ratio}))`}}>
    <img src={'./'+a.src} alt={a.alt} loading="lazy" className="absolute inset-0 h-full w-full object-contain"/>
    <img src={'./'+b.src} alt={b.alt} loading="lazy" className="absolute inset-0 h-full w-full bg-black object-contain" style={{clipPath:`inset(0 0 0 ${v}%)`}}/>
    <span className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_10px_#000]" style={{left:v+'%'}}><i className="absolute top-1/2 left-1/2 grid h-11 w-11 -translate-1/2 place-items-center rounded-full bg-white not-italic text-night">⇆</i></span>
    <b className="chip right-2">{u('قبل','Before')}</b><b className="chip left-2">{u('بعد','After')}</b>
    <input type="range" min="0" max="100" value={v} onChange={e=>setV(+e.target.value)} aria-label={u('حرّك للمقارنة: ','Compare: ')+u(pair.title,pair.titleEn)} className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"/></div>
    <figcaption className="mt-3 text-center font-bold">{u(pair.title,pair.titleEn)}{pair.note&&<span className="block text-xs font-normal opacity-75">{pair.note}</span>}</figcaption></figure>
}
export function Counter({to,prefix=''}:{to:number;prefix?:string}){
  const ref=useRef<HTMLSpanElement>(null),[n,setN]=useState(to)
  useEffect(()=>{if(reduced()){setN(to);return}const el=ref.current!;let f=0;const o=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;o.disconnect();const t0=performance.now();const run=(t:number)=>{const p=Math.min(1,(t-t0)/900);setN(Math.round(to*(1-(1-p)**3)));if(p<1)f=requestAnimationFrame(run)};f=requestAnimationFrame(run)});o.observe(el);return()=>{o.disconnect();cancelAnimationFrame(f)}},[to])
  return <span ref={ref} dir="ltr">{prefix}{n.toLocaleString('en-US')}</span>
}
export function PageHead({kicker,title,children}:{kicker:string;title:string;children?:ReactNode}){
  return <section className="relative overflow-hidden bg-night pt-32 pb-12 text-white md:pt-40 md:pb-16"><Lattice className="opacity-[.09] [mask-image:linear-gradient(to_left,black,transparent)]"/>
    <div className="wrap relative"><p className="kicker">{kicker}</p><h1 className="display rise mt-2 text-4xl md:text-6xl">{title}</h1>{children&&<div className="mt-4 max-w-2xl text-white/75">{children}</div>}</div></section>
}

export function ReportLinks({id}:{id:string}){
  const href=`./reports/${id}.pdf`
  return <p className="report-links mt-5 flex flex-wrap gap-3"><a className="btn" href={href} target="_blank" rel="noopener">عرض وطباعة التقرير</a><a className="pill inline-flex items-center" href={href} download>تحميل PDF</a></p>
}
