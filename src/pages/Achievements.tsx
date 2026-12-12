import {useEffect} from 'react'
import {useApp} from '../lib/data'
import {PageHead,Gallery,BeforeAfter,ReportLinks} from '../components/ui'
import {GOALS} from '../lib/goals'
export default function Achievements({focus}:{focus:string|null}){
  const {c,t,u}=useApp()
  useEffect(()=>{if(focus)setTimeout(()=>document.getElementById(focus.startsWith('v-')?focus:'w-'+focus)?.scrollIntoView(),80)},[focus])
  const jump=(id:string)=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'})
  return <><PageHead kicker={u('العام الدراسي 1447هـ','Academic year 1447H')} title={u('التكريم والزيارات','Recognition and visits')}>{u('التكريم وزيارات القيادات والجولات الميدانية، بصورها الأصلية.','Recognition, leadership and field visits, with original photos.')} {u(...GOALS.achievements)}</PageHead>
    <nav className="sticky top-18 z-30 flex gap-2 overflow-x-auto border-b border-ink/15 bg-stone/95 px-4 py-3 whitespace-nowrap backdrop-blur" aria-label={u('مسارات العمل','Work streams')}>{c.works.map(w=><button key={w.id} className="pill shrink-0" onClick={()=>jump('w-'+w.id)}>{t(w.title)}</button>)}{c.visits.map(v=><button key={v.id} className="pill shrink-0" onClick={()=>jump('v-'+v.id)}>{t(v.title)}</button>)}</nav>
    {c.works.map((w,n)=><section key={w.id} id={'w-'+w.id} className={`scroll-mt-32 py-16 ${n%3===1?'bg-night text-white':''}`}><div className="wrap">
      <div className="mb-8 flex flex-wrap items-baseline gap-4"><span className="display text-6xl text-teal">{String(n+1).padStart(2,'0')}</span><h2 className="display text-3xl md:text-4xl">{t(w.title)}</h2><span className="text-sm opacity-50">{u('شرائح ','Slides ')}{w.slides.join('، ')}</span></div>
      {w.pairs.length>0&&<div className="mb-12 grid items-start gap-10 md:grid-cols-2">{w.pairs.map(p=><BeforeAfter key={p.title} pair={p}/>)}</div>}
      {w.gallery.length>0&&<Gallery images={w.gallery}/>}</div></section>)}
    <div id="visits" className="scroll-mt-32">{c.visits.map(v=><section key={v.id} id={'v-'+v.id} className="wrap scroll-mt-32 py-12"><h2 className="display text-3xl">{t(v.title)}</h2><div className="mb-6"><ReportLinks id={'v-'+v.id}/></div><Gallery images={v.gallery}/></section>)}</div></>
}
