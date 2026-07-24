/* ── Scroll reveal + counter animations ─────────────────────────────────── */
const POSTS_DIR = 'posts/'

// ── Reveal on scroll ────────────────────────────────────────────────────
function initReveal () {
  const els = document.querySelectorAll('.reveal')
  if (!els.length) return

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible')
        io.unobserve(e.target)
      }
    })
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })

  els.forEach(el => io.observe(el))
}

// ── Animated counters ──────────────────────────────────────────────────
function animateCount (el, target) {
  const duration = 1800
  const start = performance.now()
  const isFloat = target % 1 !== 0

  function step (now) {
    const elapsed = now - start
    const progress = Math.min(elapsed / duration, 1)
    // ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3)
    const current = eased * target
    el.textContent = isFloat ? current.toFixed(1) : Math.round(current)
    if (progress < 1) requestAnimationFrame(step)
    else el.textContent = isFloat ? target.toFixed(1) : target
  }
  requestAnimationFrame(step)
}

function initCounters () {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const target = parseFloat(e.target.dataset.count)
        animateCount(e.target, target)
        io.unobserve(e.target)
      }
    })
  }, { threshold: 0.5 })

  document.querySelectorAll('[data-count]').forEach(el => io.observe(el))
}

// ── Animated skill bars ────────────────────────────────────────────────
function initSkillBars () {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.querySelectorAll('.skill-fill, .exp-fill').forEach(bar => {
          bar.style.width = bar.dataset.w + '%'
        })
        io.unobserve(e.target)
      }
    })
  }, { threshold: 0.3 })

  document.querySelectorAll('.skill-bars, .expertise-card').forEach(el => io.observe(el))
}

// ── Theme toggle ───────────────────────────────────────────────────────────
function initTheme () {
  const toggle = document.getElementById('themeToggle')
  if (!toggle) return

  // Apply saved preference
  const saved = localStorage.getItem('theme') || 'light'
  document.documentElement.setAttribute('data-theme', saved)

  toggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme')
    const next = current === 'dark' ? 'light' : 'dark'
    document.documentElement.setAttribute('data-theme', next)
    localStorage.setItem('theme', next)
  })
}

// ── Mobile nav ────────────────────────────────────────────────────────
function initMobileNav () {
  const toggle = document.getElementById('mobileToggle')
  const menu = document.getElementById('mobileMenu')
  if (!toggle || !menu) return

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open')
    toggle.setAttribute('aria-expanded', isOpen)
  })

  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open')
      toggle.setAttribute('aria-expanded', 'false')
    })
  })
}

// ── Active nav on scroll ──────────────────────────────────────────────
function initActiveNav () {
  const sections = document.querySelectorAll('section[id]')
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]')

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        navLinks.forEach(a => {
          a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id)
        })
      }
    })
  }, { threshold: 0.4 })

  sections.forEach(s => io.observe(s))
}

// ── Posts ──────────────────────────────────────────────────────────────
async function loadPosts () {
  const list = document.getElementById('posts-list')
  if (!list) return

  try {
    const res = await fetch(POSTS_DIR + 'index.json')
    if (!res.ok) throw new Error()
    const posts = await res.json()
    renderPosts(posts)
  } catch {
    list.innerHTML = '<p class="no-posts">Writing coming soon.</p>'
  }
}

function renderPosts (posts) {
  const list = document.getElementById('posts-list')
  if (!list) return

  if (!posts || posts.length === 0) {
    list.innerHTML = '<p class="no-posts">Writing coming soon.</p>'
    return
  }

  list.innerHTML = posts.map(post => `
    <a href="post.html?p=${encodeURIComponent(post.file)}" class="post-card">
      <div class="post-meta">
        <span class="post-date">${formatDate(post.date)}</span>
        ${post.tags && post.tags[0] ? `<span class="post-tag">${post.tags[0]}</span>` : ''}
      </div>
      <div class="post-title">${escapeHtml(post.title)}</div>
      ${post.excerpt ? `<div class="post-excerpt">${escapeHtml(post.excerpt)}</div>` : ''}
      <div class="post-card-link">Read more →</div>
    </a>
  `).join('')
}

function formatDate (dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

function escapeHtml (s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

// ── Single post view ──────────────────────────────────────────────────
async function loadPost () {
  const params = new URLSearchParams(window.location.search)
  const file = params.get('p')
  if (!file) { renderPostError(); return }

  try {
    const res = await fetch(POSTS_DIR + file)
    if (!res.ok) throw new Error()
    const text = await res.text()
    const { data, content } = parseFrontMatter(text)
    renderPost(data, content)
  } catch {
    renderPostError()
  }
}

function parseFrontMatter (text) {
  const m = text.match(/^---\n([\s\S]+?)\n---\n([\s\S]*)$/)
  if (!m) return { data: {}, content: text }

  const data = {}
  const lines = m[1].split('\n')
  let currentKey = null
  let currentArr = []

  lines.forEach(line => {
    if (line.startsWith('  - ')) {
      currentArr.push(line.replace(/^  - /, '').trim().replace(/^["']|["']$/g, ''))
    } else {
      if (currentKey) data[currentKey] = currentArr.length ? [...currentArr] : currentVal
      const colonIdx = line.indexOf(':')
      if (colonIdx > 0) {
        currentKey = line.slice(0, colonIdx).trim()
        const val = line.slice(colonIdx + 1).trim().replace(/^["']|["']$/g, '')
        currentVal = val
        currentArr = []
      }
    }
  })
  if (currentKey) data[currentKey] = currentArr.length ? [...currentArr] : currentVal

  return { data, content: m[2] }
}

function renderPost (data, content) {
  document.title = data.title + ' — Thomas Kutty Joseph'
  const titleEl = document.getElementById('post-title')
  if (titleEl) titleEl.textContent = data.title
  const metaEl = document.getElementById('post-meta')
  if (metaEl) {
    metaEl.innerHTML = `
      <span class="post-date">${formatDate(data.date)}</span>
      ${data.tags ? `<span class="post-tag">${Array.isArray(data.tags) ? data.tags[0] : data.tags}</span>` : ''}
    `
  }
  const bodyEl = document.getElementById('post-body')
  if (bodyEl) bodyEl.innerHTML = parseContent(content)
  const backEl = document.getElementById('back-link')
  if (backEl) backEl.href = 'index.html#writing'
}

function renderPostError () {
  const el = document.getElementById('post-title')
  if (el) el.textContent = 'Post not found'
  const bodyEl = document.getElementById('post-body')
  if (bodyEl) bodyEl.innerHTML = '<p class="no-posts">This post could not be loaded.</p>'
}

function parseContent (md) {
  return md
    .replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) =>
      `<pre><code class="lang-${lang}">${escapeHtml(code.trim())}</code></pre>`)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>[\s\S]*?<\/li>\n?)+/g, '<ul>$&</ul>')
    .replace(/\n\n([^<\n][\s\S]*?)(?=\n\n|$)/g, (_, p) => `<p>${p.replace(/\n/g, ' ')}</p>`)
    .replace(/\n/g, '<br/>')
    .replace(/<p><br\/>/g, '<p>')
}

// ── Year ──────────────────────────────────────────────────────────────
const yearEl = document.getElementById('year')
if (yearEl) yearEl.textContent = new Date().getFullYear()

// ── Bootstrap ─────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initTheme()
  initMobileNav()

  if (document.getElementById('posts-list')) {
    loadPosts()
    initReveal()
    initCounters()
    initSkillBars()
  } else if (document.getElementById('post-body')) {
    loadPost()
  } else {
    initReveal()
    initCounters()
    initSkillBars()
    initActiveNav()
  }
})
