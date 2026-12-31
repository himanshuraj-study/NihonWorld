import { useEffect, useState } from 'react'
import { extension, materialFormats, noteSections, type Material } from './materials.ts'
import { getFile, recordActivity } from './materialStore.ts'

function Notes({text}:{text:string}) {
  const sections = noteSections(text)
  const [large,setLarge] = useState(false)
  const [expanded,setExpanded] = useState(()=>!window.matchMedia('(max-width:760px)').matches)
  return <div className="shelf-reading">
    <nav aria-label="On this page">
      <button className="shelf-contents" aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
        Contents {expanded?'−':'+'}
      </button>
      {expanded && sections.map((section,i)=><button className="shelf-jump" key={i} onClick={()=>{
        if (window.matchMedia('(max-width:760px)').matches) setExpanded(false)
        requestAnimationFrame(()=>{
        document.getElementById('note-'+i)?.focus()
        document.getElementById('note-'+i)?.scrollIntoView()
        })
      }}>{section.title}</button>)}
      <button aria-pressed={large} onClick={()=>setLarge(!large)}>Aa · {large ? 'Normal' : 'Larger'} text</button>
      <button onClick={()=>window.print()}>Print notes</button>
    </nav>
    <article className="shelf-notes" data-large={large}>
      {sections.map(({title,body},i)=><section key={i}>
        <h2 id={'note-'+i} tabIndex={-1}>{title}</h2>
        {body.map((line,j)=>line.startsWith('> ') ? <aside key={j}>{line.slice(2)}</aside> :
          line.includes(' | ') ? <div className="shelf-example" key={j}>
            {line.split(' | ').map((part,k)=><span key={k} lang={k===0?'ja':undefined}>{part}</span>)}
          </div> : <p key={j}>{line}</p>)}
      </section>)}
    </article>
  </div>
}

function Slides({data,sample}:{data:Blob;sample:boolean}) {
  const [slides,setSlides] = useState<string[][]>()
  const [index,setIndex] = useState(0)
  useEffect(()=>{
    let active = true
    Promise.all([import('./pptxReader.ts'),data.arrayBuffer()])
      .then(([reader,bytes])=>{if (active) setSlides(reader.slideText(new Uint8Array(bytes)))})
      .catch(()=>{if (active) setSlides([])})
    return ()=>{active=false}
  },[data])
  if (!slides) return <p role="status">Opening slides…</p>
  if (!slides.length) return <p>Slide text unavailable. Open the original PowerPoint to study this deck.</p>
  return <>
    <div className="shelf-tools">
      <button disabled={!index} onClick={()=>setIndex(index-1)}>← Previous</button>
      <strong aria-live="polite">Slide {index+1} of {slides.length}</strong>
      <button disabled={index===slides.length-1} onClick={()=>setIndex(index+1)}>Next →</button>
    </div>
    <div className="shelf-notes shelf-slide" data-layout={!sample?'text':!index?'cover':index<5?'reading':'practice'}>
      {slides[index].length ? slides[index].map((line,i)=>i===0 ? <h2 key={i}>{line}</h2> : <p key={i}>{line}</p>) :
        <p>This slide has no readable text. View it in the original deck.</p>}
    </div>
    {!sample && <p>Text view only. Download the original for images, layout and animations.</p>}
  </>
}

function Attachment({path,title,resource}:{path:string;title:string;resource?:string}) {
  const [file,setFile] = useState<{url:string;data:Blob}>()
  const [error,setError] = useState(false)
  const [attempt,setAttempt] = useState(0)
  const ext = extension(path)
  useEffect(()=>{
    let active = true
    let url = ''
    getFile(path).then(data=>{
      if (!active) return
      url = URL.createObjectURL(new Blob([data],{type:ext==='pdf'?'application/pdf':'application/octet-stream'}))
      setFile({url,data})
      recordActivity(resource,ext==='pdf'?'pdf':'slides')
    }).catch(()=>{if(active) setError(true)})
    return ()=>{active=false; if (url) URL.revokeObjectURL(url)}
  },[path,attempt,ext,resource])
  if (error) return <div role="alert">Couldn’t open the file. <button onClick={()=>{setError(false);setAttempt(attempt+1)}}>Try again</button></div>
  if (!file) return <p role="status">Opening document…</p>
  return <section className="shelf-file">
    <div className="shelf-tools">
      <a download={title+'.'+ext} href={file.url} onClick={()=>recordActivity(resource,ext==='pdf'?'download_pdf':'download_slides')}>Download {ext?.toUpperCase()} · {Math.max(1,Math.round(file.data.size/1024))} KB</a>
      {ext==='pdf' && <a href={file.url} target="_blank" rel="noopener noreferrer">Open PDF in a new tab ↗</a>}
    </div>
    {ext==='pdf' ? <iframe title={title+' PDF'} src={file.url}/> :
      ext==='pptx' ? <Slides data={file.data} sample={path.startsWith('n5-')}/> : <p>Download this older PowerPoint file and open it in a presentation app.</p>}
  </section>
}

export function MaterialReader({item,reporting}:{item:Material;reporting:boolean}) {
  const formats = materialFormats(item)
  const [active,setActive] = useState(formats[0])
  const path = active==='PDF' ? item.pdf : item.slides
  const resource = reporting && item.published ? item.id : undefined
  useEffect(()=>{
    if (active==='Notes') recordActivity(resource,'notes')
  },[active,resource])
  return <>
    <header className="shelf-title">
      <p className="eyebrow">{item.level} · {item.topic} · Chapter {item.chapter}{!item.published && ' · Private draft'}</p>
      <h1>{item.title}</h1>
      {item.summary && <p>{item.summary}</p>}
    </header>
    <div className="shelf-formats" role="group" aria-label="Reading format">
      {formats.map(format=><button key={format} aria-pressed={format===active} onClick={()=>setActive(format)}>{format}</button>)}
    </div>
    {active==='Notes' ? <Notes text={item.notes}/> : path && <Attachment key={path} path={path} title={item.title} resource={resource}/>}
  </>
}
