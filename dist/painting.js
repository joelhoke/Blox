// Colors are stored as palette slots so even overlapping strokes can be recolored.
const palette = (name, ink, light) => ({
  name, ink: ink.split(' ').map(c => '#' + c), light: light.split(' ').map(c => '#' + c)
})
const blueHour = palette('Blue Hour','e8fdff 8fe3f5 8abaff 214ef5 083f56 8d74ff','071a39 083f56 528ed1 101826')
const firstLight = palette('First Light','ffdae9 8fe3f5 8abaff 214ef5 083f56 8d74ff','f7fcff d4f6fc e0e7ff ffe6f1')
const aurora = palette('Aurora','ff91ca 25dfcb 70bfff 3049ed d9fff4 8e50e9','ffeaf7 b8f7f1 abc9ff e6ceff')
// Saved projects address palettes by index. Keep new palettes at the end.
export const PALETTES = [
  palette('Afterglow','ffda29 ff9213 ff4815 ff389f ff8bc7 ffd2bf','ffefdc ffd7da ff86ca fff2dc'),
  palette('Ultramarine','ffe573 ff9c42 ff5037 323cff 82abff ffcde0','1442ee 5bafff 146aff 102ce8'),
  palette('Botanical','e6ef55 a2cd0a 019b51 005960 108f96 dddf9f','057948 679207 3daf24 036749'),
  palette('Opaline','fcf0c6 ffa8d1 be82fe 5689fb 71ecff e5e6ff','ffe1ec f6f0ff 93dafa ffb8f7'),
  palette('Signal','ffd155 ff8116 ff200a ff0045 fa3686 2211bc','ec003e ff0058 d90b65 2114d4'),
  palette('Sea glass','c7fbcd 56e6b8 00b59b 125ec8 0587c7 86eff5','056caa 05998a 54aea5 0068aa'),
  palette('Pollen','fff16b ffac19 ff3618 8d235e 0f53ab 1a9661','ffc423 ffa321 ffa109 ff7f04'),
  palette('Veil','fff9d9 e0e5a8 c6dd9f aed2c3 bfebef e2e7fa','daebee f3efe8 f4f3c9 e3eecf'),
  palette('Nightfall','ffc3ea f254b0 964dff 1f2a94 4978c8 b4c9f9','2f3aa2 3865ad 996c9a 323598'),
  palette('Persimmon','fff58f ffbd25 ff5908 f3271c ff61dd 9a97ff','ff6e01 ff8b14 ff4911 ff8d02'),
  palette('Tidal','f8cf9c ffa8bc d880b0 2049b7 33a5f8 b5e6ef','1f3998 81d8fb ffb9e6 1a5aad'),
  palette('Fresco','fafdca ffbb7a f0656f b47e96 67969d aed5c6','81a8af eeb5bc ffa19c a79ba7'),
  blueHour,
  firstLight,
  aurora
]
export const BACKGROUNDS = ['Horizon','Vertical','Radiant','Prism','Solid']
export const clamp = (x,lo=0,hi=1) => Math.max(lo,Math.min(hi,x))
export function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15),1 | a)
    t ^= t + Math.imul(t ^ (t >>> 7),61 | t)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const newSeed = () => Math.floor(Math.random() * 0x100000000)
export const hexRGB = hex => [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
export const resolve = (color,p) => typeof color === 'number' ? p.ink[color] : color
export const defaults = {softness:42, bloom:48, grain:20}
export function rectangle(n, x,y,w,h,color,opacity=1,frame=false) {
  return {kind:frame?'frame':'rect',box:[x/n,y/n,(x+w)/n,(y+h)/n],color,opacity}
}
export function blankCanvas(palette) {
  return {version:1, name:'Untitled', grid:19, palette, background:0, solid:'#ffefdc',
    ...defaults, seed:943716, ops:[]}
}
export function starter() {
  const doc = {...blankCanvas(PALETTES.indexOf(aurora)), grid:23, background:BACKGROUNDS.indexOf('Solid'),
    solid:'#ffffff', softness:46, bloom:34, grain:22, seed:201224}
  const [pink,teal,sky,blue,mint,violet]=[0,1,2,3,4,5]
  const slope=Math.tan(35*Math.PI/180)
  const axis=x=>.5+(.5-x)*slope

  // Each pair gives the horizontal position and an offset from the rising diagonal.
  // Store ordinary wash paths so the ribbon stays editable.
  function wash(color,opacity,radius,path) {
    const pts=path.map((v,i)=>i%2 ? axis(path[i-1])+v : v)
    doc.ops.push({kind:'wash',color,opacity,radius,pts})
  }
  // Wide fields fade back to white on both sides.
  wash(violet,.5,.212,[0,-.036,.12,-.081,.23,-.076,.34,-.02])
  wash(pink,.53,.189,[.19,-.084,.3,-.104,.45,-.035,.5,-.023])
  wash(teal,.54,.216,[.29,.013,.44,.025,.58,-.006,.66,-.043])
  wash(blue,.46,.205,[.54,.032,.65,.065,.76,.046,.86,0])
  wash(violet,.55,.194,[.73,-.002,.84,-.054,.91,-.032,1,.038])
  wash(pink,.64,.174,[.84,.06,.92,.056,1,.108])

  // Narrower strands cross and catch the light at the folds.
  wash(blue,.59,.112,[0,.056,.08,.051,.156,-.001,.24,-.022,.31,.004])
  wash(violet,.63,.101,[.06,.059,.15,.016,.23,.012,.31,.055,.37,.065])
  wash(sky,.72,.103,[.18,.008,.26,.03,.34,.076,.4,.083,.46,.06,.53,-.004,.59,-.068])
  wash(teal,.8,.089,[.24,-.017,.31,.026,.385,.049,.46,.013,.52,-.047,.58,-.074,.625,-.074,.7,-.048])
  wash(blue,.69,.101,[.425,.092,.51,.046,.575,.024,.64,.027,.69,.034,.79,.095])
  wash(violet,.7,.087,[.57,.031,.63,.026,.71,.063,.77,.071,.86,.042,.935,-.009,1,-.022])
  wash(sky,.65,.079,[.58,-.046,.635,-.048,.715,-.022,.785,-.02,.86,-.055,.96,-.069])
  wash(pink,.7,.084,[.73,.097,.79,.091,.856,.058,.917,.052,1,.123])
  wash(pink,.62,.059,[0,-.135,.07,-.11,.15,-.062,.215,-.04,.29,-.043])
  wash(mint,.72,.06,[.16,-.031,.216,-.03,.295,.015,.372,.039,.42,.027,.48,-.011,.544,-.058])
  wash(mint,.76,.041,[.53,-.058,.596,-.069,.64,-.062,.709,-.023,.77,-.005,.836,-.018,.94,-.067,1,-.079])

  // Small groups of upright rays lift off the ribbon.
  const groups=[[3,5],[7,12],[17,18],[20,23],[25,30],[33,34],[36,45]]
  for(const [start,end] of groups) for(let i=start;i<=end;i++) {
    const x=(i+.5)/48
    const y=axis(x)+.024+.05*Math.sin(14*x+2.2)+.046*(x-.5)
    const height=.097+.046*Math.sin(i*32.76)
    const color=i%5===0 ? pink : i%4===0 ? sky : mint
    const opacity=.21+.075*Math.sin(i*23.73), radius=.011+.009*Math.cos(i*4)**2
    doc.ops.push({kind:'wash',color,opacity,radius,pts:[x,y,x+.016,y-height]})
  }

  // Translucent, grid-aligned panes echo the changes in the light.
  const pane = (...args) => doc.ops.push(rectangle(doc.grid,...args))
  pane(0,18,3,2,violet,.23)
  pane(2,16,4,4,blue,.22,true)
  pane(3,17,4,2,violet,.33)
  pane(4,15,2,3,pink,.34)
  pane(5,15,4,3,blue,.44)
  pane(6,14,3,2,mint,.42)
  pane(7,12,3,4,teal,.43)
  pane(8,13,4,4,sky,.26,true)
  pane(9,12,2,3,teal,.37)
  pane(10,10,3,3,mint,.33)
  pane(11,11,4,3,blue,.34)
  pane(12,8,4,4,sky,.39,true)
  pane(13,9,3,3,blue,.48)
  pane(14,8,3,2,teal,.37)
  pane(16,6,3,4,violet,.41)
  pane(17,7,3,2,pink,.39)
  pane(18,5,4,3,sky,.3,true)
  pane(20,4,3,2,pink,.29)

  pane(3,16,1,1,mint,.36)
  pane(6,17,2,1,violet,.45)
  pane(7,14,1,1,mint,.62)
  pane(9,11,1,1,teal,.35)
  pane(11,13,1,1,teal,.54)
  pane(12,10,1,2,sky,.47)
  pane(14,11,1,1,violet,.44)
  pane(15,8,1,1,mint,.48)
  pane(18,7,1,1,mint,.51)
  pane(19,5,1,1,violet,.46)
  pane(4,18,1,1,violet,.53)
  pane(8,15,1,1,teal,.61)
  pane(10,12,1,1,mint,.56)
  pane(13,11,2,1,blue,.51)
  pane(14,10,1,1,pink,.54)
  pane(17,6,2,1,violet,.39)
  return doc
}

// Build fresh arrangements in grid coordinates. The result shares the painting format.
export function remix(doc, seed=newSeed()) {
  const r = rng(seed), int = (a,b) => a+Math.floor(r()*(b-a+1))
  const n = doc.grid, ops=[], mid=Math.floor(n/2), pad=Math.max(1,Math.round(n*.11))
  const big=Math.round(n*.54), dx=int(-1,1), dy=int(-1,1)
  const flip = r() < .5, turn = r() < .5
  const add = (x,y,w,h,c,a,f=false) => {
    x = clamp(Math.round(x+dx),pad,n-pad-1)
    y = clamp(Math.round(y+dy),pad,n-pad-1)
    w = clamp(Math.round(w),1,n-pad-x)
    h = clamp(Math.round(h),1,n-pad-y)
    if(flip) x=n-x-w
    if(turn) [x,y,w,h]=[y,x,h,w]
    ops.push(rectangle(n,x,y,w,h,c,a,f))
  }
  const style = int(0,4), L=mid-Math.floor(big/2)
  if (style===0) { // offset frames
    for(let j=0;j<4;j++) {
      const b=big-int(0,Math.round(n*.16))
      add(L+int(-2,2),L+int(-2,2),b,b,[4,5,1,3][j],.24+r()*.48,true)
    }
    add(L+1,L+2,big*.65,big*.55,2,.35+r()*.41)
  } else if(style===1) { // floating stack
    for(let j=0;j<6;j++){
      const w=int(Math.round(n*.21),big), h=big*.6+r()*big*.36
      add(mid-w/2+int(-2,2),mid-h/2+(j-2.5)*n*.044,w,h,[5,4,0,3,2,1][j],.25+r()*.42)
    }
  } else if(style===2) { // sparse diagonal
    for(let j=0;j<4;j++){
      const w=big*(.52-j*.08), p=(j-2)*big*.23
      add(mid+p,mid+p+int(-1,1),w,w,[0,5,4,3][j],.45+r()*.4)
    }
  } else if(style===3) { // interlocking panes
    for(let j=0;j<8;j++){
      const x=L+int(-1,Math.round(big*.6)), y=L+int(-1,Math.round(big*.6))
      const w=int(2,Math.ceil(big*.7))
      add(x,y,w,w,int(0,5),.31+r()*.47)
    }
  } else { // a stepped silhouette and a scattering of accents
    for(let j=0;j<16;j++){
      const angle=j*2.4, off=big*(.51-j*.028)
      const w=int(2,Math.round(big*.45)), h=int(1,Math.round(big*.52))
      add(mid+Math.sin(angle)*off-w/2,mid+Math.cos(angle)*off-h/2,w,h,j<7?int(3,5):int(0,2),.36+r()*.6)
    }
    add(mid-1,mid-1,3,3,2,.69)
  }
  return {...doc,seed,ops,background:int(0,3)}
}
export function coverage(op,n,progress) {
  // Live paths only append samples. Continue the previous coverage calculation
  // without storing a raster in the editable operation or project file.
  const cached=progress&&progress.op===op&&progress.n===n&&progress.end<=op.pts?.length
  const mask = cached ? progress.mask : new Float32Array(n*n)
  if(op.box) {
    const [x0,y0,x1,y1]=op.box.map(v=>Math.round(v*n))
    const left=clamp(x0,0,n-1),top=clamp(y0,0,n-1),right=clamp(x1,left+1,n),bottom=clamp(y1,top+1,n)
    for(let y=top;y<bottom;y++) for(let x=left;x<right;x++)
      if(op.kind!=='frame'||x===left||x===right-1||y===top||y===bottom-1) mask[y*n+x]=1
    return mask
  }
  const R=op.radius*n, wash=op.kind==='wash'||op.kind==='unwash'
  const points=op.pts
  // Maximum coverage per pass keeps a slow stroke as transparent as a fast one.
  for(let j=cached?progress.end:0;j<points.length;j+=2) {
    const bx=points[j]*n, by=points[j+1]*n
    const ax=j?points[j-2]*n:bx, ay=j?points[j-1]*n:by
    const dx=bx-ax, dy=by-ay, len2=dx*dx+dy*dy
    const left=Math.max(0,Math.floor(Math.min(ax,bx)-R)),right=Math.min(n-1,Math.floor(Math.max(ax,bx)+R))
    const top=Math.max(0,Math.floor(Math.min(ay,by)-R)),bottom=Math.min(n-1,Math.floor(Math.max(ay,by)+R))
    for(let y=top;y<=bottom;y++) for(let x=left;x<=right;x++){
      const i=y*n+x
      if(mask[i]===1) continue
      const u=x+.5-ax, v=y+.5-ay
      const t=len2?clamp((u*dx+v*dy)/len2):0
      const d2=(u-t*dx)**2+(v-t*dy)**2
      const f=d2/(R*R)
      if(f>=1) continue
      const a = wash ? (1-f)*(1-f)*(1-f) : clamp((1-f)*1.22)
      if(a>mask[i]) mask[i]=a
    }
    if(!wash) {
      const steps=Math.max(1,Math.ceil(Math.sqrt(len2)*3))
      for(let k=1;k<=steps;k++){
        const x=clamp(Math.floor(ax+dx*k/steps),0,n-1),y=clamp(Math.floor(ay+dy*k/steps),0,n-1)
        mask[y*n+x]=1
      }
    }
  }
  if(progress)Object.assign(progress,{op,n,mask,end:points.length})
  return mask
}
function paint(buf,n,op,p,progress) {
  const mask=coverage(op,n,progress)
  const erase=op.kind==='erase'||op.kind==='unwash'
  const rgb=hexRGB(resolve(op.color,p)), multi=op.multi && !erase
  const inks=multi?p.ink.map(hexRGB):null
  const seed=op.seed||0
  for(let i=0;i<mask.length;i++){
    if(!mask[i]) continue
    const j=i*4, a=mask[i]*op.opacity, rem=1-a
    let col=rgb
    if(multi){
      const x=i%n, y=Math.floor(i/n)
      const cluster=Math.floor(x/2)+67*Math.floor(y/2)
      const z=rng(seed+cluster)(), choice=rng(seed+235+i)()
      const slot=typeof op.color==='number'?op.color:0
      col=choice<.24?rgb:inks[(slot+Math.floor(6*z)+(choice>.82?1:0))%6]
    }
    for(let c=0;c<4;c++) buf[j+c]=rem*buf[j+c]+(erase?0:a*(c===3?1:col[c]))
  }
}
export const isWash = op => op.kind==='wash'||op.kind==='unwash'
export function paintLayer(ops,n,p,under=false,buf=new Float32Array(n*n*4),progress=null) {
  for(const op of ops) if(isWash(op)===under) paint(buf,n,op,p,progress)
  return buf
}
export function validate(doc) {
  const range=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max
  const integer=(v,max)=>Number.isInteger(v)&&range(v,0,max)
  const hex=v=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v)
  const point=v=>range(v,0,1)
  if(!doc || doc.version!==1||typeof doc.name!=='string'||!doc.name.trim()||doc.name.length>80||
     !integer(doc.grid,25)||doc.grid<9||doc.grid%2!==1||!integer(doc.palette,PALETTES.length-1)||
     !integer(doc.background,BACKGROUNDS.length-1)||!hex(doc.solid)||!integer(doc.seed,0xffffffff)||
     !['softness','bloom','grain'].every(k=>range(doc[k],0,100))||!Array.isArray(doc.ops)) return false
  return doc.ops.every(op=>{
    if(!op||!(integer(op.color,5)||hex(op.color))||!point(op.opacity)) return false
    if(op.kind==='rect'||op.kind==='frame')
      return Array.isArray(op.box)&&op.box.length===4&&op.box.every(point)&&op.box[0]<op.box[2]&&op.box[1]<op.box[3]
    return ['wash','unwash','brush','erase'].includes(op.kind)&&range(op.radius,.001,2)&&
      (!op.multi||integer(op.seed,0xffffffff))&&Array.isArray(op.pts)&&op.pts.length>=2&&op.pts.length%2===0&&op.pts.every(point)
  })
}
