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
  const doc = {...blankCanvas(PALETTES.indexOf(firstLight)), grid:23, background:BACKGROUNDS.indexOf('Solid'),
    solid:'#ffffff', softness:37, bloom:30, grain:22, seed:201224}
  addAuroraWash(doc)

  // Center the original 21-cell arrangement inside an extra cell of white margin.
  const pane = (x,y,...args) => doc.ops.push(rectangle(doc.grid,x+1,y+1,...args))
  pane(3,9,9,9,3,.31,true)
  pane(9,3,9,9,1,.4,true)
  pane(4,8,8,4,5,.26)
  pane(10,10,7,3,0,.15)
  pane(4,9,4,8,3,.46)
  pane(7,13,6,5,5,.33)
  pane(12,4,5,5,3,.49)
  pane(11,4,3,7,4,.33)

  // The two bands pass over one another on opposite sides of the center.
  pane(3,8,3,7,3,.85)
  pane(3,14,5,3,5,.81)
  pane(4,16,6,2,2,.68)
  pane(7,15,5,2,3,.6)
  pane(10,12,3,5,1,.89)
  pane(10,10,6,3,1,.75)
  pane(13,10,4,2,0,.59)
  pane(15,7,3,5,2,.76)
  pane(16,4,2,5,5,.67)
  pane(13,3,4,3,3,.76)
  pane(9,3,6,2,2,.83)
  pane(8,4,3,6,1,.83)
  pane(7,7,3,3,0,.57)
  pane(4,8,5,2,0,.79)
  pane(4,9,2,3,1,.59)

  // Reflected highlights and recessed blue centers.
  pane(10,12,1,3,0,.82)
  pane(14,10,2,1,0,.65)
  pane(17,4,1,2,0,.79)
  pane(5,14,2,1,2,.75)
  pane(3,17,1,1,5,.65)
  pane(6,6,1,1,1,.82)
  pane(14,14,1,1,2,.96)
  pane(6,11,4,4,4,.4)
  pane(6,12,3,2,4,.46)
  pane(11,5,3,4,4,.46)
  pane(13,7,2,3,4,.41)
  return doc
}

function addAuroraWash(doc) {
  const pink=0, teal=1, sky=2, blue=3, violet=5
  const slope=Math.tan(35*Math.PI/180)
  const axis=x=>.5+(.5-x)*slope

  // Each pair is a horizontal position and an offset from the diagonal.
  function wash(color,opacity,radius,path,kind='wash') {
    const pts=path.map((v,i)=>i%2 ? axis(path[i-1])+v : v)
    doc.ops.push({kind,color,opacity,radius,pts})
  }
  // Wide fields fade back to white on both sides.
  wash(violet,.17,.134,[0,-.023,.12,-.051,.23,-.048,.34,-.013])
  wash(pink,.32,.119,[.19,-.053,.3,-.066,.45,-.022,.5,-.014])
  wash(teal,.25,.136,[.29,.008,.44,.016,.58,-.004,.66,-.027])
  wash(blue,.14,.129,[.54,.02,.65,.041,.76,.029,.86,0])
  wash(violet,.19,.122,[.73,-.001,.84,-.034,.91,-.02,1,.024])
  wash(pink,.38,.11,[.84,.038,.92,.035,1,.068])

  // Narrower strands cross and catch the light at the folds.
  wash(blue,.24,.071,[0,.035,.08,.032,.156,-.001,.24,-.014,.31,.003])
  wash(violet,.29,.064,[.06,.037,.15,.01,.23,.008,.31,.035,.37,.041])
  wash(sky,.34,.065,[.18,.005,.26,.019,.34,.048,.4,.052,.46,.038,.53,-.003,.59,-.043])
  wash(teal,.46,.056,[.24,-.011,.31,.016,.385,.031,.46,.008,.52,-.03,.58,-.047,.625,-.047,.7,-.03])
  wash(blue,.28,.064,[.425,.058,.51,.029,.575,.015,.64,.017,.69,.021,.79,.06])
  wash(violet,.32,.055,[.57,.02,.63,.016,.71,.04,.77,.045,.86,.026,.935,-.006,1,-.014])
  wash(sky,.31,.05,[.58,-.029,.635,-.03,.715,-.014,.785,-.013,.86,-.035,.96,-.043])
  wash(pink,.84,.058,[.73,.061,.79,.057,.856,.054,.917,.045,1,.073])
  wash(pink,.83,.052,[0,-.085,.063,-.065,.145,-.029,.22,-.017,.29,-.027])
  wash(teal,.55,.05,[.784,.01,.86,-.005,.92,-.029,1,-.018])
  wash(teal,.47,.047,[0,.031,.068,.01,.118,-.027,.152,-.046,.24,-.067])

  // Lift pigment for highlights without changing any of the blocks.
  wash(teal,.3,.038,[.16,-.02,.216,-.019,.295,.009,.372,.025,.42,.017,.48,-.007,.544,-.037],'unwash')
  wash(teal,.32,.026,[.53,-.037,.596,-.043,.64,-.039,.709,-.014,.77,-.003,.836,-.011,.94,-.042,1,-.05],'unwash')
  const groups=[[3,5],[7,12],[17,18],[20,23],[25,30],[33,34],[36,45]]
  for(const [start,end] of groups) for(let i=start;i<=end;i++) {
    const x=(i+.5)/48
    const y=axis(x)+.015+.032*Math.sin(14*x+2.2)+.029*(x-.5)
    const height=.098+.046*Math.sin(i*32.76)
    const color=i%5===0 ? pink : i%4===0 ? sky : teal
    const opacity=.1+.04*Math.sin(i*23.73), radius=.007+.006*Math.cos(i*4)**2
    doc.ops.push({kind:color===teal?'unwash':'wash',color,opacity,radius,pts:[x,y,x+.016,y-height]})
  }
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
