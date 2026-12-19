import {PALETTES,BACKGROUNDS,resolve,starter,remix,newSeed,validate,clamp,defaults,rectangle,hexRGB} from './painting.js'
import {Renderer,backdrop} from './render.js'
import {restore,persist,download,projectBlob,readProject} from './storage.js'
import {initIcons,icon} from './icons.js'
const $ = id => document.getElementById(id)
const $$ = s=>[...document.querySelectorAll(s)]
const on = (id,fn)=>$(id).addEventListener('click',fn)
const canvas=$('canvas'), art=$('artwork'), viewport=$('viewport'), cursor=$('cursor')
const renderer=new Renderer()
const past=[],future=[]
const names={brush:'Brush',wash:'Wash',erase:'Eraser',rect:'Rectangle',hand:'Pan',picker:'Eyedropper'}
let doc=starter(), ready=false, color=2, tool='brush', prevTool='brush',multi=false, frame=false, washErase=false
let brushDefaults=()=>({brush:{radius:2.5,opacity:85},wash:{radius:5,opacity:55},erase:{radius:2,opacity:100},rect:{opacity:70}})
let brush=brushDefaults()
let preview=null, active=null, shift=false, holding=false, showGrid=false, pending=false
let zoom=1, panX=0,panY=0, side=1
let lastSave=0, messageTimer, effectStart=null, tipTimer, tipEl
const narrow=window.matchMedia('(max-width:940px), (max-aspect-ratio:4/5)')
initIcons()
function notice(message,ms=2200){
  clearTimeout(messageTimer);$('notice').hidden=false;$('notice').textContent=message
  messageTimer=setTimeout(()=>$('notice').hidden=true,ms)
}
async function save() {
  const id=++lastSave
  try {
    await persist(doc)
    if(id===lastSave){
      $('saved').innerHTML=icon('saved')
      $('saved').dataset.tip='Saved in this browser'
      $('saved').setAttribute('aria-label','Saved in this browser')
    }
  } catch {
    $('saved').textContent='!'
    $('saved').dataset.tip='Autosave unavailable. Download a project copy.'
    $('saved').setAttribute('aria-label','Autosave unavailable')
    if(id===1)notice('Autosave unavailable. Export a project file to keep your work.',4500)
  }
}
function refresh() {
  $('undo').disabled=!past.length;$('redo').disabled=!future.length
  $('title').textContent=doc.name
  document.title=doc.name==='Untitled'?'Blox — Color studio':doc.name+' — Blox'
  $('gridSize').value=String(doc.grid)
  $('guide').style.backgroundSize=100/doc.grid+'% '+100/doc.grid+'%'
  $('paletteName').textContent=PALETTES[doc.palette].name
  $('backgroundName').textContent=BACKGROUNDS[doc.background]
  backdrop($('mini').getContext('2d'),96,doc)
  showColors()
  for(const name of Object.keys(defaults)) setSlider(name,doc[name])
  render()
}
function commit(next,before=doc) {
  if(!ready || next===before)return
  past.push(before);future.length=0
  doc=next;refresh();save()
}
function history(redo=false) {
  if(active)return
  const [from,to]=redo?[future,past]:[past,future]
  if(!from.length)return
  to.push(doc);doc=from.pop();refresh();save()
}
function render() {
  if(pending)return
  pending=true
  requestAnimationFrame(()=>{
    pending=false
    const size=clamp(Math.round(side*Math.min(zoom,1.6)*Math.min(2,window.devicePixelRatio||1)),250,1800)
    renderer.render(canvas,doc,size,preview)
  })
}
function layout() {
  side=Math.max(1,Math.floor(Math.min(viewport.clientHeight,viewport.clientWidth)))
  art.style.width=art.style.height=side*zoom+'px'
  const limit=Math.max(0,side*(zoom-.42)/2)
  panX=clamp(panX,-limit,limit);panY=clamp(panY,-limit,limit)
  art.style.transform='translate('+panX+'px,'+panY+'px)'
  $('zoomValue').textContent=Math.round(zoom*100)+'%'
  $('zoomOut').disabled=zoom<=.25;$('zoomIn').disabled=zoom>=4
  render()
}
function changeZoom(z,clientX,clientY) {
  const next=clamp(z,.25,4), ratio=next/zoom, b=viewport.getBoundingClientRect()
  const x=clientX===undefined?0:clientX-b.left-b.width*.5,y=clientY===undefined?0:clientY-b.top-b.height*.5
  panX=x-(x-panX)*ratio;panY=y-(y-panY)*ratio
  zoom=next;cursor.hidden=true;layout()
}
function resetZoom(){panX=panY=0;changeZoom(1)}
function zoomStep(dir) {
  const levels=[.25,.5,.75,1,1.25,1.5,1.75,2,2.5,3,4]
  changeZoom(dir>0?levels.find(x=>x>zoom+.001)||4:levels.reverse().find(x=>x<zoom-.001)||.25)
}
new ResizeObserver(layout).observe(viewport)
on('zoomIn',()=>zoomStep(1));on('zoomOut',()=>zoomStep(-1))
on('fit',resetZoom);on('zoomValue',resetZoom)
$('workspace').addEventListener('wheel',e=>{
  if(e.target.closest('button')||active)return
  e.preventDefault()
  if(e.ctrlKey||e.metaKey)changeZoom(Math.round(zoom*Math.exp(-e.deltaY*.01)*100)/100,e.clientX,e.clientY)
  else if(zoom>1||tool==='hand'){panX-=e.deltaX;panY-=e.deltaY;layout()}
},{passive:false})
on('undo',()=>history());on('redo',()=>history(true))
on('clear',()=>{if(doc.ops.length){commit({...doc,ops:[]});notice('Canvas cleared · Undo to restore')}})
on('remix',()=>{commit(remix(doc));resetZoom()})
on('recolor',()=>commit({...doc,palette:(doc.palette+1+Math.floor(Math.random()*(PALETTES.length-1)))%PALETTES.length}))
on('resetEffects',()=>{if(Object.keys(defaults).some(k=>defaults[k]!==doc[k]))commit({...doc,...defaults})})
on('resetBrush',()=>{brush[tool]=brushDefaults()[tool];if(tool==='brush')multi=false;if(tool==='rect')frame=false;if(tool==='erase')washErase=false;toolPanel()})
for(let i=9;i<=25;i+=2)$('gridSize').add(new Option(i+' × '+i,i))
$('gridSize').onchange=e=>commit({...doc,grid:Number(e.target.value)})
on('toggleGrid',()=>{
  showGrid=!showGrid;$('guide').hidden=!showGrid
  $('toggleGrid').setAttribute('aria-pressed',showGrid)
  $('toggleGrid').dataset.tip=(showGrid?'Hide':'Show')+' grid · G'
  $('toggleGrid').setAttribute('aria-label',(showGrid?'Hide':'Show')+' grid')
})
function tray(open) {
  $('scrim').hidden=!open;$('sidebar').classList.toggle('open',open)
  $('mobileSettings').setAttribute('aria-expanded',open)
}
on('mobileSettings',()=>tray(true))
on('scrim',()=>tray(false));on('closeTray',()=>tray(false))
narrow.addEventListener('change',()=>tray(false))
function showColors() {
  const p=PALETTES[doc.palette], wrap=$('swatches')
  wrap.replaceChildren();$('quickColors').replaceChildren()
  for(let i=0;i<=6;i++) {
    const b=document.createElement('button'), custom=i===6
    const chosen=custom?typeof color==='string':color===i
    b.className='swatch'+(custom?' custom':'')
    b.setAttribute('aria-pressed',chosen)
    b.dataset.tip=custom?'Custom color':p.ink[i].toUpperCase()+' · '+(i+1)
    b.setAttribute('aria-label',custom?'Custom color':'Paint '+p.ink[i])
    if(!custom)b.style.setProperty('--color',p.ink[i])
    else if(chosen)b.style.setProperty('--sample',color)
    else b.innerHTML=icon('plus')
    b.onclick=()=>{
      if(custom)colorDialog(false)
      else chooseColor(i)
    }
    wrap.appendChild(b)
    const q=b.cloneNode(true);q.onclick=b.onclick;$('quickColors').append(q)
  }
}
function chooseColor(v){
  color=v
  if(['hand','picker','erase'].includes(tool))selectTool('brush')
  showColors()
}
const labels={radius:'Radius',opacity:'Opacity',softness:'Edge softness',bloom:'Bloom',grain:'Grain'}
function setSlider(k,value) {
  const el=$(k), number=$(k+'Number')
  if(!el)return
  el.value=value
  el.style.setProperty('--p',(100*(value-el.min)/(el.max-el.min))+'%')
  number.value=String(value)
  number.style.width=Math.max(1,String(value).length)+'.1ch'
  el.setAttribute('aria-valuetext',value+(k==='radius'?' cells':'%'))
  if(k==='radius') {
    $('quickSlider').value=value
    $('quickSlider').style.setProperty('--p',el.style.getPropertyValue('--p'))
    $('quickValue').textContent=value
  }
}
function slider(parent,k,value) {
  const radius=k==='radius',fx=k in defaults
  const box=document.createElement('div')
  box.className='slider'
  box.innerHTML='<div class="row"><label for="'+k+'">'+labels[k]+'</label><span class="value"><input class="numeric" id="'+k+'Number" inputmode="decimal" autocomplete="off" aria-label="'+labels[k]+' value">'+(radius?'':'%')+'</span></div><input type="range" class="range" id="'+k+'" min="'+(radius?.5:k==='opacity'?1:0)+'" max="'+(radius?9:100)+'" step="'+(radius?.5:1)+'">'
  $(parent).appendChild(box)
  const input=$(k),number=$(k+'Number')
  function update(v){
    if(fx) {
      if(!effectStart)effectStart=doc
      doc={...doc,[k]:v};render()
    }else brush[tool][k]=v
    setSlider(k,v)
  }
  function finish(){
    if(fx&&effectStart) {
      const start=effectStart;effectStart=null
      if(start[k]!==doc[k])commit(doc,start)
    }
  }
  input.oninput=()=>update(+input.value);input.onchange=finish
  number.onfocus=()=>number.select()
  number.onkeydown=e=>{
    if(e.key==='Enter'){number.blur();e.preventDefault()}
    if(e.key==='Escape'){number.value=input.value;number.blur()}
  }
  number.onblur=()=>{
    if(number.value.trim()&&Number.isFinite(+number.value))input.value=number.value
    update(+input.value);finish()
  }
  setSlider(k,value)
}
function toolPanel(){
  $('toolTitle').textContent=names[tool]
  const modes=$('modes'),sliders=$('brushSliders'),note=$('toolNote')
  sliders.replaceChildren();modes.replaceChildren()
  $('quickRadius').hidden=!brush[tool]?.radius
  const pairs={
    brush:[['single','Single'],['palette','Palette']],
    rect:[['fill','Filled'],['rect','Frame']],
    erase:[['grid','Blocks'],['wash','Wash']]
  }
  modes.hidden=!pairs[tool]
  if(pairs[tool]) {
    const second=tool==='brush'?multi:tool==='rect'?frame:washErase
    pairs[tool].forEach(([symbol,label],i)=>{
      const b=document.createElement('button')
      b.innerHTML=icon(symbol)+label;b.setAttribute('aria-pressed',i===Number(second))
      b.onclick=()=>{
        if(tool==='brush')multi=!!i
        if(tool==='rect')frame=!!i
        if(tool==='erase')washErase=!!i
        toolPanel()
      }
      modes.appendChild(b)
    })
  }
  const notes={picker:'Pick a color from the artwork to paint with it.',hand:'Drag to move the canvas. Use the controls below it to zoom.',wash:'Paint soft color behind the blocks.'}
  note.hidden=!notes[tool];note.textContent=notes[tool]||''
  $('resetBrush').hidden=!brush[tool]
  if(brush[tool]) for(const [k,v] of Object.entries(brush[tool]))slider('brushSliders',k,v)
}
$('quickSlider').oninput=()=>{
  if(brush[tool]?.radius) {
    brush[tool].radius=+$('quickSlider').value;setSlider('radius',brush[tool].radius)
  }
}
function selectTool(next) {
  if(active)return
  if(next==='erase'&&tool!=='erase')washErase=tool==='wash'
  if(!['picker','hand'].includes(tool))prevTool=tool
  tool=next
  $$('.tool').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===tool))
  art.classList.toggle('pan',tool==='hand'||holding)
  art.classList.toggle('shapes',tool==='rect'||tool==='picker')
  cursor.hidden=true
  toolPanel()
}
$$('.tool').forEach(btn=>btn.onclick=()=>selectTool(btn.dataset.tool))
Object.entries(defaults).forEach(([k,v])=>slider('effectsSliders',k,v))
selectTool('brush')

function point(e){
  const b=canvas.getBoundingClientRect()
  return [clamp((e.clientX-b.left)/b.width),clamp((e.clientY-b.top)/b.height)]
}
function footprint(e){
  if(e.pointerType==='touch'||holding||!['brush','erase','wash'].includes(tool)){cursor.hidden=true;return}
  const [x,y]=point(e)
  cursor.hidden=false
  cursor.style.width=cursor.style.height=(brush[tool].radius*2/doc.grid*100)+'%'
  cursor.style.left=(x*100)+'%';cursor.style.top=(y*100)+'%'
}
function sample(x,y) {
  const n=canvas.width
  const d=canvas.getContext('2d').getImageData(Math.min(n-1,Math.floor(x*n)),Math.min(n-1,Math.floor(y*n)),1,1).data
  selectTool(['rect','brush','wash'].includes(prevTool)?prevTool:'brush')
  chooseColor('#'+Array.from(d.slice(0,3),v=>v.toString(16).padStart(2,'0')).join(''))
}
function drawTo(e) {
  const [x,y]=point(e),n=doc.grid
  if(active.kind==='pan'){
    panX=active.panX+(e.clientX-active.x);panY=active.panY+(e.clientY-active.y);layout()
  } else if(active.kind==='rect'){
    const X=Math.min(Math.floor(x*n),n-1),Y=Math.min(Math.floor(y*n),n-1)
    const x0=active.x,y0=active.y
    let w=Math.abs(X-x0)+1,h=Math.abs(Y-y0)+1
    if(e.shiftKey||shift) w=h=Math.min(Math.max(w,h),X<x0?x0+1:n-x0,Y<y0?y0+1:n-y0)
    preview=rectangle(n,X<x0?x0-w+1:x0,Y<y0?y0-h+1:y0,w,h,color,brush.rect.opacity/100,frame)
  }else{
    const pts=preview.pts
    if(pts.length && Math.hypot(pts.at(-2)-x,pts.at(-1)-y)<.0015)return
    pts.push(x,y)
  }
  render()
}
canvas.onpointerdown=e=>{
  if(!ready||active||e.button===2)return
  e.preventDefault()
  if(document.activeElement instanceof HTMLElement)document.activeElement.blur()
  const [x,y]=point(e), n=doc.grid
  if(tool==='picker'||e.altKey){if(e.altKey)prevTool=tool;sample(x,y);return}
  canvas.setPointerCapture(e.pointerId)
  active={id:e.pointerId,kind:tool}
  if(holding||tool==='hand'||e.button===1){
    Object.assign(active,{kind:'pan',panX,panY,x:e.clientX,y:e.clientY});art.classList.add('grabbing')
  }else if(tool==='rect'){
    active.x=Math.min(n-1,Math.floor(x*n));active.y=Math.min(n-1,Math.floor(y*n))
  }else{
    preview={kind:tool==='erase'&&washErase?'unwash':tool,radius:brush[tool].radius/n,
      color,opacity:brush[tool].opacity/100,pts:[],multi:tool==='brush'&&multi,seed:newSeed()}
  }
  drawTo(e);footprint(e)
}
canvas.onpointermove=e=>{
  if(active&&active.id!==e.pointerId)return
  footprint(e)
  if(active){
    const events=e.getCoalescedEvents?.()
    if(events?.length && preview?.pts)events.forEach(drawTo)
    else drawTo(e)
  }
}
function endStroke(e,cancel=false){
  if(!active||active.id!==e.pointerId)return
  if(!cancel)drawTo(e)
  const op=preview
  preview=null;active=null;art.classList.remove('grabbing')
  if(op&&!cancel)commit({...doc,ops:doc.ops.concat(op)})
  else render()
  if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId)
  if(e.pointerType==='touch')cursor.hidden=true
}
canvas.onpointerup=e=>endStroke(e)
canvas.onpointercancel=canvas.onlostpointercapture=e=>endStroke(e,true)
canvas.onpointerleave=()=>cursor.hidden=true
canvas.oncontextmenu=e=>e.preventDefault()
async function initialize(){
  try {
    const existing=await restore()
    if(existing && validate(existing))doc=existing
    else if(existing)notice('The saved project could not be loaded.')
  } catch {notice('Autosave is unavailable in this browser.')}
  ready=true;layout();refresh()
}
initialize()

const pop=$('popover'),dialog=$('dialog')
let popAnchor
function closePop() {
  if(pop.matches(':popover-open'))pop.hidePopover()
  popAnchor?.setAttribute('aria-expanded','false')
  popAnchor=null
}
pop.addEventListener('beforetoggle',e=>{if(e.newState==='closed')popAnchor?.setAttribute('aria-expanded','false')})
function menu(anchor,build,align='right') {
  if(pop.matches(':popover-open') && popAnchor===anchor){closePop();return}
  closePop();pop.replaceChildren()
  popAnchor=anchor;anchor.setAttribute('aria-expanded','true')
  pop.style.width=anchor.id==='project'?'221px':anchor.id==='background'?'232px':'268px'
  function item(name,action,symbol,meta) {
    const b=document.createElement('button');b.className='menuItem'
    if(symbol)b.innerHTML=icon(symbol)
    b.append(document.createTextNode(name))
    if(meta){const hint=document.createElement('span');hint.className='meta';hint.textContent=meta;b.append(hint)}
    b.onclick=()=>{closePop();action()}
    pop.append(b)
    return b
  }
  build(item)
  pop.showPopover()
  const bounds=anchor.getBoundingClientRect()
  const x=align==='left'?bounds.left:bounds.right-pop.offsetWidth
  pop.style.left=clamp(x,8,innerWidth-pop.offsetWidth-8)+'px'
  const y=bounds.bottom+6+pop.offsetHeight<innerHeight?bounds.bottom+6:bounds.top-6-pop.offsetHeight
  pop.style.top=clamp(y,8,innerHeight-pop.offsetHeight-8)+'px'
  pop.querySelector('button')?.focus({preventScroll:true})
}
window.addEventListener('resize',closePop)
$('sidebar').addEventListener('scroll',closePop)
pop.addEventListener('keydown',e=>{
  const items=[...pop.querySelectorAll('button')]
  if(e.key==='ArrowUp'||e.key==='ArrowDown') {
    e.preventDefault()
    items[(items.indexOf(document.activeElement)+(e.key==='ArrowUp'?-1:1)+items.length)%items.length].focus()
  }
})
on('palette',()=>menu($('palette'),item=>{
  PALETTES.forEach((p,index)=>{
    const b=item(p.name,()=>{if(doc.palette!==index)commit({...doc,palette:index})})
    b.classList.add('paletteItem')
    b.setAttribute('role','menuitemradio');b.setAttribute('aria-checked',index===doc.palette)
    b.insertAdjacentHTML('beforeend','<span class="strip">'+p.ink.map(col=>'<b style="background:'+col+'"></b>').join('')+'</span>')
  })
}))
on('background',()=>menu($('background'),item=>{
  BACKGROUNDS.forEach((name,index)=>{
    const b=item(name,()=>{if(doc.background!==index)commit({...doc,background:index})})
    const sample=document.createElement('canvas');sample.width=sample.height=64
    backdrop(sample.getContext('2d'),64,{...doc,background:index});b.prepend(sample)
    if(index===doc.background)b.insertAdjacentHTML('beforeend','<span>'+icon('check')+'</span>')
  })
  pop.append(document.createElement('hr'))
  item('Custom solid color',()=>colorDialog(true),'picker')
}))
function modal(title,content) {
  closePop()
  $('dialogContent').innerHTML='<div class="row"><h2 id="dialogTitle">'+title+'</h2><button class="square" id="dismiss" aria-label="Close">'+icon('close')+'</button></div>'+content
  dialog.setAttribute('aria-labelledby','dialogTitle')
  on('dismiss',()=>dialog.close())
  dialog.showModal()
}
dialog.onclick=e=>{if(e.target===dialog){
  const b=dialog.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
}}
function formActions(submit) {
  return '<div class="row"><button id="cancel" type="button" class="action">Cancel</button><button type="submit" class="action primary">'+submit+'</button></div>'
}
function rename() {
  modal('Rename project','<form id="nameForm"><input id="newName" class="text" aria-label="Project name" maxlength="80" required>'+formActions('Rename')+'</form>')
  const input=$('newName')
  input.value=doc.name;input.select()
  on('cancel',()=>dialog.close())
  $('nameForm').onsubmit=e=>{
    e.preventDefault()
    const name=input.value.trim()
    if(!name)return
    dialog.close()
    if(name!==doc.name)commit({...doc,name})
  }
}
function colorDialog(background) {
  modal(background?'Background color':'Custom color',
    '<form id="colorForm"><div class="sv"><canvas class="spectrum" id="spectrum" width="640" height="336" aria-label="Saturation and brightness"></canvas><span id="colorDot"></span></div>'+
    '<input type="range" min="0" max="360" class="range" id="hue" aria-label="Hue"><div class="colorFields"><span id="sample"></span>'+
    '<input class="text" id="hex" aria-label="Hex color" pattern="#?[0-9a-fA-F]{6}" maxlength="7" required autocomplete="off"></div>'+formActions('Use color')+'</form>')
  const field=$('spectrum'), ctx=field.getContext('2d'),hue=$('hue'),hex=$('hex')
  let h=0,s=1,v=1
  const hsvToHex=()=>{
    let c=v*s
    const rgb=[5,3,1].map(n=>{
      const k=(n+h/60)%6
      return v-c*Math.max(0,Math.min(k,4-k,1))
    })
    return '#'+rgb.map(x=>Math.round(255*x).toString(16).padStart(2,'0')).join('')
  }
  function drawSV() {
    const w=field.width,y=field.height
    ctx.fillStyle='hsl('+h+' 100% 50%)';ctx.fillRect(0,0,w,y)
    const sat=ctx.createLinearGradient(0,0,w,0),val=ctx.createLinearGradient(0,0,0,y)
    sat.addColorStop(0,'#fff');sat.addColorStop(1,'#fff0')
    val.addColorStop(0,'#0000');val.addColorStop(1,'#000')
    for(const g of [sat,val]){ctx.fillStyle=g;ctx.fillRect(0,0,w,y)}
    $('colorDot').style.left=s*100+'%';$('colorDot').style.top=(1-v)*100+'%'
    $('sample').style.background=hsvToHex()
  }
  function set(hexValue){
    const [r,g,b]=hexRGB(hexValue).map(n=>n/255),max=Math.max(r,g,b), diff=max-Math.min(r,g,b)
    v=max;s=max?diff/max:0
    h=!diff?0:60*((max===r?(g-b)/diff:max===g?(b-r)/diff+2:(r-g)/diff+4)+6)%360
    hue.value=h;drawSV()
  }
  hex.value=(background?doc.solid:resolve(color,PALETTES[doc.palette])).toUpperCase()
  set(hex.value)
  hue.oninput=()=>{h=+hue.value;drawSV();hex.value=hsvToHex().toUpperCase()}
  hex.oninput=()=>{if(hex.validity.valid)set('#'+hex.value.replace('#',''))}
  function pick(e) {
    const b=field.getBoundingClientRect()
    s=clamp((e.clientX-b.left)/b.width);v=1-clamp((e.clientY-b.top)/b.height)
    drawSV();hex.value=hsvToHex().toUpperCase()
  }
  field.onpointerdown=e=>{field.setPointerCapture(e.pointerId);pick(e)}
  field.onpointermove=e=>{if(field.hasPointerCapture(e.pointerId))pick(e)}
  on('cancel',()=>dialog.close())
  $('colorForm').onsubmit=e=>{
    e.preventDefault()
    const value='#'+hex.value.replace('#','').toLowerCase()
    dialog.close()
    if(background)commit({...doc,background:4,solid:value})
    else chooseColor(value)
  }
}
const filename=d=>d.name.replace(/[^\p{L}\p{N} _-]+/gu,'').trim()||'Blox'
function projectFile(){
  download(projectBlob(doc),filename(doc)+'.blox')
  notice('Editable project exported')
}
async function png() {
  if($('export').disabled)return
  const scene=doc
  $('export').disabled=true
  notice('Rendering 4096 × 4096 PNG…',30000)
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  const c=document.createElement('canvas')
  try {
    new Renderer().render(c,scene,4096)
    const blob=await new Promise(r=>c.toBlob(r,'image/png'))
    if(!blob)throw new Error()
    download(blob,filename(scene)+'.png')
    notice('PNG exported at 4096 × 4096')
  } catch {notice('PNG export failed. Try again or save your .blox project.')}
  finally {c.width=c.height=1;$('export').disabled=false}
}
on('project',()=>menu($('project'),item=>{
  item('Rename',rename,'pencil')
  item('Open project',()=>$('openFile').click(),'open')
  item('Save project',projectFile,'file','.blox')
  pop.append(document.createElement('hr'))
  item('New canvas',()=>{commit({...starter(),ops:[],palette:doc.palette});resetZoom()},'plus')
  item('Restore example',()=>{commit(starter());color=2;showColors();selectTool('brush');resetZoom()},'reset')
},'left'))
on('export',()=>menu($('export'),item=>{
  item('PNG image',png,'image','4096 × 4096')
  item('Editable project',projectFile,'file','.blox')
}))
async function importProject(file) {
  if(!file)return
  try {
    const project=await readProject(file)
    commit(project);resetZoom()
    notice('Project opened')
  }catch {notice('Could not open this file. Choose a valid Blox project.',3700)}
}
$('openFile').onchange=e=>{importProject(e.target.files[0]);e.target.value=''}
window.addEventListener('dragover',e=>e.preventDefault())
window.addEventListener('drop',e=>{e.preventDefault();if(!active)importProject(e.dataTransfer.files[0])})

on('help',()=>{
  const keys=[
    ['Brush / Wash','B / W'],['Rectangle / Square','U / Shift + drag'],['Eraser / Eyedropper','E / I'],['Pick a color','Alt + click'],
    ['Brush radius','[ / ]'],['Choose swatch','1 – 6'],['Recolor / Remix','C / R'],['Toggle grid','G'],
    ['Pan','H or hold Space'],['Zoom / Fit','−  + / F'],['Undo / Redo','⌘ Z / ⇧ ⌘ Z'],['Save project','⌘ S']
  ]
  modal('Studio shortcuts','<div class="keys">'+keys.map(([label,key])=>'<span>'+label+'</span><kbd>'+key+'</kbd>').join('')+
    '</div><p>Radius is measured in grid cells. Use Palette mode for multicolor strokes. Each pass adds another layer of color.</p><p>Work saves in this browser. Export a .blox project to edit it on another device. On Windows, use Ctrl in place of ⌘.</p>')
})
const shortcuts={b:'brush',w:'wash',u:'rect',e:'erase',i:'picker',h:'hand'}
document.addEventListener('keydown',e=>{
  if(dialog.open||pop.matches(':popover-open')||!ready)return
  const k=e.key.toLowerCase(),tag=e.target.tagName
  if(tag==='SELECT'||(tag==='INPUT'&&e.target.type!=='range'))return
  shift=e.shiftKey
  if(k==='escape'){
    if(active)endStroke({pointerId:active.id},true)
    else tray(false)
    return
  }
  if(active)return
  if(e.ctrlKey||e.metaKey){
    if(k==='z'||k==='y'){e.preventDefault();history(k==='y'||e.shiftKey)}
    if(k==='s'){e.preventDefault();projectFile()}
    if(k==='o'){e.preventDefault();$('openFile').click()}
    return
  }
  if(e.altKey)return
  if(shortcuts[k])selectTool(shortcuts[k])
  else if(k==='['||k===']'){
    if(!brush[tool]?.radius)return
    brush[tool].radius=clamp(brush[tool].radius+(k===']'?.5:-.5),.5,9)
    setSlider('radius',brush[tool].radius)
    cursor.style.width=cursor.style.height=brush[tool].radius*2/doc.grid*100+'%'
  }
  else if(k===' '&&!(tag==='BUTTON'&&e.target.matches(':focus-visible'))){e.preventDefault();holding=true;art.classList.add('pan');cursor.hidden=true}
  else if(k==='+'||k==='=')zoomStep(1)
  else if(k==='-'||k==='_')zoomStep(-1)
  else if(k==='0'||k==='f')resetZoom()
  else if('123456'.includes(k))chooseColor(+k-1)
  else if(k==='g')$('toggleGrid').click()
  else if(k==='r'&&!e.repeat)$('remix').click()
  else if(k==='c'&&!e.repeat)$('recolor').click()
  else if(k==='?')$('help').click()
})
function releasePan(){holding=false;art.classList.toggle('pan',tool==='hand')}
document.addEventListener('keyup',e=>{shift=e.shiftKey;if(e.key===' ')releasePan()})
window.addEventListener('blur',()=>{shift=false;releasePan();hideTip()})
function hideTip() {
  clearTimeout(tipTimer);tipEl=null;$('tooltip').hidden=true
}
document.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse'||active)return
  const b=e.target.closest('[data-tip]')
  if(!b||b===tipEl||b.disabled)return
  hideTip();tipEl=b
  tipTimer=setTimeout(()=>{
    if(!b.isConnected||!b.matches(':hover')||pop.matches(':popover-open'))return
    const tip=$('tooltip'),bounds=b.getBoundingClientRect()
    tip.textContent=b.dataset.tip;tip.hidden=false
    const side=b.classList.contains('tool')&&innerWidth>680
    const top=side?bounds.top+(bounds.height-tip.offsetHeight)/2:bounds.top>58?bounds.top-tip.offsetHeight-9:bounds.bottom+8
    const left=side?bounds.right+16:bounds.left+(bounds.width-tip.offsetWidth)/2
    tip.style.top=clamp(top,5,innerHeight-tip.offsetHeight-5)+'px'
    tip.style.left=clamp(left,5,innerWidth-tip.offsetWidth-5)+'px'
  },470)
})
document.addEventListener('pointerout',e=>{if(tipEl&&!tipEl.contains(e.relatedTarget))hideTip()})
document.addEventListener('pointerdown',hideTip)
document.addEventListener('keydown',hideTip)
