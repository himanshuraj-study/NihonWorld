export const levels = ['N5','N4','N3','N2','N1']
export const topics = ['Kanji','Grammar','Kana','Vocabulary','Reading','Listening','Conversation','Revision']
export const formats = ['Notes','PDF','PowerPoint']
export type Material = {
  id: string
  title: string
  summary: string
  level: string
  topic: string
  chapter: number
  notes: string
  pdf: string | null
  slides: string | null
  published: boolean
}

export function emptyMaterial(): Material {
  return {id:crypto.randomUUID(), level:'N5', topic:'Kanji', chapter:1, title:'', summary:'', notes:'', pdf:null, slides:null, published:false}
}

export function materialFormats(item: Material) {
  return formats.filter((_,i) => [item.notes.trim(),item.pdf,item.slides][i])
}

export function matchMaterial(item: Material, query: string, level: string, topic: string, format: string) {
  return (!level || item.level === level) && (!topic || item.topic === topic) &&
    (!format || materialFormats(item).includes(format)) &&
    [item.title,item.summary,item.topic,item.notes].join(' ').normalize('NFKC').toLowerCase()
      .includes(query.normalize('NFKC').toLowerCase().trim())
}

export function compareMaterials(a: Material,b: Material) {
  return levels.indexOf(a.level)-levels.indexOf(b.level) || topics.indexOf(a.topic)-topics.indexOf(b.topic) ||
    a.chapter-b.chapter || a.title.localeCompare(b.title)
}

export function courseKey(item:Material) {
  return item.level+' · '+item.topic
}

export function moveChapter(items:Material[], index:number, direction:1|-1) {
  const other = index + direction
  if (!items[index] || !items[other] || courseKey(items[index])!==courseKey(items[other])) return items
  const result = items.slice()
  result[index] = items[other]
  result[other] = items[index]
  return result
}

export function noteSections(text: string) {
  const sections: {title:string; body:string[]}[] = []
  for (const line of text.trim().split(/\r?\n/)) {
    const heading = /^#{1,3}\s+(.+)/.exec(line)
    if (heading) sections.push({title:heading[1],body:[]})
    else if (line.trim()) {
      if (!sections.length) sections.push({title:'Overview',body:[]})
      sections[sections.length-1].body.push(line)
    }
  }
  return sections
}

export const types = {
  pdf:'application/pdf', ppt:'application/vnd.ms-powerpoint',
  pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation',
}
export function extension(name:string) {
  return name.split('.').pop()?.toLowerCase()
}
export async function checkFile(file:File, slot:'pdf'|'slides') {
  const ext = extension(file.name)
  if (!file.size || file.size > 20*1024*1024) throw new Error('Choose a non-empty file up to 20 MB.')
  if (!(slot==='pdf' ? ext==='pdf' : ext==='ppt' || ext==='pptx')) throw new Error('Choose the correct file type for this attachment.')
  const header = new Uint8Array(await file.slice(0,8).arrayBuffer())
  const signature = ext==='pdf' ? [37,80,68,70,45] : ext==='pptx' ? [80,75,3,4] : [208,207,17,224,161,177,26,225]
  if (!signature.every((n,i)=>header[i]===n)) throw new Error('This file does not match its extension. Export it again.')
  return ext as keyof typeof types
}
