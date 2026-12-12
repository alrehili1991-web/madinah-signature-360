import {createContext,useContext} from 'react'
export type Lang='ar'|'en'
export type L={ar:string;en:string}
export type Img={src:string;thumb:string;w:number;h:number;alt:string;altEn?:string;id?:string;kind?:string}
export type Pair={before:Img;after:Img;title:string;titleEn:string;note?:string}
export type Initiative={id:string;axis:string;title:L;summary:L;cover:Img;visible:boolean;present:boolean;kind?:string;
  story?:L[];challenge?:L;goals?:L[];steps?:L[];results?:L[];solutions?:L[];partners?:string[];location?:string|null;locations?:string[];place?:L;
  status?:L;date?:string;schools?:number;highlight?:{value:number;label:L;prefix?:string};gallery:Img[];pairs:Pair[];docs:string[]}
export type Metric={id:string;value:number;label:L;group:string;source:string;visible:boolean;axis?:string;period?:string;location?:string;prefix?:string}
export type Chart={id:string;title:L;axis:string|null;period:string;location:string;source:string;series:L[];data:{name:L;v:number[]}[]}
export type Doc={id:string;title:L;category:L;file:string;size:number;visible:boolean;pages:{src:string;w:number;h:number;text:string}[]}
export type Work={id:string;title:L;slides:number[];gallery:Img[];pairs:Pair[]}
export type Workshop={id:string;title:L;summary:L;gallery:Img[];source:string;initiative?:string|null;date?:string|null;docs:string[];visible:boolean}
export type Content={version:number;
  settings:{title:string;subtitle:L;tagline:L;hero:Img;closing:Img;launch?:L;presentation:{seconds:number;ids:string[]}};
  axes:{id:string;ar:string;en:string}[];initiatives:Initiative[];works:Work[];visits:{id:string;title:L;gallery:Img[]}[];workshops?:Workshop[];
  metrics:Metric[];charts:Chart[];timeline:{date:string;title:L;image:Img;initiative:string|null;basis:string}[];
  places:{id:string;name:L;lat:number;lng:number}[];documents:Doc[]}
export const Ctx=createContext<{c:Content;lang:Lang;setLang:(l:Lang)=>void;draft:boolean}>(null!)
export function useApp(){
  const v=useContext(Ctx)
  const t=(x?:L)=>x?(v.lang==='en'&&x.en?x.en:x.ar):''
  const u=(ar:string,en:string)=>v.lang==='ar'?ar:en
  const alt=(i:Img)=>v.lang==='en'&&i.altEn?i.altEn:i.alt
  const list=v.c.initiatives.filter(i=>i.visible)
  return {...v,t,u,alt,list,axis:(id:string)=>{const a=v.c.axes.find(a=>a.id===id);return a?(v.lang==='ar'?a.ar:a.en):''}}
}
export const DRAFT_KEY='ms360-draft'
export const readDraft=():Content|null=>{try{const s=localStorage.getItem(DRAFT_KEY);return s?JSON.parse(s):null}catch{return null}}
