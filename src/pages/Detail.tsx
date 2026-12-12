import {useEffect} from 'react'
import {useApp,type L} from '../lib/data'
import {Pic,Gallery,BeforeAfter,Reveal,Counter,Lattice,Tag,ReportLinks} from '../components/ui'
export default function Detail({id}:{id:string}){
  const {c,t,u,list,axis}=useApp();const n=list.findIndex(i=>i.id===id);const i=list[n]
  useEffect(()=>{if(i){const x=list[(n+1)%list.length];const im=new Image();im.src='./'+x.cover.src}},[n])
  if(!i)return <div className="wrap py-40"><h1>{u('المبادرة غير موجودة','Not found')}</h1><a className="btn" href="#/initiatives">{u('المبادرات','Initiatives')}</a></div>
  const next=list[(n+1)%list.length],prev=list[(n-1+list.length)%list.length]
  const docs=c.documents.filter(d=>d.visible&&i.docs.includes(d.id))
  const Block=({title,items,num}:{title:string;items?:L[];num?:boolean})=>items?.length?<Reveal><h2 className="display mb-3 text-2xl text-teal-deep">{title}</h2><ul>{items.map((x,k)=><li key={k} className="flex gap-3 border-t border-ink/15 py-3">{num?<b className="display w-8 shrink-0 text-xl text-teal">{k+1}</b>:<span aria-hidden className="mt-3 h-2 w-2 shrink-0 rotate-45 bg-gold"/>}<span>{t(x)}</span></li>)}</ul></Reveal>:null
  const meta=[[u('الحالة','Status'),t(i.status)],[u('الموقع','Location'),t(i.place)],[u('التاريخ','Date'),i.date??''],[u('الجهات المشاركة','Parties'),(i.partners??[]).join('، ')]].filter(x=>x[1])
  return <article>
    <header className="relative overflow-hidden bg-night pt-24 text-white"><Lattice className="opacity-[.08]"/>
      <div className="relative grid lg:min-h-[88svh] lg:grid-cols-[1fr_1.25fr]">
        <div className="order-2 flex flex-col justify-end p-6 md:p-12 lg:order-1"><a href="#/initiatives" className="mb-6 text-sm text-white/60 underline">{u('كل المبادرات','All initiatives')}</a><p className="kicker">{axis(i.axis)}</p><h1 className="display rise mt-2 text-4xl md:text-6xl">{t(i.title)}</h1><p className="rise mt-5 max-w-xl text-lg text-white/80" style={{animationDelay:'.2s'}}>{t(i.summary)} {u('وتسهم المبادرة في تحقيق رؤية المملكة 2030.','It contributes to Saudi Vision 2030.')}</p><ReportLinks id={i.id}/></div>
        <figure className="order-1 m-0 flex items-center justify-center p-3 lg:order-2"><Pic img={i.cover} full eager className="unveil max-h-[60svh] w-auto max-w-full object-contain lg:max-h-[82svh]"/><figcaption className="sr-only">{i.cover.alt}</figcaption><span className="absolute top-28 end-4"><Tag img={i.cover}/></span></figure>
      </div></header>
    {(meta.length>0||i.highlight)&&<dl className="wrap grid gap-6 border-b border-ink/15 py-10 sm:grid-cols-2 lg:grid-cols-5">
      {i.highlight&&<div><dt className="text-sm opacity-75">{t(i.highlight.label)}</dt><dd className="display m-0 text-6xl text-teal"><Counter to={i.highlight.value} prefix={i.highlight.prefix}/></dd></div>}
      {meta.map(([k,v])=><div key={k}><dt className="text-sm opacity-75">{k}</dt><dd className="m-0 font-bold">{v}</dd></div>)}</dl>}
    {i.story?.length?<section className="wrap grid gap-8 py-16 md:grid-cols-[220px_1fr]"><h2 className="display text-3xl">{u('القصة','The story')}</h2><div>{i.story.map((p,k)=><Reveal key={k}><p className={k?'mb-5 text-lg':'display mb-6 text-2xl leading-loose md:text-3xl'}>{t(p)}</p></Reveal>)}</div></section>:null}
    {(i.challenge||i.solutions)&&<section className="bg-night py-16 text-white [&_h2]:!text-gold [&_li]:!border-white/15"><div className="wrap grid gap-10 md:grid-cols-2">{i.challenge&&<Reveal><h2 className="display mb-3 text-2xl">{u('التحدي','The challenge')}</h2><p className="text-xl leading-loose">{t(i.challenge)}</p></Reveal>}<Block title={i.kind==='knowledge'?u('المواد المستخدمة','Materials'):u('الحلول والإجراءات','Actions')} items={i.solutions}/></div></section>}
    <section className="wrap grid gap-12 py-16 empty:hidden md:grid-cols-2"><Block title={u('الأهداف','Goals')} items={i.goals}/><Block title={u('مراحل التنفيذ','Stages')} items={i.steps} num/><Block title={u('النتائج والأثر','Results')} items={i.results}/></section>
    {i.pairs.length>0&&<section className="wrap py-10"><h2 className="display mb-6 text-3xl">{u('قبل وبعد','Before and after')}</h2><div className={`grid gap-10 ${i.pairs.length>1?'lg:grid-cols-2':''}`}>{i.pairs.map(p=><BeforeAfter key={p.title} pair={p}/>)}</div></section>}
    {i.gallery.length>0&&<section className="wrap py-14"><h2 className="display mb-6 text-3xl">{u('صور المبادرة','Photos')}</h2><Gallery images={[i.cover,...i.gallery.filter(g=>g.src!==i.cover.src)]}/></section>}
    {docs.length>0&&<section className="wrap py-10"><h2 className="display mb-4 text-3xl">{u('المستندات الأصلية','Source documents')}</h2>{docs.map(d=><div key={d.id} className="flex flex-wrap items-center gap-4 border-t border-ink/20 py-4"><b className="flex-1">{t(d.title)}</b><a className="pill inline-flex items-center" href={'#/library?d='+d.id}>{u('معاينة','Preview')}</a><a className="pill inline-flex items-center" href={'./'+d.file} download>{u('تحميل PDF','Download')}</a></div>)}</section>}
    <nav className="mt-10 grid bg-night text-white md:grid-cols-2">{[[prev,u('المبادرة السابقة','Previous')],[next,u('المبادرة التالية','Next')]].map(([x,l],k)=>{const m=x as typeof i;return <a key={k} href={'#/i/'+m.id} className="group relative block overflow-hidden p-10"><img src={'./'+m.cover.thumb} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-20 transition duration-700 group-hover:scale-105 group-hover:opacity-40"/><span className="relative block text-sm text-gold">{l as string}</span><span className="display relative text-2xl">{t(m.title)}</span></a>})}</nav>
  </article>
}
