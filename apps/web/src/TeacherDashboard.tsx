import { useEffect, useState } from 'react'
import { courseKey, matchMaterial, materialFormats, moveChapter, type Material } from './materials.ts'
import { loadReport, saveOrder, type Report } from './materialStore.ts'
import './teacher.css'

type Props = {
  items:Material[]
  course:string
  choose:(key:string)=>void
  preview:(id:string)=>void
  edit:(id?:string)=>void
  reordered:(ordered:Material[])=>void
  reload:()=>void
}

export default function TeacherDashboard({items,course,choose,preview,edit,reordered,reload}:Props) {
  const [days,setDays] = useState(7)
  const [refresh,setRefresh] = useState(0)
  const [report,setReport] = useState<Report>()
  const [failed,setFailed] = useState(false)
  const [query,setQuery] = useState('')
  const [filter,setFilter] = useState('')
  const [order,setOrder] = useState<Material[]>()
  const [saving,setSaving] = useState(false)
  const [error,setError] = useState('')
  const [notice,setNotice] = useState('')

  useEffect(()=>{
    let active=true
    loadReport(days).then(data=>{if(active)setReport(data)})
      .catch(()=>{if(active)setFailed(true)})
    return ()=>{active=false}
  },[days,refresh])

  const published = items.filter(item=>item.published).length
  const drafts = items.length-published
  const courses = [...new Set(items.map(courseKey))]
  const group = course && courses.includes(course) ? course : ''
  const outline = items.filter(item=>!group || courseKey(item)===group)
  const visible = order ?? outline.filter(item=>
    (!filter || item.published===(filter==='published')) && matchMaterial(item,query,'','',''))
  const changing = order?.some((item,i)=>item.id!==outline[i]?.id)
  const fallback = failed?'—':'…'

  function changeReport(n:number) {
    setDays(n)
    setRefresh(value=>value+1)
    setReport(undefined)
    setFailed(false)
  }
  function arrange() {
    setOrder(outline)
    setError('')
    setNotice('')
  }
  async function persist() {
    if (!order || saving) return
    setSaving(true)
    try {
      await saveOrder(order)
      reordered(order.map((item,i)=>({...item,chapter:i+1})))
      setOrder(undefined)
      setNotice('Chapter order saved for '+group+'.')
    } catch (e) {
      setError(e instanceof Error?e.message:'Could not save.')
    } finally {setSaving(false)}
  }

  return <div className="teacher">
    <section className="teacher-hero">
      <p className="eyebrow">Study Library · 先生</p>
      <h1>Teacher dashboard</h1>
      <p>{courses.length} {courses.length===1?'course':'courses'} · {published} published · {drafts} {drafts===1?'draft':'drafts'}</p>
      <button disabled={!!order} className="primary" onClick={()=>edit()}>＋ Add material</button>
    </section>
    <section aria-label="Library engagement" className="teacher-insights">
      <div className="shelf-tools">
        <h2>Student activity</h2>
        <div className="teacher-period">
          {[7,30].map(n=><button key={n} aria-pressed={days===n} onClick={()=>changeReport(n)}>{n} days</button>)}
        </div>
      </div>
      {failed && <div role="alert">Activity unavailable. <button onClick={()=>changeReport(days)}>Retry report</button></div>}
      <div className="teacher-totals" aria-live="polite">
        <div><strong>{report?.readers??fallback}</strong>Unique readers</div>
        <div><strong>{report?Object.keys(report.materials).length:fallback}</strong>Chapters opened</div>
        <div><strong>{report?.downloads??fallback}</strong>Learners who clicked download</div>
      </div>
      <p>Library totals for the last {days} days, including today (UTC). Each signed-in student counts once per measure. Guest visits and teacher previews are excluded.</p>
    </section>
    <div className="books-index">
      <h2>Course outlines</h2>
      {!order && group && outline.length>1 && outline.length<=999 &&
        <button onClick={arrange}>Arrange chapters</button>}
    </div>
    {order ? <div className="teacher-arrange">
      <h3>{group}</h3>
      <p>Move chapters up or down. Saving numbers every chapter in this course from 1, including drafts. Published chapters change order for students immediately.</p>
      <div className="teacher-actions">
        <button className="primary" disabled={!changing || saving || !!error} onClick={()=>void persist()}>{saving?'Saving…':'Save order'}</button>
        <button disabled={saving} onClick={()=>{setOrder(undefined);setError('');setNotice('')}}>Cancel</button>
      </div>
      {error && <div role="alert">{error} <button onClick={reload}>Reload library</button></div>}
    </div> : <div className="teacher-filters">
      <select aria-label="Course" value={group} onChange={e=>{choose(e.target.value);setNotice('')}}>
        <option value="">All courses</option>
        {courses.map(key=><option key={key}>{key}</option>)}
      </select>
      <select aria-label="Visibility" value={filter} onChange={e=>setFilter(e.target.value)}>
        <option value="">All materials</option>
        <option value="published">Published</option><option value="draft">Drafts</option>
      </select>
      <input type="search" placeholder="Search titles and notes" aria-label="Search titles and notes" value={query} onChange={e=>setQuery(e.target.value)}/>
    </div>}
    {notice && <p role="status">{notice}</p>}
    {!group && courses.length>0 && <p>Choose a course to arrange its chapters.</p>}
    {!visible.length && <p className="book-paper">{!items.length?'Add your first material to create an outline.':'No chapters match these filters.'}</p>}
    {visible.map((item,i)=>{
      const stats = report?.materials[item.id]
      const readers = stats?.readers??0
      return <div key={item.id}>
        {!group && (!i || courseKey(visible[i-1])!==courseKey(item)) && <h3 className="shelf-group">{courseKey(item)}</h3>}
        <article className="teacher-row">
          <span className="shelf-spine"><small>CH</small>{String(order?i+1:item.chapter).padStart(2,'0')}</span>
          <div>
            <small className="teacher-status" data-public={item.published}>{item.published?'Published':'Private draft'}</small>
            <h3>{item.title}</h3>
            <p>{materialFormats(item).join(' · ')}</p>
          </div>
          {!order && <details>
            <summary>{report?readers:fallback} {readers===1?'reader':'readers'}</summary>
            {report && <dl>{([['notes','Notes'],['pdf','PDF'],['slides','PowerPoint'],['downloads','Clicked download']] as const).map(([key,label])=>
              <div key={key}><dt>{label}</dt><dd>{stats?.[key]??0}</dd></div>)}</dl>}
          </details>}
          <div className="teacher-actions">
            {order ? ([-1,1] as const).map(d=><button key={d} disabled={saving || !!error || !order[i+d]}
              aria-label={'Move '+item.title+(d===1?' down':' up')} onClick={()=>{
                setOrder(moveChapter(order,i,d))
                setNotice(item.title+' moved to chapter '+(i+d+1)+'.')
              }}>{d===1?'↓':'↑'}</button>) :
              <><button onClick={()=>preview(item.id)}>Preview</button><button onClick={()=>edit(item.id)}>Edit</button></>}
          </div>
        </article>
      </div>
    })}
  </div>
}
