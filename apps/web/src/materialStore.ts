import { supabase } from './auth.ts'
import { checkFile, compareMaterials, types, type Material } from './materials.ts'

function client() {
  if (!supabase) throw new Error('Library is offline')
  return supabase
}
const bucket = () => client().storage.from('study-materials')

export type Activity = 'notes'|'pdf'|'slides'|'download_pdf'|'download_slides'
export type Reach = { readers:number; downloads:number; notes:number; pdf:number; slides:number }
export type Report = Pick<Reach,'readers'|'downloads'> & {materials:Record<string,Reach>}

export function recordActivity(resource:string|undefined, activity:Activity) {
  if (!resource || !supabase) return
  // Reading and downloading always work independently of reporting.
  void supabase.rpc('record_material_activity',{resource,activity}).then(()=>{},()=>{})
}

export async function loadReport(days:number):Promise<Report> {
  const {data,error} = await client().rpc('teacher_report',{days})
  if (error || !data) throw new Error('Report unavailable')
  return data
}

export async function saveOrder(items:Material[]) {
  const {error} = await client().rpc('save_material_order',{
    course_level:items[0].level, subject:items[0].topic,
    ids:items.map(item=>item.id), previous:items.map(item=>item.chapter),
  })
  if (error) throw new Error(error.code==='40001' ? 'The outline has changed. Reload the library before reordering.' :
    'Could not confirm the new order. Reload the library to check the saved chapters.')
}
export type Attachments = Partial<Record<'pdf'|'slides',File | null>>

export async function loadMaterials(owner:string|null) {
  const db = client()
  const status = owner ? await db.from('material_editors').select('user_id').eq('user_id',owner).maybeSingle() : null
  if (status?.error) throw status.error
  const editor = !!status?.data
  const rows:Material[] = []
  for (;;) {
    const {data,error} = await db.from('study_materials').select('*').order('id').range(rows.length,rows.length+99)
    if (error) throw error
    rows.push(...data)
    if (data.length<100) break
  }
  return {editor,items:rows.filter(row=>editor || row.published).sort(compareMaterials)}
}

export async function getFile(path:string) {
  if (/^n5-0[1-5]\.(pdf|pptx)$/.test(path)) {
    const response = await fetch('/materials/'+path)
    if (!response.ok || response.headers.get('content-type')?.includes('text/html')) throw new Error('Sample unavailable')
    return response.blob()
  }
  const {data,error} = await bucket().download(path)
  if (error || !data) throw new Error('Attachment unavailable')
  return data
}

export async function saveMaterial(item:Material, files:Attachments, isNew:boolean) {
  const updated = {...item, title:item.title.trim(), summary:item.summary.trim(), notes:item.notes.trim()}
  const added:string[] = []
  const removed:string[] = []
  try {
    for (const slot of ['pdf','slides'] as const) {
      const file = files[slot]
      if (file===undefined) continue
      if (item[slot] && !item[slot].startsWith('n5-')) removed.push(item[slot])
      updated[slot] = null
      if (!file) continue
      const ext = await checkFile(file,slot)
      const name = crypto.randomUUID()+'.'+ext
      const {error} = await bucket().upload(name,file,{contentType:types[ext],cacheControl:'0'})
      if (error) throw error
      added.push(name)
      updated[slot]=name
    }
  } catch (error) {
    if (added.length) await bucket().remove(added)
    throw error
  }
  const table = client().from('study_materials')
  const {data,error} = await (isNew ? table.insert(updated) : table.update(updated).eq('id',item.id)).select().single()
  if (error) {
    // A disconnected client may not know if the transaction committed.
    if (added.length && error.code) await bucket().remove(added)
    throw error
  }
  if (removed.length) await bucket().remove(removed).catch(()=>null)
  return data as Material
}
