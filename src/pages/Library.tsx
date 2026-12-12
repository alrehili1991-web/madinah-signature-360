import {useState} from 'react'
import {useApp,type Img} from '../lib/data'
import {PageHead,Lightbox,Pic} from '../components/ui'
import {norm} from '../lib/search'
export default function Library({d,p}:{d:string|null;p:string|null}){
  const {c,t,u,list}=useApp();const docs=c.documents.filter(x=>x.visible)
  const [q,setQ]=useState(''),[cat,setCat]=useState(''),[open,setOpen]=useState<{id:string;n:number}|null>(d&&docs.some(x=>x.id===d)?{id:d,n:+(p??0)||0}:null)
  const cats=[...new Set(docs.map(x=>x.category.ar))]
  const shown=docs.filter(x=>(!cat||x.category.ar===cat)&&(!q||norm(x.title.ar+' '+x.title.en+' '+x.pages.map(p=>p.text).join(' ').normalize('NFKC')).includes(norm(q))))
  const cur=docs.find(x=>x.id===open?.id)
  const pages:Img[]=cur?cur.pages.map((pg,i)=>({src:pg.src,thumb:pg.src,w:pg.w,h:pg.h,alt:`${t(cur.title)} — ${u('صفحة','page')} ${i+1}`})):[]
  const [more,setMore]=useState(false)
  const all=list.flatMap(i=>[i.cover,...i.gallery]).filter((x,k,a)=>a.findIndex(y=>y.src===x.src)===k&&(!q||norm(x.alt+' '+(x.altEn??'')).includes(norm(q))))
  const [at,setAt]=useState<number|null>(null)
  return <><PageHead kicker={u('المكتبة الرقمية','Digital library')} title={u('المستندات والصور','Documents and photos')}/>
    <div className="wrap py-8"><div className="grid gap-3 sm:grid-cols-[1fr_240px]"><input className="field" type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder={u('ابحث داخل المستندات وأسماء الصور…','Search documents and photos…')} aria-label={u('بحث','Search')}/><select className="field" value={cat} onChange={e=>setCat(e.target.value)} aria-label={u('التصنيف','Category')}><option value="">{u('كل التصنيفات','All categories')}</option>{cats.map(x=><option key={x}>{x}</option>)}</select></div>
      <ul className="mt-8">{shown.map(x=><li key={x.id} className="grid items-center gap-5 border-t border-ink/20 py-6 sm:grid-cols-[180px_1fr_auto]"><button onClick={()=>setOpen({id:x.id,n:0})} aria-label={u('معاينة ','Preview ')+t(x.title)}><img src={'./'+x.pages[0].src} width={x.pages[0].w} height={x.pages[0].h} loading="lazy" alt="" className="w-full border border-ink/10"/></button>
        <div><p className="kicker">{t(x.category)}</p><h2 className="display text-xl">{t(x.title)}</h2><p className="text-sm opacity-75">{x.pages.length} {u('صفحة','pages')} · {(x.size/1048576).toFixed(1)} MB</p><p className="text-sm">{list.filter(i=>i.docs.includes(x.id)).map(i=><a key={i.id} href={'#/i/'+i.id} className="me-3 underline">{t(i.title)}</a>)}</p></div>
        <div className="flex gap-2"><button className="pill" onClick={()=>setOpen({id:x.id,n:0})}>{u('معاينة','Preview')}</button><a className="pill inline-flex items-center" download href={'./'+x.file}>{u('تحميل','Download')}</a></div></li>)}</ul>
      {!shown.length&&<p className="py-10 text-center">{u('لا توجد مستندات مطابقة.','No matching documents.')}</p>}
      <h2 className="display mt-14 mb-5 text-3xl">{u('صور المبادرات','Initiative photos')} ({all.length})</h2>
      <div className="columns-2 gap-3 md:columns-4">{(more?all:all.slice(0,24)).map((m,i)=><button key={m.src} className="mb-3 block w-full" onClick={()=>setAt(i)}><Pic img={m} className="h-auto w-full" sizes="25vw"/></button>)}</div>
      {!more&&all.length>24&&<button className="pill" onClick={()=>setMore(true)}>{u('عرض كل الصور','Show all')}</button>}</div>
    {cur&&open&&<Lightbox images={pages} index={Math.min(open.n,pages.length-1)} onClose={()=>setOpen(null)} onIndex={n=>setOpen({id:cur.id,n})}/>}
    {at!==null&&all[at]&&<Lightbox images={all} index={at} onClose={()=>setAt(null)} onIndex={setAt}/>}</>
}
