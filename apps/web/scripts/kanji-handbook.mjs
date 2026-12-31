import fs from 'node:fs'
// Run from the repository root with Node 24, playwright-core, Chrome and Japanese fonts available.
import {chromium} from 'playwright-core'
import {kanjiLessons as lessons} from '../src/kanjiCourse.ts'
const read=f=>fs.readFileSync('apps/web/'+f)
const paths=JSON.parse(read('src/kanjiStrokes.json'))
const hero='data:image/png;base64,'+read('public/dusk.png').toString('base64')
const out='apps/web/public/materials/kanji-handbook.pdf'
const pages=[]
const two=i=>String(i).padStart(2,'0')
const page=(tag,title,inside,id='')=>{
 const n=pages.length+1
 pages.push('<section id="'+id+'" class="'+(tag.startsWith('N4')?'sea':'')+'"><header>NIHONWORLD　 /　 漢字 <span>'+tag+'</span></header><h1>'+title+'</h1>'+inside+'<footer><a href="#contents">Contents</a><span>NIHONWORLD　 •　 JAPANESE READING</span><b>'+two(n)+'</b></footer></section>')
}
function diagram(c,n=4){
 const strokes=paths[c], steps=Math.min(strokes.length,n)
 return '<div class="stages">'+Array.from({length:steps},(_,i)=>{
 const end=Math.ceil(strokes.length*(i+1)/steps),from=Math.ceil(strokes.length*i/steps)
 return '<svg viewBox="0 0 109 109"><path d="M54 0v109M0 54h109" stroke="#d4c8bd" stroke-dasharray="4 5"/><g fill="none" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round">'+strokes.map((s,j)=>'<path stroke="'+(j>=end?'#e3dad5':j>=from?'#b83550':'#2c233e')+'" d="'+s.d+'"/>').join('')+'</g></svg>'}).join('')+'</div>'
}
pages.push('<section class="cover"><img src="'+hero+'"><div>NIHONWORLD　 /　 FIELD GUIDE　 01</div><h1>Kanji from<br>the beginning</h1><h2>From your first character to N4 reading</h2><aside>漢字</aside><article><b>300</b> kanji　　<b>75</b> lessons　　<b>15</b> checkpoints</article><footer>N5　／　N4 <span>STUDENT EDITION</span></footer></section>')
const block=(title,body)=>'<article><h2>'+title+'</h2>'+body+'</article>'
const call=(heading,body)=>'<aside><b>'+heading+'</b>　'+body+'</aside>'
const jp=t=>'<div class="jp">'+t+'</div>'
page('START HERE','How to use this book',
 block('Begin with one scene','Read the word beside each character, then cover the small reading underneath. Point to the same word in the scene. Can you say the sentence before checking the kana? Read the translation last.')+
 block('Read the diagrams',diagram('木')+'The teal word gives you another example. The pale form shows your destination. Rose strokes are new at each stage. Dark strokes are already in place. Complex shapes group several strokes together. Use the animated diagrams on NihonWorld to check each movement.')+
 block('A ten-minute study session','<b>2 minutes</b>　Read yesterday’s examples without the small text.<br><b>4 minutes</b>　Learn four new words. Say each in its sentence.<br><b>2 minutes</b>　Trace one tricky character, then draw it from memory.<br><b>2 minutes</b>　Close the book. Recall a word for each character.')+
 call('Your pace','Start with lessons 01–25 for the N5 foundation. Continue with 26–75 for N4 reading. If a lesson feels crowded, learn two words today and the other two tomorrow. Review missed words after 1, 3, 7 and 14 days.'))
page('READING LAB　 /　 01','Three scripts, one sentence',
 jp('私はパンを食べます。')+jp('わたしはパンをたべます。')+'<p>Watashi wa pan o tabemasu.　 /　 I eat bread.</p>'+
 block('Kanji give the sentence its anchors','私 represents the person speaking. 食 carries the idea of eating. Find these two shapes first and you already know who performs the action and what kind of action to expect.')+
 block('Hiragana connect the pieces','は marks the topic and sounds like wa here. を marks the object and sounds like o. The ending べます belongs with 食. Compare 食べました, “ate”, and 食べません, “do not eat”.')+
 block('Katakana tell you which food','パン is a borrowed word for bread. Replace it with ご飯 (ごはん, rice). Then say 私はご飯を食べます. The object changes, but the sentence frame stays in place.')+
 call('Try it','Make “I drink water” with 水 (みず) and 飲みます (のみます). Cover the next line before trying.')+jp('私は水を飲みます。'))
page('READING LAB　 /　 02','One shape, several sounds',
 block('Kun readings　 /　Japanese vocabulary',jp('山　やま　　山に登ります。')+'Yama means mountain. Here the character stands alone. The sentence reads やまにのぼります, “I climb a mountain.” Kun readings appear in hiragana on the lesson pages.')+
 block('On readings　 /　Chinese-derived sounds',jp('火山　かざん　　火山です。')+'火 contributes カ, and 山 has the reading サン. In this particular word the second sound becomes ざん. Learn かざん as one unit. On readings appear in katakana in the reference line.')+
 block('Patterns have exceptions',jp('今日　きょう　　 一人　ひとり')+'Today and one person are familiar words whose readings are hard to guess. A standalone kanji can also have an On reading, as in 駅 えき. The book shows selected readings and sometimes a complete inflected form. A dash means that no Kun example is taught here.')+
 call('Test yourself','Is 生 read the same way in 学生 (がくせい) and 生まれる (うまれる)? Say both words without looking. The answer is せい in the first and う in the second.'))
page('WRITING LAB','Build the shape in layers',
 block('Look for small, familiar parts',jp('木 → 林 → 森　　 日 ＋ 月 → 明')+'One tree, two trees, a forest. In 明, imagine sunlight and moonlight making a room bright. These are memory pictures, not claims about the historical origins of characters.')+
 block('Keep the centre of gravity',diagram('明',5)+'Start on the left. Leave room for 月. The narrow 日 must fit beside it. Use the dotted centre lines to compare the two widths.')+
 block('Enclose, then close',diagram('国',5)+'For 国, start the outer frame, put 玉 inside and close the bottom last. In general, try top before bottom, left before right and horizontal before vertical at a crossing. Check exceptions in the animation.')+
 call('Fix a common error','Compare 土 (soil) with 士 (warrior). In 土 the lower horizontal is longer. Write each once slowly, cover the models and draw them again.'))
page('STUDY ROUTE','Find your next lesson',
 '<p>Select a chapter to jump to its first lesson. Every group of five lessons ends with a closed-book checkpoint. Record both the reading and the meaning before looking at the key.</p>'+
 ['Nature, counting and people','Everyday actions and prices','Directions, clocks and weather','People, school and commuting','Colours, shopping and home','Seasons, family and walking','Movement and work','Study and communication','Reading and health','Nature and food','Shops, pictures and music','Places, buildings and science','Home, travel and messages','Cooking, luggage and rules','Plans, places and decisions'].map((t,i)=>'<a class="row" href="#u'+(i*5+1)+'"><b>'+(i<5?'N5':'N4')+'　'+two(i*5+1)+'–'+two(i*5+5)+'</b><span>'+t+'</span><strong>'+lessons[i*5].cards.map(c=>c.character).join(' ')+'</strong></a>').join('')+
 call('Reference','<a href="#exam">Exam strategies</a>　 /　 <a href="#index">Stroke-count index</a>　 /　 <a href="#sources">Sources and credits</a>'),'contents')
for(const [i,l] of lessons.entries()){
 let cards=l.cards.map(c=>'<div class="entry"><div class="mark">'+c.character+'<small>'+c.strokes+' STROKE'+(c.strokes>1?'S':'')+'</small></div><div><h3>'+c.meaning+'</h3><div class="sounds">ON　'+c.on+'　　 KUN　'+(c.kun||'—')+'</div><div class="word">'+c.word+'　<span>'+c.gloss+'</span></div><div>'+c.reading+'</div></div>'+'<div class="also">'+diagram(c.character)+'<b>'+c.also+'　'+c.alsoKana+'</b> · '+c.alsoGloss+'</div></div>').join('')
 const examples=[...new Map(l.cards.map(c=>[c.example,c])).values()]
 const examplesHtml=examples.map(c=>'<div class="line"><b>'+c.example+'</b><small>'+c.exampleReading+'</small>'+c.translation+'</div>').join('')
 page(l.level+'　 /　 LESSON '+two(i+1),l.title,cards+'<h4>READ IN CONTEXT</h4><div class="lines '+(examples.length>2?'many':'')+'">'+examplesHtml+'</div>'+call('Memory cue',l.tip),'u'+(i+1))
 if((i+1)%5===0){
 const set=lessons.slice(i-4,i+1).flatMap(l=>l.cards)
 const pick=[0,5,10,15,16,3,6,9,12,19]
 const q=(c,j)=>j<5?c.word:c.reading
 const sol=(c,j)=>j<5?c.reading:c.word
 page(l.level+'　 /　 REVIEW '+two((i+1)/5),'Checkpoint　'+two(i-3)+'–'+two(i+1),
 '<p>Hide the answer strip. For 1–5, write the reading in kana. For 6–10, choose the written form from the word bank. Give the meaning aloud for every answer.</p>'+
 '<div class="drill">'+pick.map((n,j)=>'<div><b>'+two(j+1)+'</b>　'+q(set[n],j)+'<hr></div>').join('')+'</div>'+
 call('Word bank',[12,6,19,9,3].map(n=>set[n].word).join('　　 '))+
 '<h4>RECALL ALL TWENTY</h4>'+jp(set.map(c=>c.character).join(' '))+'<p>Read across the row. Give one word per character. Mark the ones you hesitate over. Return to those words tomorrow.</p>'+
 '<h4>ANSWER STRIP　 /　 CHECK AFTER RECALL</h4><div class="key">'+pick.map((n,j)=>'<div>'+two(j+1)+'　'+sol(set[n],j)+' · '+set[n].gloss+'</div>').join('')+'</div>')
 }
}
page('JLPT PRACTICE','Reading under pressure',
 block('N5　 /　 Match a word to its reading',jp('学校に行きます。')+'How do you read 学校?　 A がこう　 B がっこう　 C がっこ<br><br><b>B.</b> Give the small っ one beat, then hold the final vowel for こう. A loses the pause. C loses the long vowel. Say the beats が・っ・こ・う.')+
 block('N4　 /　 Choose the written form',jp('えきで ともだちを まちます。')+'Which word fits まちます?　 A 持ちます　 B 待ちます　 C 立ちます<br><br><b>B.</b> Someone is waiting at a station. 持ちます is もちます, to hold. 立ちます is たちます, to stand. Compare the left side of 持 and 待.')+
 block('N4　 /　 Follow a change of plan',jp('火曜日は休みです。水曜日に来てください。')+'When should you visit? A Tuesday　 B Wednesday　 C Thursday<br><br><b>B.</b> The first date is the closure. The request 来てください points to Wednesday. Underline the action before circling a date.')+
 call('Before the test','Use the official sample questions linked at the end. Practise vocabulary, grammar, reading and listening together. Kanji alone cannot guarantee a passing result. Keep a list of distractors that fooled you and explain each one.'),'exam')
const all=lessons.flatMap((l,i)=>l.cards.map(c=>({...c,n:i+1}))).sort((a,b)=>a.strokes-b.strokes)
for(let i=0;i<300;i+=75)page('LOOKUP　 /　 '+(i/75+1),'Index by stroke count',
 '<p>Each entry gives the character, stroke count and lesson number. Select it to open the lesson.</p><div class="idx">'+all.slice(i,i+75).map(c=>'<a href="#u'+c.n+'"><b>'+c.character+'</b> '+c.strokes+'　 /　 L'+two(c.n)+'</a>').join('')+'</div>',i?'':'index')
page('REFERENCE','Sources and study notes',
 block('Scope of this edition','This independent NihonWorld sequence is not an official syllabus or endorsement. Its first 100 characters build a foundation. The next 200 include N4 preparation and extension words. We kept the original six lessons together, so some words appear earlier than in other lists. The JLPT does not publish a definitive modern kanji list.')+
 block('Exam guidance and authentic practice','<a href="https://www.jlpt.jp/e/reference/pdf/guidebook_s_e.pdf">Japan Foundation and Japan Educational Exchanges and Services · JLPT guidebook</a><br><a href="https://www.jlpt.jp/e/samples/forlearners.html">Official sample questions</a><br><a href="https://www.irodori.jpf.go.jp/en/starter/pdf.html">Japan Foundation · Irodori Starter</a> — everyday reading and audio.')+
 block('Reading and coverage checks','<a href="https://www.edrdg.org/wiki/KANJIDIC_Project.html">EDRDG · KANJIDIC</a> for reading checks. Study coverage compared with <a href="https://www.tanos.co.uk/jlpt/">Jonathan Waller’s JLPT Resources</a> via <a href="https://github.com/davidluzgouveia/kanji-data">David Gouveia’s kanji-data</a>. These independent estimates may differ from other lists. Examples, translations and practice items were written for this course.')+
 block('Diagram credits','Stroke illustrations adapted from <a href="https://kanjivg.tagaini.net/">KanjiVG</a>, copyright Ulrich Apel and contributors, release 20250816. Stroke paths were grouped, scaled and recoloured. These adapted diagrams remain available under <a href="https://creativecommons.org/licenses/by-sa/3.0/">Creative Commons Attribution-ShareAlike 3.0</a>.')+
 call('Continue learning','<a href="https://nihon-world.vercel.app/">Open NihonWorld</a> and select Kanji. Search for a character, play its stroke animation and take the lesson quiz.'),'sources')
const style=`
@page{size:A4;margin:0}*{box-sizing:border-box}
body{margin:0;font:17px/1.52 'Segoe UI','Yu Gothic',sans-serif;color:#29213a}
section{--accent:#993850;width:210mm;height:296.8mm;break-after:page;position:relative;background:#fffdf8;padding:40px 46px 0}
.sea{--accent:#126967}
header,footer,h4,.cover>div{display:flex;justify-content:space-between;font:bold 13px 'Segoe UI';letter-spacing:1.7px;color:var(--accent)}
header{border-bottom:2px solid;padding-bottom:14px}
footer{position:absolute;bottom:30px;left:46px;right:46px;border-top:1px solid #d2bfba;padding-top:12px;font-size:11px}
a{color:var(--accent);text-underline-offset:3px}
h1,h2,h3,p{margin:0}h1{font: bold 39px Georgia;margin:19px 0 20px;letter-spacing:-1px}
h2{font: bold 24px Georgia;color:var(--accent);margin-bottom:10px}
article{padding:21px 0;border-top:1px solid #d5c7bd}
aside{background:#f6eae3;padding:15px 19px;border-left:4px solid var(--accent);margin-top:16px;font-size:16px}
aside b,h4,.word,.line b{color:var(--accent)}
h4{margin:19px 0 10px}
.jp{font-size:24px;line-height:1.55;margin:9px 0;color:#1e6468}
.also{font-size:14px;text-align:right;line-height:1.4}.also b{color:#126967}.also .stages{margin-bottom:6px}.stages{display:flex;gap:7px;justify-content:flex-end}
svg{width:59px;height:59px;border:1px solid #e0d2c9;background:white}
article .stages{justify-content:start;margin:10px 0}article svg{width:79px;height:79px}
.entry{display:grid;grid-template-columns:100px 1fr 258px;align-items:center;gap:13px;min-height:138px;border-top:1px solid #e0cfc6;font-size:15px}
.mark{text-align:center;font:63px/1.25 'Yu Gothic';color:#30253f}
.mark small{display:block;font:bold 11px 'Segoe UI';letter-spacing:1px;color:var(--accent)}
h3{font: bold 21px Georgia} .word{font-size:19px;font-weight:700}.word span{font-size:15px;color:#3b3446;font-weight:400}
.sounds{margin:6px 0;font-size:14px;color:#52516b}
.lines{display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:15px;line-height:1.35}
.line b,.line small{display:block}.line b{font-size:17px}.line small{margin:5px 0;font-size:14px}
.many{font-size:14px}.many .line b{font-size:15px}.many small{margin:1px 0}
.row{display:grid;grid-template-columns:117px 1fr 120px;padding:11px 0;text-decoration:none;border-bottom:1px solid #e7d9cf;font-size:16px}
.row span{color:#2b263a}.row strong{text-align:right}
.drill,.key,.idx{display:grid;grid-template-columns:1fr 1fr;gap:5px 24px;margin:18px 0}
.drill{font-size:21px}.drill b{font-size:14px;color:var(--accent)}hr{border:none;border-bottom:1px solid #968488;margin:23px 0 5px}
.key{font-size:15px}.idx{grid-template-columns:repeat(5,1fr);gap:0 12px}.idx a{display:flex;align-items:center;justify-content:space-between;text-decoration:none;border-bottom:1px solid #d8ccc2;height:54px;font-size:14px}.idx b{font-size:24px;color:#251938}
.cover{background:#251a32;color:#fff6e9;overflow:hidden;padding-top:76px}
.cover img{position:absolute;left:0;top:330px;height:580px;width:100%;object-fit:cover;object-position:81% center;mask-image:linear-gradient(transparent,black 26%,black 83%,transparent)}
.cover>*:not(img){position:relative}.cover h1{font-size:82px;line-height:1.04;margin:48px 0 24px}.cover h2{color:#ffdaaa;font-size:29px}.cover>div{color:#ffb9c9}
.cover aside{writing-mode:vertical-rl;position:absolute;top:430px;right:53px;font:60px 'Yu Gothic';border:2px solid #fff5e3;border-radius:50px;background:#962f4b;color:white;padding:17px 3px}
.cover article{position:absolute;bottom:100px;font-size:21px;border:0}.cover article b{color:#ffd08d;font:40px Georgia}.cover footer{position:absolute;color:#ffc7ce}
`
const browser=await chromium.launch({channel:'chrome',headless:true})
try{const p=await browser.newPage()
await p.setContent('<!doctype html><html lang="en"><meta charset="utf-8"><title>Kanji from the beginning | NihonWorld</title><style>'+style+'</style>'+pages.join('')+'</html>',{timeout:60000})
await p.evaluate(()=>document.fonts.ready)
const gaps=await p.evaluate(()=>Array.from(document.querySelectorAll('footer'),e=>Math.round(e.getBoundingClientRect().top-e.previousElementSibling.getBoundingClientRect().bottom)))
console.log(pages.length,Math.min(...gaps),gaps.map((g,i)=>g<8?[i+1,g]:null).filter(Boolean))
if(Math.min(...gaps)<8) throw new Error("Check footer spacing before printing")
await p.pdf({path:out,preferCSSPageSize:true,printBackground:true,outline:true,timeout:90000})
}finally{await browser.close()}
