import { useState } from 'react'
import { emptyMaterial, levels, topics, extension, checkFile, type Material } from './materials.ts'
import { saveMaterial, type Attachments } from './materialStore.ts'

type Props = {existing?:Material; saved:(item:Material)=>void; cancel:()=>void}
export function MaterialEditor({existing,saved,cancel}:Props) {
  const [draft,setDraft] = useState(()=>existing ?? emptyMaterial())
  const [files,setFiles] = useState<Attachments>({})
  const [busy,setBusy] = useState(false)
  const [message,setMessage] = useState('')
  const [publishing,setPublishing] = useState(false)
  function change(fields:Partial<Material>) { setDraft({...draft,...fields}) }
  async function submit(publish:boolean) {
    const pdf = files.pdf===undefined ? draft.pdf : files.pdf
    const slides = files.slides===undefined ? draft.slides : files.slides
    if (!draft.title.trim()) return setMessage('Enter a title.')
    if (!draft.notes.trim() && !pdf && !slides) return setMessage('Write notes or attach at least one file.')
    setBusy(true)
    setMessage('')
    try {
      if (files.pdf) await checkFile(files.pdf,'pdf')
      if (files.slides) await checkFile(files.slides,'slides')
    } catch (error) {
      setBusy(false)
      return setMessage(error instanceof Error ? error.message : 'Check the selected files.')
    }
    try {
      saved(await saveMaterial({...draft,published:publish},files,!existing))
    } catch {
      setMessage('Couldn’t confirm the save. Check your connection and editor access, then try again.')
    } finally { setBusy(false) }
  }
  return <form className="shelf-editor" onSubmit={e=>{e.preventDefault();void submit(publishing)}}>
    <p className="eyebrow">Library editor</p>
    <h1>{existing?'Edit material':'Add material'}</h1>
    <fieldset disabled={busy}>
      <div className="shelf-fields">
        <label>Level<select value={draft.level} onChange={e=>change({level:e.target.value})}>
          {levels.map(level=><option key={level}>{level}</option>)}</select></label>
        <label>Subject<select value={draft.topic} onChange={e=>change({topic:e.target.value})}>
          {topics.map(topic=><option key={topic}>{topic}</option>)}</select></label>
        <label>Chapter<input type="number" value={draft.chapter||''} min="1" max="999" required
          onChange={e=>change({chapter:Number(e.target.value)})}/></label>
      </div>
      <label>Title<input value={draft.title} placeholder="e.g. Reading days and dates" maxLength={140} required
        onChange={e=>change({title:e.target.value})}/></label>
      <label>Short description<textarea rows={2} maxLength={500} value={draft.summary}
        onChange={e=>change({summary:e.target.value})}/></label>
      <label>Study notes<textarea rows={12} maxLength={100000} value={draft.notes}
        aria-describedby="shelf-help" onChange={e=>change({notes:e.target.value})}/></label>
      <p id="shelf-help">Start a heading with <code># </code> followed by a space to build the contents list. Use <code>&gt; </code> for a tip. Separate Japanese, reading and meaning with <code> | </code> on one line.</p>
      <p>Attach either or both files, up to 20 MB each. For slides with diagrams, include a PDF export to preserve the layout.</p>
      {(['pdf','slides'] as const).map(slot=><div key={slot}>
        <label>{slot==='pdf'?'PDF document':'PowerPoint slides'}
          <input type="file" accept={slot==='pdf'?'.pdf':'.ppt,.pptx'}
            onChange={e=>setFiles({...files,[slot]:e.target.files?.[0]})}/></label>
        {draft[slot] && !files[slot] && <button type="button"
          onClick={()=>setFiles({...files,[slot]:files[slot]===null?undefined:null})}>
          {files[slot]===null?'Keep':'Remove'} current {extension(draft[slot])?.toUpperCase()}</button>}
      </div>)}
      <label className="shelf-publish"><input type="checkbox" checked={publishing} onChange={e=>setPublishing(e.target.checked)}/>
        Publish these notes and files publicly for anyone to read and download. I have permission to share them.</label>
      {existing?.published && !publishing && <p>Saving as a draft will remove this chapter from the public library.</p>}
      {message && <p role="alert">{message}</p>}
      <div className="shelf-tools">
        <button className="primary" type="submit">{busy?'Saving…':publishing?'Publish material':existing?.published?'Unpublish and save draft':'Save private draft'}</button>
        <button type="button" onClick={cancel}>Cancel</button>
      </div>
    </fieldset>
  </form>
}
