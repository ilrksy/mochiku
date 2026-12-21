const dialog = document.querySelector('dialog')
dialog.querySelector('nav').append(...[...document.querySelectorAll('header nav a,.source')].map(link => link.cloneNode(true)))
document.querySelector('.menu').onclick = () => dialog.showModal()
dialog.onclick = event => {
  if (event.target.closest('a,button') || event.target === dialog) dialog.close()
}
const features = [
  ['Library Spotlight','Turn on Spotlight in Library settings to find titles based on the genres you read most, including books already in your backlog.','01_library_spotlight'],
  ['Reader Passport','Flip your 3D passport to see your reader ID and barcode. Collect eight stamps as you reach reading milestones.','03_passport_verified'],
  ['Story Recap','Revisit your month or year in eight slides, from your busiest days to your reading pace.','04_recap_tempo'],
  ['Thermal Receipt','Look back at your most-read titles, hours and chapter totals on a vintage paper receipt.','05_recap_receipt'],
  ['Top 5 & Collage','See which five titles led your reading list and revisit your favourites in a twelve-cover collage.','08_top_leaderboard'],
  ['Profile hub','Open your passport, reading stats and creative tools from the More tab.','02_more_profile_hub']
]
const wind = document.querySelector('.wind')
const pause = document.querySelector('#motion')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
// A few separate currents let the petals travel around the face.
for (let i = 0; i < 22; i++) {
  const petal = document.createElement('i')
  const duration = 6 + (i * 7 % 13) / 2
  petal.style.cssText = [
    '--x:'+[-12,36,55,8,48][i%5]+'%',
    '--y:'+([8,1,38,74,63][i%5]+(i*13%19))+'%',
    '--size:'+(7+i*7%12)+'px',
    '--duration:'+duration+'s',
    '--delay:-'+(i*0.618%1)*duration+'s',
    '--lift:'+(-4-i%6)+'vw'
  ].join(';')
  wind.append(petal)
}
pause.onclick = () => {
  const stopped = wind.classList.toggle('paused')
  pause.textContent = stopped ? '▷' : 'Ⅱ'
  pause.title = stopped ? 'Play animation' : 'Pause animation'
  pause.setAttribute('aria-label',pause.title)
}
new IntersectionObserver(([entry]) => {
  wind.classList.toggle('away',!entry.isIntersecting)
}).observe(wind)

const carousel = document.querySelector('#features')
const stage = carousel.querySelector('.stage')
const strip = stage.querySelector('.slides')
const steps = stage.querySelector('.steps')
const prev = stage.querySelector('#prev')
const next = stage.querySelector('#next')
const last = features.length - 1
let current = -1
const number = n => String(n).padStart(2,'0')
carousel.style.setProperty('--count',last)
features.forEach(([title,description,image],index) => {
  const slide = document.createElement('div')
  slide.className = 'slide'
  slide.setAttribute('role','group')
  slide.setAttribute('aria-label',(index+1)+' of '+features.length)
  slide.innerHTML = '<div class="description"><span>'+number(index+1)+' / '+number(features.length)+'</span><h3>'+title+'</h3><p>'+description+'</p></div><figure class="plate"><img draggable="false"></figure>'
  const shot = slide.querySelector('img')
  shot.src = 'media/showcase/'+image+'.png'
  shot.alt = title
  strip.append(slide)
  const dot = document.createElement('button')
  dot.setAttribute('aria-label',title)
  dot.title = title
  dot.onclick = () => go(index)
  steps.append(dot)
})
function show(index){
  if (current === index) return
  current = index
  Array.from(strip.children).forEach((slide,i) => {
    slide.style.setProperty('--side',Math.sign(i-index))
    slide.setAttribute('aria-hidden',i !== index)
    steps.children[i].setAttribute('aria-current',i === index)
  })
  prev.disabled = !index
  next.disabled = index === last
}
const travel = () => carousel.offsetHeight - stage.offsetHeight
function go(index){
  const target = Math.min(last,Math.max(0,index))
  if (travel()>2) {
    window.scrollTo({top:scrollY+carousel.getBoundingClientRect().top+travel()*target/last,behavior:'instant'})
  }
  show(target)
}
prev.onclick = () => go(current-1)
next.onclick = () => go(current+1)
stage.onkeydown = event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight'){
    event.preventDefault()
    go(current+(event.key === 'ArrowLeft' ? -1 : 1))
  }
}
let start
stage.addEventListener('touchstart',e => {start=e.touches[0]}, {passive:true})
stage.addEventListener('touchend',e => {
  if (!start) return
  const dx = start.clientX-e.changedTouches[0].clientX
  const dy = start.clientY-e.changedTouches[0].clientY
  if (Math.abs(dx)>45 && Math.abs(dx)>1.5*Math.abs(dy)) go(current+Math.sign(dx))
  start = null
},{passive:true})
function sync(){
  const distance = travel()
  if(distance>2){
    const progress = Math.min(1,Math.max(0,-carousel.getBoundingClientRect().top/distance))
    show(Math.round(progress*last))
  }
}
show(0)
sync()
window.addEventListener('scroll',sync,{passive:true})
window.addEventListener('resize',sync)
reduced.addEventListener('change',sync)
const enter = new IntersectionObserver(entries => {
  for(const entry of entries) entry.target.classList.toggle('visible',entry.isIntersecting)
},{threshold:0.08})
document.querySelectorAll('#studios article,#about,#download').forEach(el=>enter.observe(el))

const build = document.querySelector('#build')
const apk = document.querySelector('#apk')
const release = document.querySelector('#release')
const repo = 'https://github.com/sky4302/mochiku/releases/'
let assets = []
function updateLink(){
  const file = 'Mochiku-'+build.value+'.apk'
  document.querySelector("#filename").value = file
  apk.href = assets.find(a => a.name === file)?.browser_download_url || repo+'latest/download/'+file
}
build.onchange = updateLink
if (location.protocol !== 'file:') fetch('https://api.github.com/repos/sky4302/mochiku/releases/latest').then(response => {
  if(response.ok) return response.json()
}).then(data => {
  if (!data?.assets?.some(a => a.name === 'Mochiku-Universal.apk')) return
  assets = data.assets
  release.textContent = data.tag_name+' release notes ↗'
  release.href = data.html_url
  for(const option of build.options) option.disabled = !assets.some(a => a.name === 'Mochiku-'+option.value+'.apk')
  if (build.selectedOptions[0]?.disabled) build.selectedIndex = 0
  updateLink()
}).catch(() => { /* The stable GitHub latest links work without the API. */ })
