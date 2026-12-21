// Ink locks in the portrait's 700-unit design space. Each knot stores x, y and radius.
// The static artwork stays intact underneath, including the face, ear and neckline.
(() => {
  const canvas = document.querySelector('.hair')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const wind = document.querySelector('.wind')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const locks = [
    [[316,144,1],[399,176,3],[483,188,3],[551,165,2],[635,83,1],[743,83,0]],
    [[385,185,5],[475,206,7],[542,183,4],[619,111,6],[694,90,2],[755,116,0]],
    [[408,216,8],[500,245,12],[567,216,8],[623,153,4],[699,152,1],[753,172,0]],
    [[435,263,10],[523,270,13],[591,243,8],[665,203,6],[742,208,0]],
    [[354,264,2],[456,310,4],[559,297,3],[635,264,2],[730,281,0]],
    [[415,324,10],[501,347,13],[586,318,6],[663,319,5],[738,361,0]],
    [[391,356,3],[477,394,7],[566,382,5],[648,349,2],[738,381,0]],
    [[412,387,5],[508,418,9],[604,438,6],[689,411,4],[751,389,0]],
    [[457,418,2],[526,468,4],[601,455,3],[692,463,2],[759,503,0]],
    [[483,449,4],[542,518,7],[626,538,5],[705,521,2],[749,490,0]],
    [[506,483,2],[561,548,4],[628,582,2],[696,577,1],[749,543,0]],
    [[253,265,.4],[289,309,.9],[370,350,1.5],[456,363,.8],[546,324,0]]
  ]
  // Sample a cubic spline once. Cache the normals so the ink strokes keep their taper.
  function sample(knots) {
    const result = []
    for (let j=0; j<knots.length-1; j++) {
      const a=knots[j-1] || knots[j], b=knots[j], c=knots[j+1], d=knots[j+2] || c
      for (let k=0; k<16; k++) {
        const u=k/16
        result.push(b.map((v,i)=>v+.5*u*(c[i]-a[i]+u*(2*a[i]-5*v+4*c[i]-d[i]+u*(3*(v-c[i])+d[i]-a[i])))))
      }
    }
    result.push(knots.at(-1))
    return result.map(([x,y,r],i)=>{
      const before=result[i-1]||result[i], after=result[i+1]||result[i]
      const dx=after[0]-before[0], dy=after[1]-before[1], length=Math.hypot(dx,dy)
      return {x,y,r,nx:-dy/length,ny:dx/length,t:i/(result.length-1),px:x,py:y}
    })
  }
  const strands=locks.map(sample)
  function stroke(points,offset,width,spread,color) {
    ctx.beginPath()
    for (const side of [1,-1]) {
      for (let j=0;j<points.length;j++) {
        const p=points[side===1?j:points.length-1-j]
        const n=p.r*(offset+side*width)+p.fan*spread
        ctx.lineTo(p.px+p.nx*n,p.py+p.ny*n)
      }
    }
    ctx.fillStyle=color
    ctx.fill()
  }
  function paint(time) {
    ctx.clearRect(0,0,700,700)
    strands.forEach((points,i)=>{
      const phase=i*.57
      for (const p of points) {
        // The gust travels from the roots to the ends. Fine flyaways lag the heavier locks.
        const t=p.t, s=time-1.9*t-.12*i
        const gust= Math.sin(1.64*s)+.38*Math.sin(2.85*s+phase)+.15*Math.sin(4.3*s-phase)
        const bend=t*t*(3-2*t)*(i===11?8:21+i%4*4)
        p.px=p.x+bend*.17*Math.cos(1.64*s+phase)
        p.py=p.y+bend*gust
        p.fan=Math.sin(Math.PI*t)*(.7+.3*Math.sin(3*s+phase))
      }
      stroke(points,0,1,0,'#101013')
      stroke(points,-.57,.065,0,'rgba(241,239,232,.54)')
      stroke(points,.32,.033,1,'rgba(252,250,247,.42)')
      for(const side of [-1,1]) {
        stroke(points,side*1.15,.075,side*3,'#161617')
        stroke(points,side*1.38,.046,side*10,'rgba(20,20,22,.85)')
      }
    })
  }
  let elapsed=0, last=0, frame=0
  function tick(now) {
    if(last) elapsed+=Math.min(now-last,60)/1000
    last=now
    paint(elapsed)
    frame=requestAnimationFrame(tick)
  }
  function syncAnimation() {
    cancelAnimationFrame(frame)
    last=0
    if(reduced.matches) ctx.clearRect(0,0,700,700)
    else if(!document.hidden && !wind.matches('.paused,.away')) frame=requestAnimationFrame(tick)
  }
  new ResizeObserver(()=>{
    const size=Math.min(1600,Math.ceil(canvas.clientWidth*devicePixelRatio))
    canvas.width=canvas.height=size
    ctx.setTransform(size/700,0,0,size/700,0,0)
    if(!reduced.matches) paint(elapsed)
  }).observe(canvas)
  new MutationObserver(syncAnimation).observe(wind,{attributes:true,attributeFilter:['class']})
  document.addEventListener('visibilitychange',syncAnimation)
  reduced.addEventListener('change',syncAnimation)
  syncAnimation()
})()
