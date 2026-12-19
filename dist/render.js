import {PALETTES, isWash, paintLayer, rng} from './painting.js'
const surface = (size) => {
  const canvas = document.createElement('canvas')
  canvas.width=canvas.height=size
  return canvas.getContext('2d',{willReadFrequently:true})
}
function band(c,l,colors,vertical) {
  const g=c.createLinearGradient(0,0,vertical?l:0,vertical?0:l)
  const stops=[0,.29,.65,.92]
  colors.forEach((color,i)=>g.addColorStop(stops[i],color))
  c.fillStyle=g
  c.fillRect(0,0,l,l)
}
function glow(c,l,x,y,w,h,color,amount) {
  c.save()
  c.translate(x*l,y*l); c.scale(w*l,h*l)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color); g.addColorStop(.38,color+'ad');g.addColorStop(1,color+'00')
  c.globalAlpha=amount;c.fillStyle=g;c.fillRect(-1,-1,2,2)
  c.restore()
}
export function backdrop(c,l,doc) {
  const {light,ink}=PALETTES[doc.palette], style=doc.background
  if(style===4) {c.fillStyle=doc.solid;c.fillRect(0,0,l,l);return}
  if(style===2){
    c.fillStyle=light[3];c.fillRect(0,0,l,l)
    glow(c,l,.46,.43,.76,.8,light[1],1)
    glow(c,l,.45,.48,.63,.62,light[2],.91)
    glow(c,l,.72,.65,.34,.42,ink[5],.56)
  } else if(style===3) {
    band(c,l,light,true)
    glow(c,l,.25,.03,.78,.58,ink[0],.65)
    glow(c,l,.06,.86,.55,.72,ink[3],.64)
    glow(c,l,.77,.83,.56,.44,ink[4],.73)
    glow(c,l,.93,.28,.56,.55,light[0],.84)
  } else {
    c.save()
    if(style===1) {c.translate(l,0);c.rotate(Math.PI/2)}
    band(c,l,light,false)
    glow(c,l,.18,.38,.84,.13,light[2],.39)
    glow(c,l,.6,.49,.94,.12,light[0],.67)
    glow(c,l,.73,.67,.92,.17,ink[4],.36)
    glow(c,l,.5,.88,1.15,.15,light[3],.89)
    glow(c,l,.12,.14,.72,.31,light[0],.65)
    c.restore()
  }
}
// These two box passes approximate a smooth Gaussian kernel on premultiplied ink.
function blur(buf,tmp,n,r) {
  if(!r) return
  function pass(from,to,step,row) {
    const scale=1/(2*r+1)
    for(let i=0;i<n;i++) {
      let off=i*row
      let R=0,G=0,B=0,A=0
      for(let x=-r;x<n;x++) {
        const j=off+Math.min(n-1,x+r)*step, k=off+Math.max(0,x-r-1)*step
        R+=from[j];G+=from[j+1];B+=from[j+2];A+=from[j+3]
        if(x===-r){R*=r+1;G*=r+1;B*=r+1;A*=r+1}
        if(x<0)continue
        if(x>0){R-=from[k];G-=from[k+1];B-=from[k+2];A-=from[k+3]}
        const b=off+x*step
        to[b]=R*scale;to[b+1]=G*scale;to[b+2]=B*scale;to[b+3]=A*scale
      }
    }
  }
  for(let j=0;j<2;j++) {pass(buf,tmp,4,n*4);pass(tmp,buf,n*4,4)}
}
function expand(buf,n,scale,target) {
  const l=n*scale
  for(let y=0;y<n;y++){
    const start=y*l*scale*4
    for(let x=0;x<n;x++) {
      const a=(y*n+x)*4
      for(let o=start+x*scale*4;o<start+(x+1)*scale*4;o+=4) {
        target[o]=buf[a];target[o+1]=buf[a+1];target[o+2]=buf[a+2];target[o+3]=buf[a+3]
      }
    }
    for(let t=1;t<scale;t++)target.copyWithin(start+t*l*4,start,start+l*4)
  }
}
// Keep layers separate. Only the soft versions go through a blur, so hard silhouettes
// survive even when the diffusion controls are at their maximum.
export class Renderer {
  constructor() {
    this.reset()
  }
  reset() {this.key='';this.ops=null;this.texture=null;this.stroke={}}
  prepare(doc) {
    const n=doc.grid, step=Math.ceil(285/n), l=step*n
    if(this.l!==l||this.n!==n) {
      this.n=n;this.l=l;this.step=step
      this.base=surface(l);this.field=surface(l);this.diffuse=surface(l);this.sharp=surface(n)
      this.flat=this.sharp.createImageData(n,n)
      this.wide=new Float32Array(l*l*4);this.tmp=new Float32Array(l*l*4)
      this.soft=new Float32Array(l*l*4)
      this.light=this.field.createImageData(l,l);this.mix=this.diffuse.createImageData(l,l)
    }
    const key=[n,doc.palette,doc.background,doc.solid].join('/')
    if(this.key!==key || this.ops!==doc.ops) {
      const p=PALETTES[doc.palette]
      const appended=key===this.key&&this.ops&&doc.ops.length===this.ops.length+1&&
        this.ops.every((op,i)=>op===doc.ops[i])
      if(appended) {
        const op=doc.ops.at(-1)
        if(isWash(op))paintLayer([op],l,p,true,this.washes,this.stroke)
        else paintLayer([op],n,p,false,this.grid,this.stroke)
      } else {
        this.grid=paintLayer(doc.ops,n,p)
        this.washes=paintLayer(doc.ops,l,p,true)
      }
      this.stroke={}
      if(key!==this.key){
        backdrop(this.base,l,doc)
        this.bg=this.base.getImageData(0,0,l,l).data
      }
      this.key=key;this.ops=doc.ops
    }
  }
  render(canvas,doc,size,live=null) {
    this.prepare(doc)
    if(canvas.width!==size||canvas.height!==size) canvas.width=canvas.height=size
    const {n,l,step,bg,wide,soft,tmp}=this,p=PALETTES[doc.palette]
    const grid=live&&!isWash(live)?paintLayer([live],n,p,false,this.grid.slice(),this.stroke):this.grid
    const washes=live&&isWash(live)?paintLayer([live],l,p,true,this.washes.slice(),this.stroke):this.washes
    const sharp=this.flat.data, field=this.light.data, diffuse=this.mix.data
    const edge=doc.softness/100, bloom=doc.bloom/100
    for(let j=0;j<grid.length;j+=4) {
      const a=grid[j+3]
      for(let k=0;k<3;k++)sharp[j+k]=a?grid[j+k]/a:0
      sharp[j+3]=a*255
    }
    this.sharp.putImageData(this.flat,0,0)
    expand(grid,n,step,soft)
    if(bloom) {
      wide.set(soft)
      blur(wide,tmp,l,Math.round(step*(.48+1.76*bloom)))
    }
    if(edge)blur(soft,tmp,l,Math.max(1,Math.round(step*(.065+.55*edge))))
    for(let i=0;i<field.length;i+=4) {
      const wa=1-washes[i+3], aa=1-bloom*wide[i+3],sa=1-soft[i+3]
      for(let k=0;k<3;k++){
        const v=(bg[i+k]*wa+washes[i+k])*aa+bloom*wide[i+k]
        field[i+k]=v
        diffuse[i+k]=v*sa+soft[i+k]
      }
      field[i+3]=diffuse[i+3]=255
    }
    this.field.putImageData(this.light,0,0)
    const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
    c.imageSmoothingEnabled=true
    c.drawImage(this.field.canvas,0,0,size,size)
    c.imageSmoothingEnabled=false
    c.drawImage(this.sharp.canvas,0,0,size,size)
    c.imageSmoothingEnabled=true
    if(edge) {
      this.diffuse.putImageData(this.mix,0,0)
      c.globalAlpha=.67*Math.pow(edge,.75)
      c.drawImage(this.diffuse.canvas,0,0,size,size)
      c.globalAlpha=1
    }
    // A faint reflected wash carries the lighting into dense areas of pigment.
    if(doc.ops.length||live){
      c.globalAlpha=.13*bloom
      c.drawImage(this.field.canvas,0,0,size,size)
      c.globalAlpha=1
    }
    if(doc.grain) this.grain(c,size,doc)
  }
  grain(c,size,doc) {
    // Stable texture is reused between frames, including while the pointer moves.
    if(!this.texture||this.textureSeed!==doc.seed) {
      const r=rng(doc.seed)
      this.texture=Int8Array.from({length:262144},()=>Math.round((r()+r()+r()-1.5)*80))
      this.textureSeed=doc.seed
    }
    const d=c.getImageData(0,0,size,size), p=d.data, noise=this.texture
    const strength=doc.grain*.0058
    for(let y=0;y<size;y++){
      let i=y*size*4, offset=(y*3727+(y>>2)*29397)&262143
      for(let x=0;x<size;x++,i+=4) {
        const f=noise[(offset+x)&262143]*strength
        p[i]+=f;p[i+1]+=f;p[i+2]+=f
      }
    }
    c.putImageData(d,0,0)
  }
}
