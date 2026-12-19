import test from 'node:test'
import assert from 'node:assert/strict'
import {BACKGROUNDS,coverage,paintLayer,PALETTES,starter,blankCanvas,remix,rectangle,validate} from '../dist/painting.js'
import {readProject,projectBlob} from '../dist/storage.js'

const n=19, pal=PALETTES[0]
const stroke=(kind,pts,opts={})=>({kind,pts,radius:2.5/n,opacity:.85,color:2,seed:12345,...opts})
const alpha=a=>a.filter((_,i)=>i%4===3)
test('a fine dab has one center cell, including at the canvas border',()=>{
  for(const pos of [0,.1,.19,.5,.99,1]){
    const mask=coverage(stroke('brush',[pos,pos],{radius:.5/n}),n)
    assert.equal(mask.reduce((s,x)=>s+x,0),1)
  }
})
test('a fast fine stroke connects every cell with even opacity',()=>{
  const drag=stroke('brush',[0,.5,1,.5],{radius:.5/n})
  const m=coverage(drag,n)
  assert.ok(m.slice(9*n,10*n).every(x=>x===1))
  const repeated={...drag,pts:[0,.5,.12,.5,.3,.5,.87,.5,1,.5,.5,.5,1,.5]}
  assert.deepEqual(coverage(repeated,n),m)
})
test('round brush has a lighter rim and repeated passes accumulate',()=>{
  const op=stroke('brush',[.5,.5]),m=coverage(op,n),i=9*n+9
  assert.equal(m[i],1);assert.ok(m[i+2]>0&&m[i+2]<1);assert.equal(m[i+3],0)
  const once=alpha(paintLayer([op],n,pal)),twice=alpha(paintLayer([op,op],n,pal))
  assert.ok(twice[i]>once[i]&&twice[i]<1)
})
test('recolor preserves coverage and custom colors remain fixed',()=>{
  const a=stroke('brush',[.1,.1,.9,.9],{multi:true})
  const x=paintLayer([a],n,pal),y=paintLayer([a],n,PALETTES[4])
  assert.deepEqual(x,paintLayer([a],n,pal))
  assert.notDeepEqual(x,y);assert.deepEqual(alpha(x),alpha(y))
  const b=stroke('brush',[.5,.5],{color:'#6395ad'})
  assert.deepEqual(paintLayer([b],n,pal),paintLayer([b],n,PALETTES[4]))
})
test('frame has a hollow interior and scales between odd grids',()=>{
  const frame=rectangle(n,2,2,15,15,2,.5,true)
  for(let grid=9;grid<=25;grid+=2){
    const m=coverage(frame,grid)
    assert.ok(m.some(v=>v===1))
    assert.equal(m[Math.floor(grid*grid/2)],0)
    assert.equal(coverage({...frame,kind:'rect'},grid)[Math.floor(grid*grid/2)],1)
  }
})
test('block and wash erasers operate independently',()=>{
  const ops=[stroke('brush',[.5,.5]),stroke('wash',[.5,.5])]
  const top=paintLayer(ops,n,pal),under=paintLayer(ops,n,pal,true)
  ops.push(stroke('erase',[.5,.5],{opacity:1}))
  assert.deepEqual(paintLayer(ops,n,pal,true),under)
  assert.notDeepEqual(paintLayer(ops,n,pal),top)
  ops.push(stroke('unwash',[.5,.5],{opacity:1}))
  assert.equal(alpha(paintLayer(ops,n,pal,true))[180],0)
  assert.equal(alpha(paintLayer(ops,n,pal))[180],0)
})
test('progressive coverage is identical to full replay for long paths',()=>{
  for(const kind of ['wash','unwash','brush','erase']){
    const op=stroke(kind,[]),progress={}
    for(let i=0;i<500;i++){
      op.pts.push(.5+.48*Math.cos(i*.05),.5+.47*Math.sin(i*.04))
      coverage(op,kind.endsWith('wash')?100:n,progress)
    }
    assert.deepEqual(progress.mask,coverage(op,progress.n))
  }
})
test('remixes are repeatable, varied and within bounds for all grid sizes',()=>{
  for(let grid=9;grid<=25;grid+=2){
    const doc={...starter(),grid}
    const variations=new Set()
    for(let i=1;i<=100;i++){
      const a=remix(doc,i)
      assert.ok(validate(a));assert.deepEqual(a,remix(doc,i))
      variations.add(JSON.stringify(a.ops))
    }
    assert.ok(variations.size>=75)
  }
})
test('project serialization and import preserve every editable mark and effect',async()=>{
  const d=starter()
  d.ops.push(stroke('wash',[.3,.6,.75,.45]),stroke('brush',[.5,.7],{multi:true}),stroke('erase',[.3,.2]),rectangle(n,1,1,10,11,'#AB34ef',.43,true))
  const f=await readProject(projectBlob(d))
  assert.deepEqual(f,d)
  for(const w of [true,false])assert.deepEqual(paintLayer(f.ops,n,pal,w),paintLayer(d.ops,n,pal,w))
  await assert.rejects(()=>readProject(projectBlob({...d,grid:200})))
  await assert.rejects(()=>readProject(projectBlob({...d,ops:[{kind:'invalid'}]})))
  await assert.rejects(()=>readProject(new Blob(['broken JSON'])))
})

test('First Light loads as fresh editable geometry without changing earlier palette IDs',async()=>{
  const example=starter()
  assert.equal(PALETTES[example.palette].name,'First Light')
  assert.equal(PALETTES[0].name,'Afterglow')
  assert.equal(PALETTES[11].name,'Fresco')
  assert.equal(PALETTES[12].name,'Blue Hour')
  assert.equal(PALETTES[12].ink[0],'#e8fdff')
  assert.equal(example.grid,23)
  assert.ok(example.ops.some(op=>op.kind==='frame'))
  assert.ok(example.ops.every(op=>Number.isInteger(op.color)))
  assert.deepEqual(await readProject(projectBlob(example)),example)
  example.ops.length=0
  assert.ok(starter().ops.length)
  const blank=blankCanvas(example.palette)
  assert.ok(validate(blank))
  assert.equal(blank.grid,19)
  assert.equal(blank.ops.length,0)
})

test('the starter has white margins and separate cool and blush washes',()=>{
  const d=starter(), p=PALETTES[d.palette]
  assert.equal(BACKGROUNDS[d.background],'Solid')
  assert.equal(d.solid,'#ffffff')
  const washes=d.ops.filter(op=>op.kind==='wash')
  assert.deepEqual(washes.map(op=>p.ink[op.color]),['#8fe3f5','#8abaff','#8d74ff','#ffdae9'])
  for(const wash of washes) {
    assert.ok(wash.pts.every(x=>x>wash.radius && x<1-wash.radius))
  }
})
