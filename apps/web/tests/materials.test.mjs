import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { unzipSync } from 'fflate'
import { checkFile, emptyMaterial, materialFormats, matchMaterial, noteSections, compareMaterials, courseKey, moveChapter } from '../src/materials.ts'

test('course order keeps draft identity, does not mutate source or cross a course boundary',()=>{
  const a = emptyMaterial()
  const b = {...emptyMaterial(),published:true,chapter:2}
  const items = [a,b]
  assert.equal(courseKey(a),'N5 · Kanji')
  assert.deepEqual(moveChapter(items,1,-1),[b,a])
  assert.deepEqual(moveChapter(items,0,1),[b,a])
  assert.deepEqual(items,[a,b])
  assert.equal(moveChapter(items,0,-1),items)
  assert.equal(moveChapter(items,1,1),items)
  for(const other of [{...b,level:'N4'},{...b,topic:'Grammar'}]){
    const mixed = [a,other]
    assert.equal(moveChapter(mixed,0,1),mixed)
  }
})

test('new entries start private and filters combine',()=>{
  const entry = {...emptyMaterial(),title:'Morning',notes:'朝',slides:'test.pptx'}
  assert.equal(entry.published,false)
  assert.deepEqual(materialFormats(entry),['Notes','PowerPoint'])
  assert.ok(matchMaterial(entry,' 朝 ','N5','Kanji','Notes'))
  assert.ok(matchMaterial(entry,'MORNING','','','PowerPoint'))
  assert.ok(!matchMaterial(entry,'','','','PDF'))
  assert.ok(!matchMaterial(entry,'朝','N4','',''))
  assert.ok(!matchMaterial(entry,'朝','','Grammar',''))
  assert.ok(compareMaterials({...entry,chapter:2},{...entry,chapter:10})<0)
})
test('contents preserve Japanese and separate heading levels and introductory lines',()=>{
  assert.deepEqual(noteSections('前書き\r\n# 一\n一 | いち | one\n\n## 二\n> two'),[
    {title:'Overview',body:['前書き']},{title:'一',body:['一 | いち | one']},{title:'二',body:['> two']},
  ])
})
test('reject empty, incorrect, oversized and mismatched files',async()=>{
  for(const file of [new File([],'test.pdf'),new File(['x'],'test.pdf'),new File(['%PDF-'],'test.html'),{size:20971521,name:'test.pdf'}]){
    await assert.rejects(()=>checkFile(file,'pdf'))
  }
  await assert.rejects(()=>checkFile(new File(['%PDF-'],'test.pdf'),'slides'))
})
test('sample references resolve to five PDFs and five complete editable decks',async()=>{
  const sql = readFileSync(new URL('../../../supabase/migrations/20261231000700_study_materials.sql',import.meta.url),'utf8')
  for(let i=1;i<=5;i++){
    for(const ext of ['pdf','pptx']){
      const name='n5-0'+i+'.'+ext
      assert.ok(sql.includes(name))
      const bytes=readFileSync(new URL('../public/materials/'+name,import.meta.url))
      assert.equal(await checkFile(new File([bytes],name),ext==='pdf'?'pdf':'slides'),ext)
      if(ext==='pptx'){
        const files=unzipSync(bytes)
        assert.equal(Object.keys(files).filter(path=>/^ppt\/slides\/slide\d+\.xml$/.test(path)).length,7)
      }
    }
  }
})
