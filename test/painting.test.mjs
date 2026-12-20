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

test('First Light retains its editable panes and earlier palette IDs',async()=>{
  const example=starter()
  assert.equal(PALETTES[example.palette].name,'First Light')
  assert.equal(PALETTES[0].name,'Afterglow')
  assert.equal(PALETTES[11].name,'Fresco')
  assert.equal(PALETTES[12].name,'Blue Hour')
  assert.equal(PALETTES[12].ink[0],'#e8fdff')
  assert.equal(PALETTES[13].name,'First Light')
  assert.equal(PALETTES[13].ink[0],'#ffdae9')
  assert.equal(PALETTES[14].name,'Aurora')
  assert.equal(example.grid,23)
  assert.equal(example.softness,37)
  assert.equal(example.bloom,30)
  assert.equal(example.ops.filter(op=>op.box).length,34)
  assert.deepEqual(example.ops.filter(op=>op.kind==='frame'),[
    rectangle(23,4,10,9,9,3,.31,true),rectangle(23,10,4,9,9,1,.4,true)
  ])
  assert.ok(example.ops.every(op=>Number.isInteger(op.color)))
  assert.deepEqual(await readProject(projectBlob(example)),example)
  example.ops.length=0
  assert.ok(starter().ops.length)
  const blank=blankCanvas(example.palette)
  assert.ok(validate(blank))
  assert.equal(blank.grid,19)
  assert.equal(blank.ops.length,0)
})

test('the wash rises at about 35 degrees and the complete artwork leaves 60% white',()=>{
  const d=starter(), p=PALETTES[d.palette]
  assert.equal(BACKGROUNDS[d.background],'Solid')
  assert.equal(d.solid,'#ffffff')
  const size=4*d.grid, wash=paintLayer(d.ops,size,p,true), blocks=paintLayer(d.ops,d.grid,p)
  let colored=0, count=0, sumX=0, sumY=0, xx=0, yy=0, xy=0
  // Sample both layers over white before bloom and grain. Treat RGB 235+ as paper.
  for(let y=0;y<size;y++) for(let x=0;x<size;x++){
    const i=4*(y*size+x), j=4*(Math.floor(y/4)*d.grid+Math.floor(x/4))
    const background=c=>wash[i+c]+255*(1-wash[i+3])
    const channel=c=>blocks[j+c]+(1-blocks[j+3])*background(c)
    if(Math.min(channel(0),channel(1),channel(2))<235)colored++
    // The fixed foreground has its own orientation. Measure only the wash here.
    if(Math.min(background(0),background(1),background(2))>=235)continue
    const u=(x+.5)/size-.5, v=.5-(y+.5)/size
    count++
    sumX+=u;sumY+=v;xx+=u*u;yy+=v*v;xy+=u*v
  }
  assert.ok(Math.abs(colored/(size*size)-.4)<.02)
  assert.ok(Math.hypot(sumX,sumY)/count<.02)
  // Principal axis of the wash, with positive angles rising to the right.
  const angle=Math.atan2(2*(xy-sumX*sumY/count),xx-yy-(sumX**2-sumY**2)/count)*90/Math.PI
  assert.ok(Math.abs(angle-35)<2)
})
