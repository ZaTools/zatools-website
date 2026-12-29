(() => {
  const root = document.documentElement
  const picker = document.querySelector('.locale')
  const nav = document.querySelector('#nav')
  const toggle = document.querySelector('.mobile')
  const links = [...picker.querySelectorAll('a[hreflang]')]
  const file = location.protocol === 'file:'
  function localPage(link) {
    const target = new URL(link.href)
    if (file && target.pathname.endsWith('/')) target.pathname += 'index.html'
    target.hash = location.hash
    return target.href
  }

  // Explicit locale URLs always take precedence over language detection.
  if (root.dataset.root === '1') {
    let match
    for (const lang of navigator.languages || [navigator.language]) {
      let code = lang.toLowerCase().split('-')[0]
      if (code === 'zh' && !/hans/i.test(lang) && /hant|tw|mo|hk/i.test(lang)) code = 'zh-Hant'
      match = links.find(a => a.hreflang === code)
      if (match) break
    }
    if (!match) match = links.find(a => a.hreflang === 'en')
    if (match && match.hreflang !== root.lang) {
      location.replace(localPage(match))
      return
    }
  }
  const closeNav = () => {
    nav.classList.remove('open')
    toggle.setAttribute('aria-expanded', 'false')
  }
  const updateLinks = () => links.forEach(a => {a.href = localPage(a)})
  updateLinks()
  window.addEventListener('hashchange',updateLinks)
  picker.addEventListener('toggle', () => {if(picker.open) closeNav()})
  toggle.addEventListener('click', () => {
    picker.open = false
    const open = nav.classList.toggle('open')
    toggle.setAttribute('aria-expanded',String(open))
    if (open) nav.querySelector('a').focus({preventScroll:true})
  })
  document.addEventListener('click', e => {
    if(!picker.contains(e.target)) picker.open=false
    if(!toggle.contains(e.target)) closeNav()
  })
  document.addEventListener('keydown', e => {
    if(e.key !== 'Escape')return
    if(picker.open) {picker.open=false; picker.querySelector('summary').focus()}
    if(nav.classList.contains('open')) {closeNav();toggle.focus()}
  })
  document.querySelectorAll('.choices button').forEach(button => {
    button.addEventListener('click', () => {
      for (const el of document.querySelectorAll('.choices button')) el.setAttribute('aria-pressed',String(el===button))
      for (const el of document.querySelectorAll('#terms-body span')) el.hidden=el.lang !== button.dataset.name
    })
  })

  // Keep the native disclosures and links usable without JavaScript.
  const tour = document.querySelector('.walkthrough')
  if (!tour) return
  const steps = [...tour.querySelectorAll('details.step')]
  const stage = document.createElement('div')
  stage.className = 'stage'
  const wide = matchMedia('(min-width: 801px)')
  const shots = steps.map(step => step.querySelector('.shot'))
  let active = 0
  function showStep(index) {
    active = index
    if (!wide.matches) return
    steps.forEach((step, i) => {
      if (step.open !== (i === index)) step.open = i === index
    })
    const shot = shots[index]
    if (!stage.contains(shot)) {
      shot.querySelector('img').loading = 'eager'
      stage.replaceChildren(shot)
    }
  }
  function arrange() {
    tour.classList.toggle('enhanced', wide.matches)
    if (wide.matches) {
      tour.append(stage)
      shots.forEach(shot => shot.remove())
      showStep(active)
    } else {
      stage.remove()
      steps.forEach((step, i) => step.querySelector('.step-body').append(shots[i]))
    }
  }
  steps.forEach((step, i) => {
    step.addEventListener('toggle', () => {
      if (step.open) showStep(i)
    })
    step.querySelector('summary').addEventListener('click', e => {
      if (wide.matches) {
        e.preventDefault()
        showStep(i)
      }
    })
  })
  arrange()
  if (wide.addEventListener) wide.addEventListener('change', arrange)
  else wide.addListener(arrange)

  const viewer = document.getElementById('viewer')
  if (viewer && viewer.showModal) {
    const content = viewer.querySelector('.expanded')
    shots.forEach(shot => shot.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
      e.preventDefault()
      const img = new Image()
      img.alt = shot.querySelector('img').alt
      img.src = shot.href
      content.replaceChildren(img)
      viewer.showModal()
      viewer.scrollTop = 0
      content.scrollTop = 0
    }))
    viewer.addEventListener('click', e => {
      if (e.target === viewer) viewer.close()
    })
    viewer.addEventListener('close', () => content.replaceChildren())
  }
})()
