import {useEffect} from 'react'
import {useApp} from '../lib/data'
import {PageHead,Gallery,Reveal,ReportLinks} from '../components/ui'
import {GOALS,WORKSHOP_PHRASE,WORKSHOP_START} from '../lib/goals'
export default function Workshops({focus}:{focus?:string|null}){
  const {c,t,u,list,lang}=useApp();const ws=(c.workshops??[]).filter(w=>w.visible)
  const fmt=(d:string)=>new Intl.DateTimeFormat(lang==='ar'?'ar-SA-u-ca-gregory-nu-latn':'en-GB',{year:'numeric',month:'long',...(d.length>7?{day:'numeric'}:{})}).format(new Date(d.length>7?d:d+'-01'))
  useEffect(()=>{if(focus)setTimeout(()=>document.getElementById('ws-'+focus)?.scrollIntoView(),80)},[focus])
  return <><PageHead kicker={u('تأهيل ومعرفة','Capability building')} title={u('ورش العمل والاجتماعات','Workshops and meetings')}>{u('الدورات والورش والاجتماعات الموثّقة بصورها.','Documented courses, workshops and meetings.')} {u(...GOALS.workshops)} {u(...WORKSHOP_PHRASE)}<p className="workshop-start mt-3 font-bold text-gold">{u(...WORKSHOP_START)}</p></PageHead>
    {ws.map((w,n)=>{const i=list.find(x=>x.id===w.initiative);return <section key={w.id} id={'ws-'+w.id} className={`scroll-mt-20 py-14 ${n%2?'bg-night text-white':''}`}><div className="wrap">
      <Reveal><p className="kicker">{w.date?fmt(w.date):String(n+1).padStart(2,'0')}</p><h2 className="display text-3xl md:text-4xl">{t(w.title)}</h2><p className="mt-2 max-w-2xl">{t(w.summary)} {u('ويهدف إلى تنمية قدرات الكوادر، دعمًا لرؤية المملكة 2030.','It aims to build staff capability, supporting Saudi Vision 2030.')}</p>
        <p className="mt-1 text-xs opacity-75">{u('المصدر: ','Source: ')}{w.source}</p>
        <p className="mt-3 flex flex-wrap gap-4">{i&&<a className="underline" href={'#/i/'+i.id}>{t(i.title)}</a>}{c.documents.filter(d=>d.visible&&w.docs.includes(d.id)).map(d=><a key={d.id} className="underline" href={'#/library?d='+d.id}>{u('معاينة المستند','Preview document')}</a>)}</p><ReportLinks id={'ws-'+w.id}/></Reveal>
      {w.gallery.length>0&&<div className="mt-6"><Gallery images={w.gallery}/></div>}</div></section>})}</>
}
