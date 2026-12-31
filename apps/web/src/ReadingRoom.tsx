import { useEffect, useRef, useState } from 'react'
import { LibraryCat } from './ChapterArt.tsx'
import { levels, topics, formats, materialFormats, compareMaterials, matchMaterial, type Material } from './materials.ts'
import { loadMaterials } from './materialStore.ts'
import { MaterialEditor } from './MaterialEditor.tsx'
import { MaterialReader } from './MaterialReader.tsx'
import './studyLibrary.css'
import './readingRoom.css'

export type ReadingPage = {id?:string; edit?:boolean}
type Props = {
  owner:string|null
  page?:ReadingPage
  open:(page?:ReadingPage,replace?:boolean)=>void
  home:()=>void
  practice:()=>void
}

export default function ReadingRoom({owner,page,open,home,practice}:Props) {
  const [items,setItems] = useState<Material[]>([])
  const [editor,setEditor] = useState(false)
  const [status,setStatus] = useState<'loading'|'ready'|'error'>('loading')
  const [retry,setRetry] = useState(0)
  const [query,setQuery] = useState('')
  const [level,setLevel] = useState('')
  const [topic,setTopic] = useState('')
  const [format,setFormat] = useState('')
  const [drafts,setDrafts] = useState(false)
  const main = useRef<HTMLElement>(null)
  useEffect(()=>{
    let active=true
    loadMaterials(owner).then(data=>{
      if (!active) return
      setItems(data.items)
      setEditor(data.editor)
      setStatus('ready')
    }).catch(()=>{if(active) setStatus('error')})
    return ()=>{active=false}
  },[owner,retry])
  useEffect(()=>{
    const heading = main.current?.querySelector('h1')
    if (heading) {
      heading.tabIndex=-1
      heading.focus({preventScroll:true})
    }
    window.scrollTo(0,0)
  },[page,status])
  const selected = items.find(item=>item.id===page?.id)
  const list = items.filter(item=>item.published!==drafts)
  const visible = list.filter(item=>matchMaterial(item,query,level,topic,format))
  const related = items.filter(item=>item.level===selected?.level && item.topic===selected?.topic && item.published===selected?.published)
  const index = selected ? related.indexOf(selected) : -1
  function clear() {setQuery('');setLevel('');setTopic('');setFormat('')}
  function saved(item:Material) {
    setItems(old=>[...old.filter(x=>x.id!==item.id),item].sort(compareMaterials))
    clear()
    setDrafts(!item.published)
    open({id:item.id},true)
  }
  function filter(label:string,values:string[],value:string,change:(v:string)=>void) {
    return <select aria-label={label} value={value} onChange={e=>change(e.target.value)}>
      <option value="">{label}</option>{values.map(v=><option key={v}>{v}</option>)}
    </select>
  }
  return <main className="dashboard books shelf" ref={main}>
    <header className="books-bar">
      <button onClick={()=>page ? open() : home()}>← {page?'Study Library':'Back to learning'}</button>
      {!page && <button onClick={practice}>N5 practice chapters →</button>}
      {selected && editor && !page?.edit && <button onClick={()=>open({id:selected.id,edit:true})}>Edit material</button>}
    </header>
    {!page && <section className="books-hero">
      <div>
        <p className="eyebrow">Reading room · 図書室</p>
        <h1>Study Library</h1>
        <p>Read chapter notes, follow a slide deck or take a PDF with you.</p>
        {editor && <button className="primary" onClick={()=>open({edit:true})}>＋ Add material</button>}
      </div>
      <LibraryCat/>
    </section>}
    {status==='loading' ? <p role="status">Opening the library…</p> :
      status==='error' ? <div role="alert">Couldn’t load the materials. <button onClick={()=>{setStatus('loading');setRetry(retry+1)}}>Try again</button></div> :
      page?.id && !selected ? <p role="alert">This material is no longer available.</p> :
      page?.edit && editor ? <MaterialEditor key={page.id??'new'} existing={selected} saved={saved}
        cancel={()=>open(selected?{id:selected.id}:undefined,true)}/> :
      selected ? <>
        <MaterialReader key={selected.id} item={selected}/>
        <footer className="book-footer">
          <button onClick={()=>index>0 ? open({id:related[index-1].id}) : open()}>← {related[index-1]?.title??'All materials'}</button>
          {related[index+1] && <button className="primary" onClick={()=>open({id:related[index+1].id})}>{related[index+1].title} →</button>}
        </footer>
      </> : <>
        <div className="books-index">
          <h2>{drafts?'Private drafts':'Browse materials'}</h2>
          {editor && <button aria-pressed={drafts} onClick={()=>{clear();setDrafts(!drafts)}}>
            {drafts?'View published materials':'Private drafts · '+items.filter(x=>!x.published).length}</button>}
        </div>
        <div className="shelf-filters">
          <input type="search" aria-label="Search materials" placeholder="Search titles, notes or kanji…" value={query} onChange={e=>setQuery(e.target.value)}/>
          {filter('All levels',levels,level,setLevel)}
          {filter('All subjects',topics,topic,setTopic)}
          {filter('All formats',formats,format,setFormat)}
        </div>
        {visible.map((item,i)=>{
          const prev=visible[i-1]
          return <div key={item.id}>
            {(prev?.level!==item.level || prev?.topic!==item.topic) && <h3 className="shelf-group">{item.level} · {item.topic}</h3>}
            <button className="shelf-entry" onClick={()=>open({id:item.id})}>
              <span className="shelf-spine"><small>CH</small>{String(item.chapter).padStart(2,'0')}</span>
              <span><strong>{item.title}</strong>
                {item.summary && <span className="shelf-summary">{item.summary}</span>}
                <span className="shelf-tags">{materialFormats(item).map(f=><small key={f}>{f}</small>)}</span>
              </span>
              <b aria-hidden="true">→</b>
            </button>
          </div>
        })}
        {!visible.length && <section className="shelf-empty book-paper">
          <span lang="ja" aria-hidden="true">本</span>
          {level||topic||format||query ? <>
            <h2>No matching materials</h2>
            <button onClick={clear}>Clear filters</button>
          </> : <>
            <h2>{drafts?'No private drafts':editor?'Publish your first chapter':'Study notes coming soon'}</h2>
            <p>{editor?'Add notes, a PDF or a PowerPoint. Save a private draft to preview it here before publishing.':
              'Your teacher’s materials will appear here by level, subject and chapter.'}</p>
            {editor ? <button onClick={()=>open({edit:true})}>Add material</button> :
              <button onClick={practice}>Explore N5 practice →</button>}
          </>}
        </section>}
      </>}
  </main>
}
