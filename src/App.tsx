import {lazy,Suspense,useEffect,useState} from 'react'
import {Ctx,type Content,type Lang,readDraft,useApp,DRAFT_KEY} from './lib/data'
import Home from './pages/Home'
import {Lattice} from './components/ui'
const Initiatives=lazy(()=>import('./pages/Initiatives'))
const Detail=lazy(()=>import('./pages/Detail'))
const Workshops=lazy(()=>import('./pages/Workshops'))
const Achievements=lazy(()=>import('./pages/Achievements'))
const Dashboard=lazy(()=>import('./pages/Dashboard'))
const MapPage=lazy(()=>import('./pages/MapPage'))
const Journey=lazy(()=>import('./pages/Journey'))
const Library=lazy(()=>import('./pages/Library'))
const Present=lazy(()=>import('./pages/Present'))
const Assistant=lazy(()=>import('./pages/Assistant'))
const Studio=lazy(()=>import('./pages/Studio'))

const parse=()=>{const h=location.hash.slice(1)||'/';const [p,q]=h.split('?');return {path:p,query:new URLSearchParams(q)}}
export default function App(){
  const [c,setC]=useState<Content|null>(null),[err,setErr]=useState(false),[draft,setDraft]=useState(false)
  const [lang,setL]=useState<Lang>(()=>{try{return (localStorage.getItem('ms360-lang') as Lang)||'ar'}catch{return 'ar'}})
  const [route,setRoute]=useState(parse)
  const setLang=(l:Lang)=>{setL(l);try{localStorage.setItem('ms360-lang',l)}catch{}}
  useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr'},[lang])
  useEffect(()=>{
    const load=()=>{const d=readDraft();if(d){setC(d);setDraft(true)}else fetch('./data/content.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(x=>{setC(x);setDraft(false)}).catch(()=>setErr(true))}
    load();window.addEventListener('ms360-draft',load);return()=>window.removeEventListener('ms360-draft',load)},[])
  useEffect(()=>{if(c||err)document.getElementById('boot')?.remove()},[c,err])
  useEffect(()=>{const f=()=>{setRoute(parse());window.scrollTo(0,0)};window.addEventListener('hashchange',f);return()=>window.removeEventListener('hashchange',f)},[])
  if(err)return <p className="p-10 text-center">تعذّر تحميل المحتوى. حدّث الصفحة.</p>
  if(!c)return <div className="min-h-screen bg-night"/>
  const {path,query}=route
  const page=path==='/'?<Home/>:path==='/initiatives'?<Initiatives key={query.get('a')??''} axisId={query.get('a')}/>:path.startsWith('/i/')?<Detail key={path} id={path.slice(3)}/>:
    path==='/workshops'?<Workshops focus={query.get('w')}/>:path==='/achievements'?<Achievements focus={query.get('w')}/>:path==='/dashboard'?<Dashboard/>:path==='/map'?<MapPage/>:path==='/journey'?<Journey/>:
    path==='/library'?<Library d={query.get('d')} p={query.get('p')}/>:path==='/present'?<Present/>:path==='/assistant'?<Assistant/>:path==='/studio'?<Studio/>:<Home/>
  const bare=path==='/present'
  return <Ctx.Provider value={{c,lang,setLang,draft}}>
    {!bare&&<Nav path={path}/>}
    <main id="main" key={path} className="page-in"><Suspense fallback={<div className="min-h-screen bg-night"/>}>{page}</Suspense></main>
    {!bare&&<Footer/>}
    {draft&&!bare&&<div className="fixed bottom-3 inset-x-3 z-[1200] mx-auto w-fit rounded-full bg-sun px-5 py-2 text-sm font-bold text-night shadow-lg">معاينة مسودة — لم تُنشر <button className="ms-3 underline" onClick={()=>{localStorage.removeItem(DRAFT_KEY);location.reload()}}>إلغاء المعاينة</button></div>}
  </Ctx.Provider>
}
const LINKS:[string,string,string][]=[['/initiatives','المبادرات','Initiatives'],['/achievements','الإنجازات','Achievements'],['/workshops','ورش العمل','Workshops'],['/dashboard','المؤشرات','Impact'],['/map','الخريطة','Map'],['/journey','الرحلة','Journey'],['/library','المكتبة','Library'],['/assistant','البحث','Search']]
function Nav({path}:{path:string}){
  const {u,lang,setLang}=useApp();const [open,setOpen]=useState(false),[solid,setSolid]=useState(false)
  useEffect(()=>{const f=()=>setSolid(window.scrollY>40);f();window.addEventListener('scroll',f,{passive:true});return()=>window.removeEventListener('scroll',f)},[])
  useEffect(()=>setOpen(false),[path])
  return <header className={`fixed inset-x-0 top-0 z-[1100] text-white transition-colors duration-500 ${solid||open||path!=='/'?'bg-night/95 backdrop-blur':'bg-gradient-to-b from-night/80 to-night/0'}`}>
    <a href="#main" className="skip" onClick={e=>{e.preventDefault();document.getElementById('main')?.scrollIntoView()}}>{u('انتقل للمحتوى','Skip to content')}</a>
    <div className="mx-auto flex h-18 max-w-[1500px] items-center gap-2 px-3 sm:gap-4 md:px-8">
      <a href="#/" className="flex items-center gap-3" aria-label="MADINAH SIGNATURE 360">
        <img src="./brand/logo-mark.webp" alt={u('تطوير التعليم القابضة','Tatweer Education Holding')} width="600" height="266" className="h-11 w-auto md:h-12"/>
        <span className="hidden border-s border-white/25 ps-3 text-xs leading-tight sm:block"><b className="block text-sm">{u('تطوير للمباني','Tatweer Buildings')}</b>{u('المدينة المنورة','Madinah')}</span></a>
      <nav className="ms-auto hidden items-center gap-1 lg:flex" aria-label={u('التنقل الرئيسي','Main')}>{LINKS.map(([h,a,e])=><a key={h} href={'#'+h} aria-current={path===h?'page':undefined} className="rounded-full px-3 py-2 text-sm text-white/80 hover:text-white aria-[current=page]:bg-white/10 aria-[current=page]:text-gold">{u(a,e)}</a>)}</nav>
      <a href="#/present" className="ms-auto whitespace-nowrap rounded-full border border-gold/70 px-3 py-2 text-xs font-bold sm:px-4 sm:text-sm text-gold hover:bg-gold hover:text-night lg:ms-0">{u('العرض التنفيذي','Present')}</a>
      <ThemeButton/>
      <button onClick={()=>setLang(lang==='ar'?'en':'ar')} className="min-h-10 min-w-10 text-sm">{lang==='ar'?'EN':'ع'}</button>
      <button className="min-h-10 min-w-10 text-2xl lg:hidden" aria-expanded={open} aria-label={u('القائمة','Menu')} onClick={()=>setOpen(!open)}>{open?'×':'≡'}</button>
    </div>
    {open&&<nav className="grid border-t border-white/10 px-6 pb-6 lg:hidden">{LINKS.map(([h,a,e])=><a key={h} href={'#'+h} className="border-b border-white/10 py-4 text-lg">{u(a,e)}</a>)}</nav>}
  </header>
}
function ThemeButton(){
  const {u}=useApp();const [navy,setNavy]=useState(()=>document.documentElement.dataset.theme==='navy')
  const flip=()=>{const n=!navy;setNavy(n);if(n)document.documentElement.dataset.theme='navy';else delete document.documentElement.dataset.theme
    document.querySelector('meta[name=theme-color]')?.setAttribute('content',n?'#0c1b38':'#041f1c');try{localStorage.setItem('ms360-theme',n?'navy':'green')}catch{}}
  const label=navy?u('التبديل إلى الأخضر','Switch to green'):u('التبديل إلى الكحلي','Switch to navy')
  return <button onClick={flip} aria-label={label} title={label} className="theme-btn grid h-10 w-10 shrink-0 place-items-center"><span className="h-6 w-6 rounded-full border-2 border-white/80" style={{background:navy?'#0b5e55':'#19335f'}}/></button>
}
function Footer(){
  const {u}=useApp()
  return <footer className="relative overflow-hidden bg-night text-white/75"><Lattice className="opacity-[.07]"/>
    <div className="relative mx-auto grid max-w-[1500px] gap-8 px-5 py-14 text-sm md:grid-cols-3 md:px-8">
      <div><img src="./brand/logo-full.webp" alt="Tatweer Education Holding" width="1290" height="819" loading="lazy" className="mb-4 h-auto w-64"/><p>{u('شركة تطوير للمباني — منطقة المدينة المنورة','Tatweer Buildings Company — Madinah Region')}</p></div>
      <div><p className="mb-3 text-white/50">{u('صورة المبنى والشعار: مقدمة من الشركة.','Building image and logo supplied by the company.')}</p><b className="text-white">{u('حقوق صور المدينة','City photo credits')}</b>
        <p className="mt-2"><a className="underline" href="https://commons.wikimedia.org/wiki/File:Al-Masjid_al-Nabawi,_Medina_-_panoramio.jpg" target="_blank" rel="noreferrer">{u('المسجد النبوي','The Prophet’s Mosque')} — Vebra</a> · <a className="underline" href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">CC BY 3.0</a></p>
        <p><a className="underline" href="https://commons.wikimedia.org/wiki/File:Quba_Mosque_(2024).jpg" target="_blank" rel="noreferrer">{u('مسجد قباء','Quba Mosque')} — Kaliper1</a> · <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></p>
        <p className="mt-1 text-white/50">{u('حُوّلت إلى WebP وأُضيف تدرّج لوني للعرض.','Converted to WebP, shown with a colour overlay.')}</p></div>
      <div className="md:text-end"><a href="#/studio" className="underline">{u('استوديو المحتوى','Content studio')}</a></div>
      <p className="rights border-t border-white/15 pt-5 text-center font-bold text-gold md:col-span-3">{u('الحقوق محفوظة لمكتب المدينة المنورة','All rights reserved — Madinah Office')}</p>
    </div></footer>
}
