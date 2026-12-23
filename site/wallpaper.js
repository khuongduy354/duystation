const scenes = [
  ['#141641','#493482','#ac5ba4','#ff977e','#ffda91','#ffae87','#724785','#292054','#100e30'],
  ['#081c41','#194a78','#288fa4','#73ccb7','#e3ffd3','#8bdccf','#33748a','#16345a','#061830'],
  ['#0c092d','#292365','#5340a5','#9274ec','#f8bbff','#9897ff','#4f48a1','#241e63','#0e0b34']
]
let current = 0
try { current = Number(localStorage.scene) || 0 } catch {}
function paint(){
  const canvas=document.querySelector('canvas')
  const c=canvas.getContext('2d')
  const scale=Math.max(2,innerHeight/350)
  const w=canvas.width=Math.round(innerWidth/scale)
  const h=canvas.height=Math.round(innerHeight/scale)
  const horizon=Math.floor(.73*h)
  const x0=Math.floor(.74*w), y0=horizon-Math.round(h*.085)
  const p=scenes[current] || scenes[0]
  let seed=82
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  function rect(x,y,width,height,color){
    c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(width),Math.ceil(height))
  }
  const sky=c.createLinearGradient(0,0,0,h)
  ;[0,.25,.46,.62,.73,.76,.87,1].forEach((v,i)=>sky.addColorStop(v,p[[0,1,2,3,4,5,2,1][i]]))
  rect(0,0,w,h,sky)
  for(let n=0;n<w*.42;n++){
    let x=rand()*w,y=rand()*h*.48
    rect(x,y,1,1,rand()<.4?'#ffffffaa':'#ffffff50')
    if(n%22===0){rect(x-1,y,3,1,'#ffefde9a');rect(x,y-1,1,3,'#ffefde9a')}
  }
  for(const [x,y] of [[.22,.21],[.84,.28],[.67,.115]]){
    for(let i=0;i<23;i++)rect(x*w+i,y*h-i*.55,2,1,'rgba(255,235,229,'+(.95-i/24)+')')
  }
  const radius=Math.round(h*.063)
  const glow=c.createRadialGradient(x0,y0,0,x0,y0,radius*4)
  glow.addColorStop(0,p[4]);glow.addColorStop(1,p[4]+'00')
  rect(0,0,w,horizon,glow)
  for(let y=-radius;y<=radius;y++){
    let r=Math.round(Math.sqrt(radius**2-y**2))
    rect(x0-r,y0+y,2*r+1,1,'#fff5cd')
  }
  for(let n=0;n<19;n++){
    const x=rand()*w,y=(.32+rand()*.36)*h
    for(let j=0;j<22;j++){
      const dx=rand()*80-40
      rect(x+dx,y-rand()*(40-Math.abs(dx))*.26,rand()*33+4,rand()*2,p[5]+'44')
    }
  }
  function pine(x,y,size,color){
    rect(x,y-size,1,size,color)
    for(let j=2;j<size*.94;j++){
      let r=j*(.09+rand()*.12)
      rect(x-r,y-size+j,2*r,1,color)
    }
  }
  for(let layer=0;layer<4;layer++){
    let noise=0
    for(let x=0;x<w;x++){
      noise=noise*.96+rand()*2-1
      let edge=Math.abs(x/w-.58)*1.8
      let y=horizon+h*(layer*.055-.03-edge**2*.19)+noise+Math.sin(x*.035+layer*4)*6+Math.cos(x*.091+layer)*2
      if(layer<2)y=Math.min(horizon,y)
      const color=[p[6],p[7],p[7],p[8]][layer]
      rect(x,y,1,Math.max(0,horizon+layer*5-y),color)
      if(layer>1 && y<horizon+layer*5 && rand()<.34)pine(x,y+1,rand()*12+3,color)
    }
  }
  for(let i=0;i<w*1.6;i++){
    const y=rand()*(h-horizon),x=rand()*w
    rect(x,horizon+y,rand()*14+1,1,Math.abs(x-x0)<rand()*radius*1.8?'#fffac496':rand()<.5?'#ffdabc35':'#2713402b')
  }
  for(let x=0;x<w;x++){
    const edge=Math.abs(x/w-.55)*2
    const y=h+6-h*.22*edge**3+Math.sin(x*.06)*3
    rect(x,y,1,Math.max(0,h-y),p[8])
    if(rand()<.28)pine(x,y+3,edge**4*(rand()*55+10),p[8])
  }
  document.querySelectorAll('footer span').forEach((dot,i)=>dot.classList.toggle('active',i===current))
}
document.querySelectorAll('footer button').forEach((b,i)=>b.onclick=()=>{
  current=(current+(i?1:2))%3
  try{localStorage.scene=current}catch{}
  paint()
})
window.addEventListener('resize',paint)
paint()
