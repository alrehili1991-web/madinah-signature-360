import {useEffect,useRef,useState} from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {useApp} from '../lib/data'
import {PageHead,Pic} from '../components/ui'
export default function MapPage(){
  const {c,t,u,list}=useApp();const el=useRef<HTMLDivElement>(null),map=useRef<L.Map>(null)
  const at=(p:string)=>list.filter(i=>i.location===p||i.locations?.includes(p))
  const [sel,setSel]=useState(c.places[0]?.id)
  useEffect(()=>{const m=L.map(el.current!,{scrollWheelZoom:false}).setView([24.9,39.1],7);map.current=m
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(m)
    c.places.forEach(p=>L.marker([p.lat,p.lng],{icon:L.divIcon({className:'',html:'<div class="pin"></div>',iconSize:[22,22]}),title:p.name.ar,keyboard:true}).addTo(m).bindTooltip(p.name.ar,{permanent:true,direction:'bottom',offset:[0,10]}).on('click',()=>setSel(p.id)))
    m.fitBounds(L.latLngBounds(c.places.map(p=>[p.lat,p.lng])).pad(.25));return()=>{m.remove()}},[c])
  const place=c.places.find(p=>p.id===sel)
  return <><PageHead kicker={u('منطقة المدينة المنورة','Madinah region')} title={u('خريطة المبادرات','Initiative map')}>{u('النقاط على مستوى المدينة أو المحافظة المذكورة في المستندات، وليست مواقع مدارس بعينها. المبادرات العامة التي لا تحدد المستندات موقعها لا تظهر على الخريطة.','Markers show the city or governorate named in the documents, not specific schools. Initiatives without a documented location are not mapped.')}</PageHead>
    <div className="wrap grid grid-cols-1 gap-6 py-8 lg:grid-cols-[1.5fr_1fr]"><div ref={el} className="z-0 h-[60vh] min-h-96 min-w-0 overflow-hidden rounded-sm" role="application" aria-label={u('خريطة','Map')}/>
      <div className="min-w-0"><div className="flex flex-wrap gap-2">{c.places.map(p=><button key={p.id} className="pill" aria-pressed={sel===p.id} onClick={()=>{setSel(p.id);map.current?.flyTo([p.lat,p.lng],9,{duration:.9})}}>{t(p.name)} ({at(p.id).length})</button>)}</div>
        {place&&<ul className="mt-4" aria-live="polite">{at(place.id).map(i=><li key={i.id} className="border-b border-ink/15 py-4"><h2 className="display text-xl">{t(i.title)}</h2><div className="my-2 flex gap-2 overflow-x-auto">{[i.cover,...i.gallery].slice(0,3).map(g=><Pic key={g.src} img={g} className="h-20 w-auto rounded-sm" sizes="140px"/>)}</div><p className="text-sm">{t(i.summary)}</p>{i.status&&<p className="text-sm font-bold text-teal-deep">{t(i.status)}</p>}<a className="underline" href={'#/i/'+i.id}>{u('تفاصيل المبادرة','Details')}</a></li>)}</ul>}</div></div></>
}
