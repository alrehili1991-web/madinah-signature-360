import {useEffect,useRef} from 'react'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {useApp} from '../lib/data'
import {PageHead,Pic,Reveal,reduced} from '../components/ui'
gsap.registerPlugin(ScrollTrigger)
export default function Journey(){
  const {c,t,u,lang}=useApp();const root=useRef<HTMLDivElement>(null)
  useEffect(()=>{if(reduced())return;const x=gsap.context(()=>{gsap.fromTo('.line',{scaleY:0},{scaleY:1,ease:'none',scrollTrigger:{trigger:root.current,start:'top 60%',end:'bottom 70%',scrub:true}})},root);return()=>x.revert()},[])
  const fmt=(d:string)=>new Intl.DateTimeFormat(lang==='ar'?'ar-SA-u-ca-gregory-nu-latn':'en-GB',{year:'numeric',month:'long',...(d.length>7?{day:'numeric'}:{})}).format(new Date(d.length>7?d:d+'-01'))
  return <div className="bg-night text-white"><PageHead kicker={u('قصة وثائقية','A documentary')} title={u('رحلة الإنجاز','The journey')}>{u('التواريخ من أختام الصور الميدانية ومن التقارير. المبادرات غير المؤرخة لا تظهر هنا.','Dates come from photo stamps and reports. Undated initiatives are not listed.')}</PageHead>
    <div ref={root} className="wrap relative py-16"><span className="line absolute inset-y-0 start-6 w-px origin-top bg-gold md:start-1/2"/>
      {[...c.timeline].sort((a,b)=>a.date.localeCompare(b.date)).map((e,n)=><div key={n} className={`relative mb-20 ps-10 md:w-1/2 ${n%2?'md:ms-auto md:ps-14':'md:ps-0 md:pe-14'}`}>
        <span className={`absolute top-2 start-0 h-3 w-3 rotate-45 bg-gold md:start-auto ${n%2?'md:-start-1.5':'md:-end-1.5'}`}/>
        <Reveal><time className="display text-2xl text-gold">{fmt(e.date)}</time><h2 className="mt-1 text-xl font-bold">{t(e.title)}</h2><Pic img={e.image} sizes="(max-width:700px) 90vw, 45vw" className="mt-3 max-h-[60vh] w-auto max-w-full rounded-sm"/><p className="mt-2 text-xs text-white/50">{u('سند التاريخ: ','Date basis: ')}{e.basis}</p>{e.initiative&&<a className="text-sm underline" href={'#/i/'+e.initiative}>{u('عرض المبادرة','View initiative')}</a>}</Reveal></div>)}</div></div>
}
