import {useState} from 'react'
import {useApp} from '../lib/data'
import {PageHead,Pic} from '../components/ui'
import {search} from '../lib/search'
export default function Assistant(){
  const {c,u,lang,list}=useApp();const [q,setQ]=useState('')
  const sug=lang==='ar'?['ما أبرز المبادرات؟','ما المبادرات المتعلقة بالأمن والسلامة؟','ما المبادرات البيئية؟','ما النتائج الموثقة؟','تحسين البيئة التعليمية']:['safety','environment','documented results','furniture']
  const results=/نتائج|ارقام|أرقام|results|figures/.test(q),top=/ابرز|أبرز|highlights/.test(q)
  const hits=results?[]:top?list.filter(i=>i.highlight).map(i=>({type:'initiative' as const,id:i.id,title:i.title[lang],snippet:i.summary[lang],to:'/i/'+i.id,score:1})):search(c,q,lang).slice(0,10)
  return <><PageHead kicker={u('بحث محلي — ليس ذكاءً اصطناعياً','Local search — not an AI')} title={u('اسأل عن المبادرات','Ask about initiatives')}>{u('بحث داخل البيانات والمستندات المعتمدة على جهازك فقط. لا يولّد إجابات ولا يرسل سؤالك إلى أي خادم.','Searches approved content in your browser. It generates no answers and sends nothing anywhere.')}</PageHead>
    <div className="wrap max-w-4xl py-8"><input autoFocus className="field !min-h-14 text-lg" value={q} onChange={e=>setQ(e.target.value)} placeholder={u('اكتب سؤالك…','Type your question…')} aria-label={u('سؤالك','Question')}/>
      <div className="mt-3 flex flex-wrap gap-2">{sug.map(s=><button key={s} className="pill" onClick={()=>setQ(s)}>{s}</button>)}</div>
      <div aria-live="polite" className="mt-6">{results&&<><h2 className="display text-2xl">{u('الأرقام الموثّقة','Documented figures')}</h2><ul>{c.metrics.filter(m=>m.visible).map(m=><li key={m.id} className="border-b border-ink/15 py-3"><b className="text-xl text-teal-deep">{m.prefix}{m.value.toLocaleString('en-US')}</b> {m.label[lang]}<span className="block text-xs opacity-75">{m.source}</span></li>)}</ul></>}
        {hits.map(h=>{const i=h.type==='initiative'?list.find(x=>x.id===h.id):undefined;return <a key={h.type+h.id} href={'#'+h.to} className="flex gap-4 border-b border-ink/15 py-4">{i&&<Pic img={i.cover} className="h-20 w-28 shrink-0 object-contain" sizes="112px"/>}<span><span className="kicker">{h.type==='initiative'?u('مبادرة','Initiative'):h.type==='work'?u('إنجاز','Achievement'):h.type==='workshop'?u('ورشة','Workshop'):u('مستند','Document')}</span><b className="block text-lg">{h.title}</b><span className="text-sm opacity-70">{h.snippet}</span></span></a>})}
        {q&&!results&&!hits.length&&<p>{u('لا توجد معلومة معتمدة تطابق سؤالك.','No approved content matches.')}</p>}</div></div></>
}
