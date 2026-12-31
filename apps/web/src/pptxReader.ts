import { strFromU8, unzipSync } from 'fflate'

// Only read slide text, in presentation order. Never render file markup or load external relationships.
export function slideText(bytes:Uint8Array) {
  let size = 0
  const docs = unzipSync(bytes, {filter(file) {
    if (!/^ppt\/(presentation\.xml|_rels\/presentation\.xml\.rels|slides\/slide\d+\.xml)$/.test(file.name)) return false
    size += file.originalSize
    if (size > 16*1024*1024) throw new Error('Large presentation')
    return true
  }})
  function parse(name:string) {
    const data = docs[name]
    if (!data) throw new Error('Missing slide data')
    const xml = strFromU8(data)
    if (/<!DOCTYPE/i.test(xml)) throw new Error('Unsupported document')
    const doc = new DOMParser().parseFromString(xml,'application/xml')
    if (doc.querySelector('parsererror')) throw new Error('Invalid document')
    return doc
  }
  const paths = new Map(Array.from(parse('ppt/_rels/presentation.xml.rels').getElementsByTagNameNS('*','Relationship'),
    rel => [rel.getAttribute('Id'),rel.getAttribute('Target')]))
  const slides = parse('ppt/presentation.xml').getElementsByTagNameNS('*','sldId')
  if (!slides.length || slides.length > 500) throw new Error('Unsupported slide count')
  return Array.from(slides, slide => {
    const id = Array.from(slide.attributes).find(a=>a.localName==='id' && a.namespaceURI)?.value
    const path = id && paths.get(id)
    if (!path || !/^(\/ppt\/)?slides\/slide\d+\.xml$/.test(path)) throw new Error('Missing slide')
    const doc = parse(path.startsWith('/') ? path.slice(1) : 'ppt/'+path)
    return Array.from(doc.getElementsByTagNameNS('*','p'),p=>
      Array.from(p.getElementsByTagNameNS('*','t'),t=>t.textContent).join('').trim()).filter(Boolean)
  })
}
