import type {Content,Lang} from './data'
export const norm=(s:string)=>s.toLowerCase().replace(/[ً-ٰٟـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
const STOP=new Set('ما هي هو من في على الى عن التي الذي اعرض ابرز المتعلقه بها هل كم the what are show me of in a and about'.split(' ').map(norm))
const stem=(w:string)=>w.replace(/^(وال|بال|كال|فال|لل|ال|و)/,'').replace(/(يه|ات|ون|ين|ه)$/,'')
const SYN:string[][]=[['امن','سلامه','حريق','انذار','طوارئ','safety','fire','security'],['بيئه','بيئي','حشائش','تدوير','نفايات','حاويات','environment','recycl'],['تعليم','فصول','طلاب','مدرس','طاولات','learning','school','classroom'],['تدريب','دوره','ورشه','ورش','توعيه','training','course','workshop'],['نظافه','تنظيف','تطهير','clean'],['شراكه','شركاء','partner'],['تكييف','مكيف','air condition'],['اثاث','كراسي','طاولات','furniture','desk']]
export type Hit={type:'initiative'|'document'|'work'|'workshop';id:string;title:string;snippet:string;score:number;to:string}
export function search(c:Content,q:string,lang:Lang):Hit[]{
  const words=norm(q).split(/[^\p{L}\p{N}]+/u).filter(w=>w.length>1&&!STOP.has(w))
  if(!words.length)return []
  const terms=words.map(w=>{const s=stem(w);const g=SYN.find(g=>g.some(x=>{const n=stem(norm(x));return s===n||(n.length>3&&s.startsWith(n))}));return [{s,w:3},...(g??[]).map(x=>({s:stem(norm(x)),w:1}))]})
  const score=(title:string,body:string)=>{const a=norm(title),b=norm(body);return terms.reduce((n,alts)=>n+Math.max(0,...alts.map(t=>(a.includes(t.s)?t.w*3:0)+(b.includes(t.s)?t.w:0))),0)}
  const out:Hit[]=[]
  for(const i of c.initiatives.filter(i=>i.visible)){
    const all=[i.summary,i.challenge,i.place,i.status,...(i.story??[]),...(i.goals??[]),...(i.steps??[]),...(i.results??[]),...(i.solutions??[])].map(x=>x?`${x.ar} ${x.en}`:'').join(' ')+' '+(i.partners??[]).join(' ')+' '+(c.axes.find(a=>a.id===i.axis)?.ar??'')
    const s=score(i.title.ar+' '+i.title.en,all);if(s)out.push({type:'initiative',id:i.id,title:i.title[lang],snippet:i.summary[lang],score:s+2,to:`/i/${i.id}`})}
  for(const w of c.works){const s=score(w.title.ar+' '+w.title.en,'خطة الاستعداد');if(s)out.push({type:'work',id:w.id,title:w.title[lang],snippet:lang==='ar'?'ضمن منجزات خطة الاستعداد':'Readiness plan work stream',score:s,to:`/achievements?w=${w.id}`})}
  for(const w of (c.workshops??[]).filter(w=>w.visible)){const s=score(w.title.ar+' '+w.title.en,w.summary.ar+' '+w.summary.en+' ورشة ورش تدريب دورة workshop');if(s)out.push({type:'workshop',id:w.id,title:w.title[lang],snippet:w.summary[lang],score:s,to:'/workshops'})}
  for(const d of c.documents.filter(d=>d.visible)){
    let best=0,page=0;d.pages.forEach((p,n)=>{const s=score('',p.text.normalize('NFKC'));if(s>best){best=s;page=n}})
    const s=score(d.title.ar+' '+d.title.en,'')+best;if(s)out.push({type:'document',id:d.id,title:d.title[lang],snippet:(lang==='ar'?'صفحة ':'Page ')+(page+1),score:s*.6,to:`/library?d=${d.id}&p=${page}`})}
  return out.sort((a,b)=>b.score-a.score)
}
