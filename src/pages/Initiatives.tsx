import {useState} from 'react'
import {AnimatePresence,motion} from 'motion/react'
import {useApp} from '../lib/data'
import {PageHead,Pic} from '../components/ui'
import {GOALS} from '../lib/goals'
import {norm} from '../lib/search'
export default function Initiatives({axisId}:{axisId?:string|null}){
  const {c,t,u,list,axis}=useApp();const [a,setA]=useState(axisId??''),[q,setQ]=useState(''),[loc,setLoc]=useState('')
  const shown=list.filter(i=>(!a||i.axis===a)&&(!loc||i.location===loc||i.locations?.includes(loc))&&(!q||norm(`${i.title.ar} ${i.title.en} ${i.summary.ar} ${i.summary.en} ${i.place?.ar??''}`).includes(norm(q))))
  return <><PageHead kicker={u('المعرض التفاعلي','Interactive gallery')} title={u('المبادرات','Initiatives')}>{u('اختر مبادرة لمشاهدة قصتها وصورها ومستنداتها.','Pick an initiative to see its story, photos and documents.')} {u(...GOALS.initiatives)}</PageHead>
    <div className="wrap py-8"><div className="flex flex-wrap items-center gap-2"><button className="pill" aria-pressed={!a} onClick={()=>setA('')}>{u('الكل','All')}</button>{c.axes.map(x=><button key={x.id} className="pill" aria-pressed={a===x.id} onClick={()=>setA(x.id)}>{u(x.ar,x.en)}</button>)}</div>
      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_220px]"><input className="field" type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder={u('ابحث: النظافة، ينبع، المكيفات…','Search…')} aria-label={u('بحث','Search')}/>
        <select className="field" value={loc} onChange={e=>setLoc(e.target.value)} aria-label={u('الموقع','Location')}><option value="">{u('كل المواقع','All locations')}</option>{c.places.map(p=><option key={p.id} value={p.id}>{t(p.name)}</option>)}</select></div>
      <p role="status" className="mt-3 text-sm opacity-75">{shown.length} {u('مبادرة','results')}</p>
      <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-6"><AnimatePresence mode="popLayout">{shown.map((i,n)=>{const span=['md:col-span-4','md:col-span-2','md:col-span-3','md:col-span-3','md:col-span-2','md:col-span-4'][n%6]
        return <motion.a layout key={i.id} initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.5}} href={'#/i/'+i.id} className={`group block ${span}`}>
          <div className="grid h-64 place-items-center overflow-hidden bg-night md:h-96"><Pic img={i.cover} sizes="(max-width:700px) 100vw, 60vw" className="h-full w-full object-contain transition-transform duration-700 group-hover:scale-[1.04]"/></div>
          <p className="kicker mt-3">{axis(i.axis)}</p><h2 className="display text-2xl group-hover:text-teal-deep">{t(i.title)}</h2><p className="text-sm opacity-75">{t(i.summary)}</p></motion.a>})}</AnimatePresence></div>
      {!shown.length&&<p className="py-16 text-center">{u('لا توجد مبادرة تطابق البحث.','Nothing matches.')}</p>}</div></>
}
