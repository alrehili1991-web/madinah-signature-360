import {useEffect,useRef} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {useApp,type Initiative} from '../lib/data'
import {Lattice,Reveal,Pic,reduced} from '../components/ui'
gsap.registerPlugin(ScrollTrigger)
export default function Home(){
  const {c,t,u,list}=useApp();const root=useRef<HTMLDivElement>(null);const s=c.settings
  const by=(id:string)=>list.find(i=>i.id===id)
  const lead=[by('furniture'),by('partnership'),by('landscape'),by('ac-reuse')].filter(Boolean) as Initiative[]
  const features=lead.length?lead:list.slice(0,4)
  const done=list.filter(i=>i.status&&/تم التنفيذ|تم التطبيق|منف|تمت المعالجة/.test(i.status.ar)).length
  const ws=(c.workshops??[]).filter(w=>w.visible&&w.gallery.length)
  const visit=c.visits.find(v=>v.id==='ceo')??c.visits.find(v=>v.id!=='award')
  const more=[
    {to:'#/workshops',title:u('ورش العمل والاجتماعات','Workshops and meetings'),text:u('الدورات واللقاءات الموثّقة','Documented courses and meetings'),img:ws.find(w=>w.id==='gate-course')?.gallery[0]??ws[0]?.gallery[0]},
    {to:'#/achievements',title:u('التكريم والزيارات','Recognition and visits'),text:u('زيارات القيادات والجولات الميدانية','Leadership and field visits'),img:visit?.gallery[1]??visit?.gallery[0]},
    {to:'#/dashboard',title:u('المؤشرات','Impact figures'),text:u('الأرقام الموثّقة بمصادرها','Documented figures with sources'),img:by('bins')?.cover},
    {to:'#/journey',title:u('رحلة الإنجاز','The journey'),text:u('المحطات حسب التاريخ','Milestones by date'),img:by('subsidence')?.cover}]
  useEffect(()=>{
    if(reduced())return
    const ctx=gsap.context(()=>{
      gsap.to('.hero-img',{yPercent:18,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}})
      gsap.to('.hero-copy',{yPercent:-12,opacity:.15,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}})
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
        <p className="rise display text-2xl text-gold md:text-3xl" style={{animationDelay:'.35s'}}>{t(s.subtitle)}</p>
        <h1 dir="ltr" className="rise my-2 text-[clamp(2.6rem,10vw,8.5rem)] leading-[.98] font-bold tracking-tight ltr:text-left rtl:text-right" style={{animationDelay:'.5s'}}>MADINAH<br/>SIGNATURE <span className="text-transparent [-webkit-text-stroke:1.5px_#e3c77f]">360</span></h1>
        <p className="rise max-w-xl text-lg md:text-2xl" style={{animationDelay:'.7s'}}>{t(s.tagline)}</p>
        <dl className="key-figures rise mt-6 grid max-w-md grid-cols-3 gap-2" style={{animationDelay:'.8s'}}>{([[list.length,u('مبادرة','Initiatives'),'#/initiatives'],[done,u('منجزة ومطبقة','Delivered'),'#/dashboard'],[c.axes.length,u('محاور','Focus areas'),'#/initiatives']] as [number,string,string][]).map(([n,label,to])=><a key={label} href={to} className="flex flex-col-reverse rounded-md border border-white/20 bg-night/50 p-3 text-center backdrop-blur"><dt className="text-xs md:text-sm">{label}</dt><dd className="display m-0 text-3xl text-gold md:text-4xl">{n}</dd></a>)}</dl>
        <div className="rise mt-7 flex flex-wrap gap-3" style={{animationDelay:'.85s'}}><a className="btn" href="#/initiatives">{u('استكشف المبادرات','Explore initiatives')}</a><a className="btn-ghost !min-h-[46px]" href="#/present">{u('ابدأ العرض التنفيذي','Start presentation')} ▷</a></div>
      </div></div>
      <span className="absolute bottom-3 end-4 text-xs text-white/60">{u(s.hero.alt,s.hero.altEn??'')} · Vebra, CC BY 3.0</span>
    </section>

    <section className="bg-night py-14 text-white md:py-20"><div className="wrap"><Reveal><p className="kicker !text-gold">{u('المدينة المنورة','Madinah')}</p><h2 className="display mt-2 text-3xl md:text-5xl">{u('من هنا يبدأ الأثر','Where the impact begins')}</h2></Reveal>
      <figure className="mx-0 mt-8"><picture><source media="(max-width:700px)" srcSet="./brand/team-small.webp"/><img src="./brand/team.webp" alt={u('فريق العمل أمام مبنى تطوير بالمدينة المنورة','The team in front of the Tatweer building in Madinah')} width="2000" height="1144" loading="lazy" className="h-auto w-full rounded-sm"/></picture><figcaption className="mt-2 text-sm text-gold">{u('فريق العمل — المدينة المنورة','Our team — Madinah')}</figcaption></figure></div></section>

    <section className="wrap py-20 md:py-28">
      <div className="grid items-center gap-8 lg:grid-cols-2">
        <Reveal><p className="kicker">{u('نبذة','About')}</p><h2 className="display mt-2 text-3xl md:text-5xl">{u('المبادرات','Initiatives')}</h2>
          <p className="mt-5 text-lg leading-loose md:text-xl">{u(`${list.length} مبادرة ميدانية في مدارس منطقة المدينة المنورة، من تأهيل الأثاث المدرسي وإعادة استخدام المكيفات إلى دورة البواب المدرسي والنظافة المستدامة وتحسين المظهر الخارجي. لكل مبادرة قصتها وصورها.`,`${list.length} field initiatives in schools across the Madinah region, from furniture restoration and AC reuse to gatekeeper training, sustainable cleaning and grounds care. Each one has its own story and photos.`)}</p></Reveal>
        <div className="grid grid-cols-2 gap-2">{features.map(i=><a key={i.id} href={'#/i/'+i.id} aria-label={t(i.title)} className="block overflow-hidden rounded-sm bg-night"><Pic img={i.cover} className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-105" sizes="(max-width:1024px) 50vw, 25vw"/></a>)}</div></div>
      <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">{c.axes.map(a=><li key={a.id}><a href={'#/initiatives?a='+a.id} className="axis-box group flex h-full flex-col rounded-md border border-ink/15 border-t-4 border-t-gold bg-white p-4 md:p-6"><h3 className="display text-base md:text-xl">{u(a.ar,a.en)}</h3><p className="mt-2 text-sm opacity-75">{list.filter(x=>x.axis===a.id).length} {u('مبادرات','initiatives')}</p><span className="mt-auto pt-4 font-bold text-teal-deep">{u('المزيد ←','More →')}</span></a></li>)}</ul>
    </section>

    {c.visits.filter(v=>v.id==='award').map(v=><section key={v.id} className="bg-night py-20 text-white md:py-28"><figure className="wrap m-0 max-w-4xl text-center"><h2 className="display text-3xl text-gold md:text-5xl">{u('التكريم','Recognition')}</h2><Pic img={v.gallery[0]} full className="mt-6 h-auto w-full"/></figure></section>)}

    <section className="wrap py-20"><ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">{more.map(m=><li key={m.to}><a href={m.to} className="more-box group flex h-full flex-col overflow-hidden rounded-md border border-ink/15 bg-white">
      {m.img&&<span className="block overflow-hidden"><Pic img={m.img} className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105" sizes="(max-width:1024px) 50vw, 25vw"/></span>}
      <span className="flex flex-1 flex-col p-4"><b className="display text-base md:text-xl">{m.title}</b><span className="mt-1 text-sm opacity-75">{m.text}</span><span className="mt-auto pt-4 font-bold text-teal-deep">{u('المزيد ←','More →')}</span></span></a></li>)}</ul></section>

    <section className="relative flex min-h-[70svh] items-center overflow-hidden text-white"><div className="absolute inset-0 overflow-hidden"><img src={'./'+s.closing.src} alt={u(s.closing.alt,s.closing.altEn??'')} loading="lazy" width={s.closing.w} height={s.closing.h} className="par h-[115%] w-full object-cover"/></div><div className="absolute inset-0 bg-night/65"/>
      <div className="wrap relative text-center"><p className="display text-3xl md:text-5xl">{u('الاستثمار في جودة البيئة التعليمية استثمار في مستقبل الأجيال.','Investing in learning environments is investing in future generations.')}</p><a href="#/journey" className="btn mt-8">{u('رحلة الإنجاز','The journey')}</a></div></section>
  </div>
}
