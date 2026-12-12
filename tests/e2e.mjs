import {chromium} from 'playwright'
import fs from 'fs'
const BASE=process.env.BASE||'http://127.0.0.1:4173/madinah-signature-360/'
const data=JSON.parse(fs.readFileSync('public/data/content.json'))
const SHOTS=process.env.SHOTS||'test-shots';fs.mkdirSync(SHOTS,{recursive:true})
const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{})
const results=[],problems=[]
const check=(name,ok,extra='')=>{results.push([ok?'PASS':'FAIL',name,extra])}
const routes=['','initiatives',...data.initiatives.map(i=>'i/'+i.id),'achievements','workshops','dashboard','map','journey','library','assistant','present','studio']
for(const [vp,w,h] of [['desktop',1440,900],['mobile',390,844],['ipad',820,1180],['hall',1920,1080]]){
  const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:vp!=='desktop'&&vp!=='hall'})
  await ctx.route(/tile\.openstreetmap\.org/,r=>r.fulfill({body:'',status:204}))
  const page=await ctx.newPage()
  await ctx.addInitScript(()=>sessionStorage.setItem('ms360-intro','1'))
  page.on('console',m=>{if(m.type()==='error')problems.push(`${vp} ${page.url()} console: ${m.text()}`)})
  page.on('pageerror',e=>problems.push(`${vp} ${page.url()} pageerror: ${e.message}`))
  page.on('response',r=>{if(r.status()>=400)problems.push(`${vp} HTTP ${r.status()} ${r.url()}`)})
  await page.goto(BASE);await page.waitForSelector('h1')
  for(const r of routes){
    if(vp!=='desktop'&&vp!=='mobile'&&!['','i/furniture','dashboard','present'].includes(r))continue
    await page.evaluate(x=>{location.hash='/'+x},r);await page.waitForSelector('#main h1',{timeout:8000});await page.waitForTimeout(350)
    await page.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){window.scrollTo(0,y);await new Promise(f=>setTimeout(f,25))}
      document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager')
      await Promise.all([...document.images].map(i=>i.complete?1:new Promise(f=>{i.onload=i.onerror=f;setTimeout(f,6000)})));window.scrollTo(0,0)})
    await page.waitForTimeout(900)
    const s=await page.evaluate(()=>({broken:[...document.images].filter(i=>i.getAttribute('src')&&!i.src.includes('tile.openstreetmap')&&(!i.complete||!i.naturalWidth)).map(i=>i.src),over:document.documentElement.scrollWidth-innerWidth}))
    check(`${vp} /${r}: images`,!s.broken.length,s.broken.slice(0,3).join(' '))
    check(`${vp} /${r}: no horizontal overflow`,s.over<=1,String(s.over))
    if(['','workshops','initiatives','i/furniture','i/safety-awareness','dashboard','achievements','map','journey','library','present','studio'].includes(r)){
      const n=(r||'home').replace('/','-');await page.screenshot({path:`${SHOTS}/${vp}-${n}.png`})
      if(r===''||r==='i/furniture'||r==='dashboard'){await page.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=400){window.scrollTo(0,y);await new Promise(f=>setTimeout(f,30))}window.scrollTo(0,0)});await page.waitForTimeout(1000);await page.screenshot({path:`${SHOTS}/${vp}-${n}-full.png`,fullPage:true})}
    }
  }
  await ctx.close()
}
// entrance
{const x=await browser.newContext({viewport:{width:390,height:844}});const q=await x.newPage();await q.goto(BASE);await q.waitForTimeout(1500);check('entrance shows',await q.locator('#intro').isVisible());await q.screenshot({path:SHOTS+'/intro-1.png'});await q.waitForTimeout(1300);await q.screenshot({path:SHOTS+'/intro-2.png'});await q.waitForTimeout(1500);check('entrance ends by itself',await q.locator('#intro').count()===0);await q.screenshot({path:SHOTS+'/intro-3.png'});await q.reload();await q.waitForTimeout(800);check('entrance not repeated in session',await q.locator('#intro').count()===0);await x.close()
 const y=await browser.newContext({viewport:{width:1440,height:900}});const r=await y.newPage();await r.goto(BASE);await r.waitForTimeout(1500);await r.screenshot({path:SHOTS+'/intro-d.png'});await r.locator('#intro button').click();check('entrance skip',await r.locator('#intro').count()===0);await y.close()}
// behaviour
const ctx=await browser.newContext({viewport:{width:1366,height:800},acceptDownloads:true});const p=await ctx.newPage()
await ctx.route(/tile\.openstreetmap\.org/,r=>r.fulfill({body:'',status:204}))
p.on('pageerror',e=>problems.push('behaviour pageerror: '+e.message))
await ctx.addInitScript(()=>sessionStorage.setItem('ms360-intro','1'))
const go=async h=>{await p.evaluate(x=>{location.hash=x},h);await p.waitForSelector('#main h1');await p.waitForTimeout(500)}
await p.goto(BASE);await p.waitForSelector('h1')
check('logo loaded',await p.locator('header img').evaluate(i=>i.naturalWidth>0))
await go('/');check('home: key figures',/12[\s\S]*7[\s\S]*4/.test((await p.locator('.key-figures').innerText()))&&await p.locator('.key-figures a').count()===3);check('home: team stage full width',await p.locator('.team-stage').evaluate(i=>Math.abs(i.getBoundingClientRect().width-document.documentElement.clientWidth)<2));check('home: whole team photo fits the screen',await p.locator('.team-stage picture img').evaluate(i=>{const r=i.getBoundingClientRect();return r.height<=innerHeight*.8&&r.width<=document.documentElement.clientWidth+1}));check('home: sections share one layout',await p.locator('.home-block').count()===4&&await p.locator('.cine').count()===3&&(await p.locator('.workshop-start').innerText()).includes('4 فبراير 2026'));await p.locator('.home-block a[href*="w=v-minister"]').first().click();await p.waitForTimeout(1200);check('achievement box jumps to its section',await p.locator('#v-minister').evaluate(e=>Math.abs(e.getBoundingClientRect().top)<250));await go('/');check('home: team photo',await p.locator('img[src$="team.webp"]').count()===1);check('home: four category boxes',await p.locator('.axis-box').count()===4);check('home: no initiative list',await p.getByText('جميع المبادرات').count()===0)
await p.locator('.axis-box[href$="a=assets"]').click();await p.waitForTimeout(800);check('category box opens filtered page',await p.locator('#main h2').count()===data.initiatives.filter(i=>i.axis==='assets').length)
await go('/initiatives');await p.fill('input[type=search]','ينبع');await p.waitForTimeout(800)
check('initiative search (ينبع)',await p.locator('#main h2').count()===3,String(await p.locator('#main h2').count()))
await p.fill('input[type=search]','');await p.getByRole('button',{name:'استدامة الأصول وإعادة الاستخدام'}).click();await p.waitForTimeout(900)
check('category filter',await p.locator('#main h2').count()===data.initiatives.filter(i=>i.axis==='assets').length)
await go('/i/furniture');const range=p.locator('input[type=range]').first();await range.fill('20')
check('before/after slider',await p.locator('.ba img').nth(1).evaluate(i=>i.style.clipPath.includes('20%')))
await p.locator('#main button:has(img)').first().click();check('lightbox opens',await p.getByRole('dialog').isVisible())
await p.keyboard.press('ArrowLeft');check('lightbox keyboard',(await p.getByRole('dialog').innerText()).includes('2 /'));await p.keyboard.press('Escape');check('lightbox closes',await p.getByRole('dialog').count()===0)
await p.getByText('المبادرة التالية').click();await p.waitForTimeout(600);check('next initiative',p.url().includes('#/i/ac-reuse'),p.url())
await go('/assistant');await p.getByRole('button',{name:'ما المبادرات المتعلقة بالأمن والسلامة؟'}).click()
check('search: safety',(await p.locator('[aria-live] a').allInnerTexts()).slice(0,4).join().includes('السلامة'))
await p.fill('#main input','ما النتائج الموثقة؟');check('search: results',(await p.locator('[aria-live]').innerText()).includes('1,071'))
await p.fill('#main input','زززز');check('search: no invented answer',(await p.locator('[aria-live]').innerText()).includes('لا توجد'))
await go('/workshops');check('workshops listed',await p.locator('#main section[id^=ws-]').count()===data.workshops.length)
await go('/dashboard');await p.locator('select').nth(2).selectOption('yanbu');await p.waitForTimeout(500)
check('dashboard location filter',(await p.locator('#main').innerText()).includes('مدرسة طُبّقت'))
await go('/map');check('map markers',await p.locator('.pin').count()===data.places.length)
await go('/library');check('library documents',await p.locator('#main li').count()===data.documents.length)
await p.getByRole('button',{name:'معاينة',exact:true}).first().click();check('document preview',await p.getByRole('dialog').isVisible());await p.keyboard.press('Escape')
for(const d of data.documents){const r=await p.request.get(BASE+d.file);check('download '+d.file,r.ok()&&(await r.body()).subarray(0,4).toString()==='%PDF')}
await go('/present');await p.getByRole('button',{name:/ابدأ العرض/}).click();await p.waitForTimeout(700)
const counter=()=>p.locator('span[dir=ltr]').filter({hasText:/^\d+\/\d+$/}).innerText()
await p.keyboard.press('ArrowLeft');check('presentation next by keyboard',(await counter()).startsWith('2/'))
await p.keyboard.press('ArrowRight');check('presentation previous',(await counter()).startsWith('1/'))
await p.mouse.move(100,100);await p.locator('input[type=range]').last().fill('3');await p.waitForTimeout(3600);check('presentation auto-advance',(await counter()).startsWith('2/'),await counter())
await p.keyboard.press(' ');const a=await counter();await p.waitForTimeout(3600);check('presentation pause',a===await counter())
await p.keyboard.press('End');check('presentation last slide',(await p.locator('#main').innerText()).includes('شكراً'))
await p.keyboard.press('Escape');await p.waitForTimeout(300);check('presentation exit',await p.getByRole('button',{name:/ابدأ العرض/}).isVisible())
await go('/studio');const t=p.getByLabel('العبارة الرئيسية');await t.fill('عبارة اختبار');await t.blur()
const [dl]=await Promise.all([p.waitForEvent('download'),p.getByRole('button',{name:'تنزيل content.json'}).click()])
check('studio export',JSON.parse(fs.readFileSync(await dl.path())).settings.tagline.ar==='عبارة اختبار')
await p.getByRole('button',{name:'معاينة قبل النشر'}).click();await p.waitForTimeout(700);check('studio preview',(await p.locator('#main').innerText()).includes('عبارة اختبار'))
await p.getByRole('button',{name:'إلغاء المعاينة'}).click();await p.waitForTimeout(900);check('studio discard preview',!(await p.locator('#main').innerText()).includes('عبارة اختبار'))
await go('/');const bg=()=>p.evaluate(()=>getComputedStyle(document.querySelector('footer')).backgroundColor)
const g=await bg();await p.locator('.theme-btn').click();const n=await bg();check('colour toggle',g!==n,g+' -> '+n);await p.reload();await p.waitForSelector('#main h1');check('colour choice remembered',await bg()===n);await p.locator('.theme-btn').click();check('back to green',await bg()===g)
await p.getByRole('button',{name:'EN',exact:true}).click();check('English + LTR',await p.evaluate(()=>document.documentElement.dir==='ltr')&&(await p.locator('#main').innerText()).includes('Explore initiatives'))
// reports: every initiative, workshop and visit has a PDF, and pages link to it
await go('/');check('home: Quba photo without words',(await p.locator('#launch').innerText()).trim()===''&&await p.locator('#launch img[src*="quba"]').count()===1);check('home: goal with Vision 2030 inside each section text',(await p.locator('#main').innerText()).match(/رؤية المملكة 2030|Vision 2030/g).length>=4&&await p.locator('.vision').count()===0);check('footer rights',(await p.locator('footer .rights').innerText()).match(/مكتب المدينة المنورة|Madinah Office/)!==null)
const reports=[...data.initiatives.map(i=>i.id),...data.workshops.map(w=>'ws-'+w.id),...data.visits.map(v=>'v-'+v.id)]
const bad=[];for(const id of reports){const r=await p.request.get(new URL('reports/'+id+'.pdf',BASE).href);if(!r.ok()||(await r.body()).subarray(0,4).toString()!=='%PDF')bad.push(id)}
check('a report PDF for every item ('+reports.length+')',!bad.length,bad.join(' '))
await go('/i/furniture');check('initiative report link',await p.locator('.report-links a[href$="reports/furniture.pdf"]').count()===2)
await go('/workshops');check('workshop report links',await p.locator('.report-links').count()===data.workshops.length)
await go('/achievements');check('achievement report links',await p.locator('.report-links').count()===data.visits.length)
// internal / personal data must not be in the build
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(d+'/'+e.name):[d+'/'+e.name])
const txt=walk('dist').filter(f=>/\.(json|js|html)$/.test(f)).map(f=>fs.readFileSync(f,'utf8')).join('')
check('no contact data / internal doc in build',!/mansour|558161779|8001241117/.test(txt)&&!fs.existsSync('dist/docs/safety.pdf'))
await browser.close()
fs.writeFileSync('test-results.json',JSON.stringify({results,problems},null,1))
console.log('pass',results.filter(r=>r[0]==='PASS').length,'fail',results.filter(r=>r[0]==='FAIL').length)
results.filter(r=>r[0]==='FAIL').forEach(r=>console.log(r.join(' | ')));console.log([...new Set(problems)].slice(0,15).join('\n'))
