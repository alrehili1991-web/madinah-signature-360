import {useEffect,useRef} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {useApp,type Initiative,type Img} from '../lib/data'
import {Lattice,Reveal,Pic,reduced} from '../components/ui'
gsap.registerPlugin(ScrollTrigger)
export default function Home(){
  const {c,t,u,list}=useApp();const root=useRef<HTMLDivElement>(null);const s=c.settings
  const by=(id:string)=>list.find(i=>i.id===id)
  const lead=[by('furniture'),by('partnership'),by('landscape'),by('ac-reuse')].filter(Boolean) as Initiative[]
  const features=lead.length?lead:list.slice(0,4)
  const done=list.filter(i=>i.status&&/تم التنفيذ|تم التطبيق|منف|تمت المعالجة/.test(i.status.ar)).length
  const ws=(c.workshops??[]).filter(w=>w.visible&&w.gallery.length)
  const allWs=(c.workshops??[]).filter(w=>w.visible).length
  const picks=['gate-course','school-safety','partners','cleaning-training'].flatMap(id=>ws.filter(w=>w.id===id))
  const stats=c.metrics.filter(m=>m.visible&&['buildings','gatekeepers','acInstalled','injuries'].includes(m.id))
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
        <dl className="key-figures rise mt-6 grid max-w-xl grid-cols-4 gap-2" style={{animationDelay:'.8s'}}>{([[list.length,u('مبادرة','Initiatives'),'#/initiatives'],[done,u('منجزة ومطبقة','Delivered'),'#/dashboard'],[allWs,u('ورش واجتماعات','Workshops'),'#/workshops'],[c.visits.length,u('تكريم وزيارات','Visits'),'#/achievements']] as [number,string,string][]).map(([n,label,to])=><a key={label} href={to} className="flex flex-col-reverse justify-end rounded-md border border-white/20 bg-night/50 p-2 text-center backdrop-blur"><dt className="text-[11px] leading-tight md:text-sm">{label}</dt><dd className="display m-0 text-3xl text-gold md:text-4xl">{n}</dd></a>)}</dl>
        <div className="rise mt-7 flex flex-wrap gap-3" style={{animationDelay:'.85s'}}><a className="btn" href="#/initiatives">{u('استكشف المبادرات','Explore initiatives')}</a><a className="btn-ghost !min-h-[46px]" href="#/present">{u('ابدأ العرض التنفيذي','Start presentation')} ▷</a></div>
      </div></div>
      <span className="absolute bottom-3 end-4 text-xs text-white/60">{u(s.hero.alt,s.hero.altEn??'')} · Vebra, CC BY 3.0</span>
    </section>

    <section className="bg-night py-14 text-white md:py-20"><div className="wrap"><Reveal><p className="kicker !text-gold">{u('المدينة المنورة','Madinah')}</p><h2 className="display mt-2 text-3xl md:text-5xl">{u('من هنا يبدأ الأثر','Where the impact begins')}</h2></Reveal>
    </div>
      <figure className="team-photo mx-0 mb-0 mt-8 w-full"><div className="team-stage relative flex justify-center overflow-hidden bg-black md:py-[5svh]">
        <img src="./brand/team-small.webp" alt="" aria-hidden loading="lazy" className="absolute inset-0 hidden h-full w-full scale-110 object-cover opacity-40 blur-2xl md:block"/>
        <picture className="relative block w-full md:w-auto md:shadow-[0_30px_90px_rgba(0,0,0,.7)]"><source media="(max-width:700px)" srcSet="./brand/team-small.webp"/><img src="./brand/team.webp" alt={u('فريق العمل أمام مبنى تطوير بالمدينة المنورة','The team in front of the Tatweer building in Madinah')} width="2000" height="1144" loading="lazy" className="block h-auto w-full md:max-h-[76svh] md:w-auto md:max-w-[92vw] md:rounded-sm"/></picture></div><figcaption className="wrap mt-3 text-sm text-gold">{u('فريق العمل — المدينة المنورة','Our team — Madinah')}</figcaption></figure></section>

    <section className="wrap py-20 md:py-28">
      <div className="grid items-center gap-8 lg:grid-cols-2">
        <Reveal><p className="kicker">{u('نبذة','About')}</p><h2 className="display mt-2 text-3xl md:text-5xl">{u('المبادرات','Initiatives')}</h2>
          <p className="mt-5 text-lg leading-loose md:text-xl">{u(`${list.length} مبادرة ميدانية في مدارس منطقة المدينة المنورة، من تأهيل الأثاث المدرسي وإعادة استخدام المكيفات إلى دورة البواب المدرسي والنظافة المستدامة وتحسين المظهر الخارجي. لكل مبادرة قصتها وصورها.`,`${list.length} field initiatives in schools across the Madinah region, from furniture restoration and AC reuse to gatekeeper training, sustainable cleaning and grounds care. Each one has its own story and photos.`)}</p><p className="vision mt-5 border-s-4 border-gold ps-3 text-base font-bold">{u('رؤية 2030: ','Vision 2030: ')}{u('ترتبط بمحور «مجتمع حيوي» ببيئة تعليمية آمنة ونظيفة ومستدامة.','Linked to “A Vibrant Society”: safe, clean and sustainable learning environments.')}</p></Reveal>
        <div className="grid grid-cols-2 gap-2">{features.map(i=><a key={i.id} href={'#/i/'+i.id} aria-label={t(i.title)} className="block overflow-hidden rounded-sm bg-night"><Pic img={i.cover} className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-105" sizes="(max-width:1024px) 50vw, 25vw"/></a>)}</div></div>
      <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">{c.axes.map(a=><li key={a.id}><a href={'#/initiatives?a='+a.id} className="axis-box group flex h-full flex-col rounded-md border border-ink/15 border-t-4 border-t-gold bg-white p-4 md:p-6"><h3 className="display text-base md:text-xl">{u(a.ar,a.en)}</h3><p className="mt-2 text-sm opacity-75">{list.filter(x=>x.axis===a.id).length} {u('مبادرات','initiatives')}</p><span className="mt-auto pt-4 font-bold text-teal-deep">{u('المزيد ←','More →')}</span></a></li>)}</ul>
    </section>

    <Block vision={u('ترتبط بمحور «وطن طموح» بإبراز التميز المؤسسي وتقدير فرق العمل.','Linked to “An Ambitious Nation”: recognising institutional excellence and teams.')} tone="dark" kicker={u('التكريم والزيارات','Recognition and visits')} title={u('الإنجازات','Achievements')}
      text={u('تكريم، وزيارة الرؤساء التنفيذيين، وزيارة وزير التعليم لمدينة طيبة التعليمية، والزيارات الميدانية لفريق إدارة المرافق، موثّقة بصورها.','Recognition, the chief executives’ visit, the Minister of Education’s visit to Taibah Educational City, and facility team field visits, documented in photos.')}
      photos={c.visits.flatMap(v=>v.gallery[0]?[{to:'#/achievements?w=v-'+v.id,label:t(v.title),img:v.gallery[0]}]:[]).slice(0,4)}
      boxes={c.visits.slice(0,4).map(v=>({to:'#/achievements?w=v-'+v.id,title:t(v.title),note:u(v.gallery.length===1?'صورة واحدة':v.gallery.length===2?'صورتان':`${v.gallery.length} ${v.gallery.length<=10?'صور':'صورة'}`,`${v.gallery.length} photo${v.gallery.length===1?'':'s'}`)}))}/>

    <Block vision={u('تدعم مستهدفات برنامج تنمية القدرات البشرية بتأهيل الكوادر.','Supports the Human Capability Development Program by training staff.')} kicker={u('تأهيل ومعرفة','Capability building')} title={u('ورش العمل','Workshops')}
      text={u(`${allWs} من الورش والدورات والاجتماعات، منها دورة البواب المدرسي وتوعية الطلاب بالسلامة وتدريب الكوادر على أدوات التنظيف.`,`${allWs} workshops, courses and meetings, including gatekeeper training, student safety awareness and cleaning-tool training.`)}
      photos={picks.flatMap(w=>[{to:'#/workshops?w='+w.id,label:t(w.title),img:w.gallery[0]}])}
      boxes={picks.map(w=>({to:'#/workshops?w='+w.id,title:t(w.title),note:''}))}/>

    <Block vision={u('ترتبط بمحور «وطن طموح» بمتابعة الأداء بأرقام موثّقة.','Linked to “An Ambitious Nation”: tracking performance with documented figures.')} tone="dark" kicker={u('أرقام موثّقة','Documented figures')} title={u('المؤشرات','Impact figures')}
      text={u('أبرز الأرقام الموثّقة من ملفات المبادرات، ولكل رقم مصدره في لوحة المؤشرات.','Key documented figures from the initiative files, each with its source on the dashboard.')}
      photos={[]} boxes={stats.map(m=>({to:'#/dashboard',big:m.value.toLocaleString('en-US'),title:t(m.label),note:''}))}/>

    <section id="launch" aria-labelledby="launch-title" className="home-launch wrap py-20 md:py-28"><h2 id="launch-title" className="display text-center text-3xl md:text-5xl">{u('رسالة التدشين','Launch message')}</h2>
      <div className="launch-space mx-auto mt-8 min-h-[40svh] max-w-4xl rounded-lg border border-ink/15 border-t-4 border-t-gold bg-white p-6 text-lg leading-loose text-ink md:p-10">{s.launch&&<p>{t(s.launch)}</p>}</div></section>
  </div>
}
type Tile={to:string;title:string;note:string;big?:string}
function Block({vision,kicker,title,text,photos,boxes,tone}:{vision:string;kicker:string;title:string;text:string;photos:{to:string;label:string;img:Img}[];boxes:Tile[];tone?:'dark'}){
  const {u}=useApp();const dark=tone==='dark'
  return <section className={'home-block py-20 md:py-28 '+(dark?'bg-night text-white':'')}><div className="wrap">
    <div className={'grid items-center gap-8 '+(photos.length?'lg:grid-cols-2':'')}>
      <Reveal><p className={'kicker '+(dark?'!text-gold':'')}>{kicker}</p><h2 className="display mt-2 text-3xl md:text-5xl">{title}</h2><p className="mt-5 text-lg leading-loose md:text-xl">{text}</p><p className="vision mt-5 border-s-4 border-gold ps-3 text-base font-bold">{u('رؤية 2030: ','Vision 2030: ')}{vision}</p></Reveal>
      {photos.length>0&&<div className="grid grid-cols-2 gap-2">{photos.map(p=><a key={p.to} href={p.to} aria-label={p.label} className="block overflow-hidden rounded-sm"><Pic img={p.img} className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-105" sizes="(max-width:1024px) 50vw, 25vw"/></a>)}</div>}</div>
    <ul className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">{boxes.map(b=><li key={b.title}><a href={b.to} className="more-box flex h-full flex-col rounded-md border border-ink/15 border-t-4 border-t-gold bg-white p-4 text-ink md:p-6">
      {b.big&&<span className="display text-4xl text-teal-deep md:text-5xl">{b.big}</span>}<h3 className="display text-base md:text-xl">{b.title}</h3>{b.note&&<p className="mt-2 text-sm opacity-75">{b.note}</p>}<span className="mt-auto pt-4 font-bold text-teal-deep">{u('المزيد ←','More →')}</span></a></li>)}</ul>
  </div></section>
}
