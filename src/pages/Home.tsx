import {useEffect,useRef,useState} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {useApp,type Initiative} from '../lib/data'
import {Lattice,Reveal,Pic,BeforeAfter,Counter,reduced} from '../components/ui'
gsap.registerPlugin(ScrollTrigger)
export default function Home(){
  const {c,t,u,list,axis}=useApp();const root=useRef<HTMLDivElement>(null);const s=c.settings
  const by=(id:string)=>list.find(i=>i.id===id)
  const lead=[by('furniture'),by('partnership'),by('landscape'),by('ac-reuse')].filter(Boolean) as Initiative[]
  const features=lead.length?lead:list.slice(0,4)
  const pair=list.find(i=>i.id==='furniture')?.pairs[0]??list.flatMap(i=>i.pairs)[0]
  const stats=c.metrics.filter(m=>m.visible&&['buildings','gatekeepers','acInstalled','injuries'].includes(m.id))
  useEffect(()=>{
    if(reduced())return
    const ctx=gsap.context(()=>{
      gsap.to('.hero-img',{yPercent:18,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}})
      gsap.to('.hero-copy',{yPercent:-12,opacity:.15,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}})
      gsap.fromTo('.word',{opacity:.7},{opacity:1,stagger:.12,ease:'none',scrollTrigger:{trigger:'.manifesto',start:'top 80%',end:'bottom 55%',scrub:true}})
      gsap.utils.toArray<HTMLElement>('.par').forEach(el=>gsap.fromTo(el,{yPercent:-6},{yPercent:6,ease:'none',scrollTrigger:{trigger:el.parentElement,scrub:true}}))
    },root)
    return()=>ctx.revert()
  },[list.length])
  const hero=useRef<HTMLElement>(null)
  const move=(e:React.PointerEvent)=>{if(reduced()||e.pointerType!=='mouse')return;const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;hero.current!.style.setProperty('--x',x.toFixed(3));hero.current!.style.setProperty('--y',y.toFixed(3))}
  return <div ref={root}>
    <section ref={hero} onPointerMove={move} className="hero relative flex h-[100svh] min-h-[560px] items-end overflow-hidden bg-night text-white [perspective:900px]">
      <div className="md:unveil absolute inset-0"><div className="hero-img absolute inset-0"><div className="absolute -inset-3 transition-transform duration-700 [transform:translate(calc(var(--x,0)*-18px),calc(var(--y,0)*-12px))]">
        <picture><source media="(max-width:700px)" srcSet={'./'+s.hero.thumb}/><img src={'./'+s.hero.src} alt={u(s.hero.alt,s.hero.altEn??s.hero.alt)} width={s.hero.w} height={s.hero.h} {...{fetchpriority:'high'}} className="drift h-full w-full object-cover"/></picture></div></div>
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/45 to-night/20"/></div>
      <Lattice className="opacity-[.14] [mask-image:radial-gradient(70%_60%_at_100%_0,black,transparent)]"/>
      <div className="hero-copy wrap relative w-full pb-20 md:pb-24"><div className="transition-transform duration-500 [transform:rotateY(calc(var(--x,0)*4deg))_rotateX(calc(var(--y,0)*-3deg))]">
        <img src="./brand/logo-full.webp" alt={u('تطوير التعليم القابضة','Tatweer Education Holding')} width="1290" height="819" className="rise mb-5 h-auto w-48 md:w-64" style={{animationDelay:'.2s'}}/>
        <p className="rise display text-2xl text-gold md:text-3xl" style={{animationDelay:'.35s'}}>{t(s.subtitle)}</p>
        <h1 dir="ltr" className="rise my-2 text-[clamp(2.6rem,10vw,8.5rem)] leading-[.98] font-bold tracking-tight ltr:text-left rtl:text-right" style={{animationDelay:'.5s'}}>MADINAH<br/>SIGNATURE <span className="text-transparent [-webkit-text-stroke:1.5px_#e3c77f]">360</span></h1>
        <p className="rise max-w-xl text-lg md:text-2xl" style={{animationDelay:'.7s'}}>{t(s.tagline)}</p>
        <div className="rise mt-7 flex flex-wrap gap-3" style={{animationDelay:'.85s'}}><a className="btn" href="#/initiatives">{u('استكشف المبادرات','Explore initiatives')}</a><a className="btn-ghost !min-h-[46px]" href="#/present">{u('ابدأ العرض التنفيذي','Start presentation')} ▷</a></div>
      </div></div>
      <span className="absolute bottom-3 end-4 text-xs text-white/60">{u(s.hero.alt,s.hero.altEn??'')} · Vebra, CC BY 3.0</span>
    </section>

    <section className="relative overflow-hidden bg-night text-white"><div className="grid items-center lg:grid-cols-[1.5fr_1fr]">
      <div className="hq overflow-hidden"><img src="./brand/hq.webp" alt={u('مبنى تطوير بالمدينة المنورة','Tatweer building in Madinah')} width="864" height="615" loading="lazy" className="par h-auto w-full scale-110"/></div>
      <Reveal className="p-8 md:p-14"><p className="kicker !text-gold">{u('من هنا ننطلق','Where it starts')}</p><h2 className="display mt-2 text-3xl md:text-5xl">{u('مبنانا في المدينة المنورة','Our building in Madinah')}</h2><img src="./brand/logo-full.webp" alt="" width="1290" height="819" loading="lazy" className="mt-8 h-auto w-full max-w-sm"/></Reveal></div></section>

    <section className="manifesto wrap py-20 md:py-32"><p className="display text-2xl md:text-5xl md:leading-[1.6]">{u('من تأهيل الأثاث المدرسي إلى سلامة المرافق ونظافتها ومحيطها، مبادرات ميدانية موثّقة بالصور من مدارس منطقة المدينة المنورة.','From restoring school furniture to safety, cleaning and grounds care: field initiatives documented in photos from schools across the Madinah region.').split(' ').map((w,i)=><span key={i} className="word">{w} </span>)}</p>
      <ol className="mt-14 grid border-t border-ink/20 md:grid-cols-4">{c.axes.map((a,i)=><li key={a.id} className="border-b border-ink/20 md:border-b-0 md:border-s md:first:border-s-0"><a href="#/initiatives" className="group block h-full py-6 md:px-6"><span className="display text-4xl text-teal-deep">{u('٠','0')}{u('١٢٣٤'[i],String(i+1))}</span><h2 className="mt-3 text-lg font-bold group-hover:text-teal-deep">{u(a.ar,a.en)}</h2><p className="text-sm opacity-75">{list.filter(x=>x.axis===a.id).length} {u('مبادرات','initiatives')}</p></a></li>)}</ol></section>

    {features.map((i,n)=><Feature key={i.id} i={i} n={n} label={axis(i.axis)}/>)}
    <IndexList/>

    <section className="bg-night py-20 text-white md:py-28"><div className="wrap"><p className="kicker">{u('العام الدراسي 1447هـ','Academic year 1447H')}</p><h2 className="display text-3xl md:text-5xl">{u('الإنجازات','Achievements')}</h2>
      <div className="mt-8 grid grid-cols-2 gap-2 md:grid-cols-5">{c.works.map(w=>{const g=w.gallery[0]??w.pairs[0]?.after;return g?<a key={w.id} href={'#/achievements?w='+w.id} className="group relative block aspect-[3/4] overflow-hidden"><img src={'./'+g.thumb} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"/><span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night to-transparent p-3 pt-10 font-bold">{t(w.title)}</span></a>:null})}</div>
      {c.visits.filter(v=>v.id==='award').map(v=><figure key={v.id} className="mx-0 mt-10 max-w-4xl"><Pic img={v.gallery[0]} full className="h-auto w-full"/><figcaption className="display mt-2 text-xl text-gold">{t(v.title)}</figcaption></figure>)}
      <a className="btn mt-8" href="#/achievements">{u('كل الإنجازات والزيارات','All achievements and visits')}</a></div></section>

    <section className="wrap py-20 md:py-28"><p className="kicker">{u('تأهيل ومعرفة','Capability building')}</p><h2 className="display text-3xl md:text-5xl">{u('ورش العمل والاجتماعات','Workshops and meetings')}</h2>
      <div className="mt-8 grid gap-x-6 gap-y-10 md:grid-cols-2">{(c.workshops??[]).filter(w=>w.visible&&w.gallery.length).slice(0,4).map(w=><a key={w.id} href="#/workshops" className="group block"><div className="overflow-hidden"><Pic img={w.gallery[0]} className="h-64 w-full object-cover object-center transition-transform duration-700 group-hover:scale-105 md:h-80" sizes="(max-width:700px) 100vw, 50vw"/></div><h3 className="display mt-3 text-xl">{t(w.title)}</h3><p className="text-sm opacity-75">{t(w.summary)}</p></a>)}</div>
      <a className="btn mt-8" href="#/workshops">{u('جميع ورش العمل','All workshops')}</a></section>

    {pair&&<section className="bg-night py-20 text-white md:py-28"><div className="wrap"><p className="kicker">{u('قبل وبعد','Before & after')}</p><h2 className="display mb-8 text-3xl md:text-5xl">{u('حرّك الفاصل وشاهد الفرق','Drag to see the difference')}</h2><Reveal><BeforeAfter pair={pair}/></Reveal><p className="mt-6 text-center"><a className="btn" href="#/achievements">{u('كل المقارنات والإنجازات','All comparisons')}</a></p></div></section>}

    <section className="wrap py-20 md:py-28"><p className="kicker">{u('أرقام موثّقة','Documented figures')}</p><div className="mt-6 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{stats.map(m=><Reveal key={m.id}><p className="display text-6xl text-teal-deep md:text-7xl"><Counter to={m.value}/></p><p className="border-t border-gold pt-2 font-bold">{t(m.label)}</p><p className="text-xs opacity-75">{m.source}</p></Reveal>)}</div><a href="#/dashboard" className="btn mt-10">{u('لوحة المؤشرات','Impact dashboard')}</a></section>

    <section className="relative flex min-h-[70svh] items-center overflow-hidden text-white"><div className="absolute inset-0 overflow-hidden"><img src={'./'+s.closing.src} alt={u(s.closing.alt,s.closing.altEn??'')} loading="lazy" width={s.closing.w} height={s.closing.h} className="par h-[115%] w-full object-cover"/></div><div className="absolute inset-0 bg-night/65"/>
      <div className="wrap relative text-center"><p className="display text-3xl md:text-5xl">{u('الاستثمار في جودة البيئة التعليمية استثمار في مستقبل الأجيال.','Investing in learning environments is investing in future generations.')}</p><a href="#/journey" className="btn mt-8">{u('رحلة الإنجاز','The journey')}</a></div></section>
  </div>
}
function Feature({i,n,label}:{i:Initiative;n:number;label:string}){
  const {t,u,alt}=useApp();const v=n%4
  const cta=<a className="btn mt-6" href={'#/i/'+i.id}>{u('قصة المبادرة','Read the story')}</a>
  const text=<><p className="kicker">{label}</p><h2 className="display mt-2 text-3xl md:text-5xl">{t(i.title)}</h2><p className="mt-4 max-w-lg md:text-lg">{t(i.summary)}</p></>
  const extras=i.gallery.filter(g=>g.kind!=='illustrative').slice(0,3)
  if(v===0)return <section className="relative bg-night text-white"><div className="grid lg:grid-cols-[1.5fr_1fr]"><Reveal><Pic img={i.cover} full className="h-auto w-full"/></Reveal><div className="flex flex-col justify-center p-8 md:p-14">{text}<div>{cta}</div></div></div></section>
  if(v===1)return <section className="wrap grid items-start gap-8 py-20 md:grid-cols-12 md:py-28"><div className="md:col-span-5">{text}{i.highlight&&<p className="mt-8 flex items-baseline gap-3"><span className="display text-7xl text-teal"><Counter to={i.highlight.value} prefix={i.highlight.prefix}/></span>{t(i.highlight.label)}</p>}{cta}</div>
    <Reveal className="md:col-span-7"><Pic img={i.cover} full className="h-auto w-full"/><div className="mt-3 flex items-start gap-3">{extras.slice(0,3).map(g=><div key={g.src} style={{flex:g.w/g.h}}><Pic img={g} className="h-auto w-full" sizes="20vw"/></div>)}</div></Reveal></section>
  if(v===2)return <section className="overflow-hidden bg-teal-deep py-20 text-white"><div className="wrap">{text}</div><div className="mt-10 flex snap-x gap-4 overflow-x-auto px-[5vw] pb-4" tabIndex={0} aria-label={t(i.title)}>{[i.cover,...i.gallery].map(g=><figure key={g.src} className="m-0 shrink-0 snap-center"><Pic img={g} className="h-[46vh] w-auto max-w-none rounded-sm" sizes="60vw"/><figcaption className="mt-1 max-w-64 text-xs text-white/70">{alt(g)}</figcaption></figure>)}</div><div className="wrap">{cta}</div></section>
  return <section className="wrap grid items-center gap-10 py-20 md:grid-cols-2"><Reveal className="order-2 md:order-1"><Pic img={i.cover} full className="h-auto w-full [clip-path:polygon(0_0,100%_0,100%_88%,88%_100%,0_100%)]"/></Reveal><div className="order-1 md:order-2">{text}{i.highlight&&<p className="display mt-6 text-6xl text-teal"><Counter to={i.highlight.value} prefix={i.highlight.prefix}/> <span className="text-xl">{t(i.highlight.label)}</span></p>}{cta}</div></section>
}
export function IndexList(){
  const {t,u,list,axis}=useApp();const [h,setH]=useState(0)
  const cur=list[h]??list[0]
  return <section className="wrap py-20"><h2 className="display text-3xl md:text-5xl">{u('جميع المبادرات','All initiatives')}</h2>
    <div className="mt-8 grid gap-10 lg:grid-cols-[1.4fr_1fr]"><ul className="border-t border-ink/20">{list.map((i,n)=><li key={i.id} className="border-b border-ink/20"><a href={'#/i/'+i.id} onPointerEnter={()=>setH(n)} onFocus={()=>setH(n)} className="group flex items-center gap-4 py-4 transition-[padding] duration-500 hover:ps-3">
      <span className="w-20 shrink-0 lg:hidden"><Pic img={i.cover} className="h-16 w-20 rounded-sm object-contain" sizes="80px"/></span><span className="min-w-0 flex-1"><b className="block text-lg md:text-2xl group-hover:text-teal-deep">{t(i.title)}</b><span className="text-sm opacity-75">{axis(i.axis)}{i.place?' · '+t(i.place):''}</span></span><span aria-hidden className="text-2xl text-teal rtl:rotate-180">→</span></a></li>)}</ul>
      {cur&&<div className="sticky top-24 hidden h-fit lg:block" aria-hidden><Pic key={cur.id} img={cur.cover} className="page-in max-h-[70vh] w-full object-contain" sizes="40vw"/><p className="mt-3">{t(cur.summary)}</p></div>}</div></section>
}
