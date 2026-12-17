import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowUpRight, Github, Linkedin, Menu, X, Sparkles, Orbit, Cpu, Layers3, Mail, Volume2 } from 'lucide-react'
import World from './World'

const nav = [{ label: 'About', id: 'about' }, { label: 'Work', id: 'work' }, { label: 'Approach', id: 'approach' }, { label: 'Contact', id: 'contact' }]
const projects = [
  { n: '01', type: 'PRODUCT · ACCESSIBILITY', title: 'Playground Life', desc: 'An AAC-enabled guided-play platform designed to help therapists and families create meaningful moments of learning.', tags: ['Product thinking', 'Accessibility', 'Full-stack'], url: 'https://playground-life.com', tone: 'mint' },
  { n: '02', type: 'OPERATIONS · INFRASTRUCTURE', title: 'IT & systems operations', desc: 'Keeping people, platforms, networks, and services connected through thoughtful systems administration and support.', tags: ['Linux', 'Networking', 'Service delivery'], url: 'https://github.com/erionbeka', tone: 'violet' },
  { n: '03', type: 'COMMERCE · SIDE PROJECT', title: 'Nexio Tech', desc: 'Exploring a clean, useful digital storefront experience for technology products and everyday needs.', tags: ['E-commerce', 'UX', 'Engineering'], url: 'https://github.com/erionbeka', tone: 'blue' },
]
function Eyebrow({ children }: { children: React.ReactNode }) { return <div className="eyebrow"><span />{children}</div> }
function App() {
  const [menu, setMenu] = useState(false)
  const [scroll, setScroll] = useState(0)
  const reduced = useReducedMotion()
  useEffect(() => {
    const update = () => setScroll(window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight))
    window.addEventListener('scroll', update, { passive: true }); update()
    return () => window.removeEventListener('scroll', update)
  }, [])
  const jump = (id: string) => { document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); setMenu(false) }
  return <main>
    <World />
    <div className="progress"><span style={{ transform: `scaleX(${scroll})` }} /></div>
    <header className="topbar">
      <a className="brand" href="#home" onClick={e => { e.preventDefault(); jump('home') }}><span className="brand-mark">E.</span><span>ERION BEKA<small>INDEPENDENTLY CURIOUS</small></span></a>
      <nav className={menu ? 'nav open' : 'nav'}>{nav.map(item => <button key={item.id} onClick={() => jump(item.id)}>{item.label}</button>)}</nav>
      <a className="top-cta" href="https://github.com/erionbeka" target="_blank" rel="noreferrer">Explore GitHub <ArrowUpRight size={15}/></a>
      <button className="menu-toggle" aria-label="Toggle navigation" onClick={() => setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button>
    </header>
    <section className="hero section" id="home">
      <div className="hero-copy">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}><Eyebrow>WELCOME TO MY UNIVERSE</Eyebrow></motion.div>
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.12 }}>Curiosity is<br/>my <em>compass.</em></motion.h1>
        <motion.p className="hero-intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}>I’m Erion — an IT professional, systems thinker, and builder exploring where technology meets real human needs.</motion.p>
        <motion.div className="hero-actions" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
          <button className="button-primary" onClick={() => jump('work')}>Explore my work <ArrowUpRight size={17}/></button>
          <button className="button-quiet" onClick={() => jump('about')}>Get to know me <ArrowDown size={16}/></button>
        </motion.div>
      </div>
      <div className="hero-side"><div className="orbit-label"><Orbit size={16}/> CURRENT ORBIT</div><p>Technology<br/><b>with intention.</b></p><span>Prishtina, Kosovo · Open to possibilities</span></div>
      <div className="hero-bottom"><span>SCROLL TO EXPLORE</span><div className="scroll-line"/></div>
      <div className="hero-index">01 <span>—</span> 05</div>
    </section>
    <section className="section about-section" id="about">
      <div className="section-meta"><span>01 / THE EXPLORER</span><span>ABOUT ME</span></div>
      <div className="about-grid">
        <div><Eyebrow>A LITTLE CONTEXT</Eyebrow><h2>Grounded in systems.<br/><em>Driven by possibility.</em></h2></div>
        <div className="about-copy"><p className="lead">I work at the intersection of people, technology, and the systems that help good work happen.</p><p>My day-to-day world is IT operations: supporting users, maintaining services, troubleshooting complex issues, and making technology feel dependable. Beyond that, I enjoy turning ideas into products — learning by building, refining, and shipping.</p><p>I believe the best technology is not the loudest. It is the kind that quietly removes friction and gives people room to do more.</p></div>
      </div>
      <div className="principles"><div><Cpu/><b>Think in systems</b><span>Understand the whole, not just the symptom.</span></div><div><Layers3/><b>Build with purpose</b><span>Make useful things for real people.</span></div><div><Sparkles/><b>Stay curious</b><span>Keep learning, testing, and improving.</span></div></div>
    </section>
    <section className="section work-section" id="work">
      <div className="section-meta"><span>02 / WORLDS BUILT</span><span>SELECTED FOCUS</span></div>
      <div className="work-heading"><div><Eyebrow>IDEAS INTO REALITY</Eyebrow><h2>Different worlds.<br/><em>One curious mind.</em></h2></div><p>A few places where I put that curiosity to work — from dependable infrastructure to products built around people.</p></div>
      <div className="project-list">{projects.map(p => <a className={`project ${p.tone}`} href={p.url} target="_blank" rel="noreferrer" key={p.n}><div className="project-number">{p.n}</div><div className="project-main"><span className="project-type">{p.type}</span><h3>{p.title}</h3><p>{p.desc}</p><div className="tags">{p.tags.map(t => <span key={t}>{t}</span>)}</div></div><div className="project-link"><ArrowUpRight/></div><div className="project-glow"/></a>)}</div>
    </section>
    <section className="section approach-section" id="approach">
      <div className="section-meta"><span>03 / HOW I WORK</span><span>MY NORTH STAR</span></div>
      <div className="approach-content"><Eyebrow>THE WAY FORWARD</Eyebrow><h2>Make it work.<br/><em>Make it matter.</em></h2><p>I value clarity over complexity, steady progress over noise, and solutions that respect the people who rely on them.</p><div className="approach-steps"><div><span>01</span><b>Listen first</b><p>Understand the people, context, and actual problem.</p></div><div><span>02</span><b>Find the signal</b><p>Separate what matters from what merely looks urgent.</p></div><div><span>03</span><b>Improve continuously</b><p>Ship thoughtfully, learn from reality, and iterate.</p></div></div></div>
    </section>
    <section className="section contact-section" id="contact">
      <div className="section-meta"><span>04 / NEXT ORBIT</span><span>LET’S CONNECT</span></div>
      <div className="contact-inner"><Eyebrow>THE NEXT CHAPTER STARTS SOMEWHERE</Eyebrow><h2>Have a good<br/><em>question?</em></h2><p>I'm always interested in thoughtful conversations, useful ideas, and opportunities to make technology work better for people.</p><a className="button-primary" href="https://github.com/erionbeka" target="_blank" rel="noreferrer"><Github size={17}/> Find me on GitHub <ArrowUpRight size={16}/></a><div className="socials"><a href="https://github.com/erionbeka" target="_blank" rel="noreferrer"><Github/> GitHub <ArrowUpRight size={13}/></a><span> <Linkedin size={15}/> LinkedIn profile coming soon</span></div></div>
      <footer><a className="brand" href="#home" onClick={e => {e.preventDefault();jump('home')}}><span className="brand-mark">E.</span><span>ERION BEKA<small>INDEPENDENTLY CURIOUS</small></span></a><span>BUILT WITH CURIOSITY · 2026</span><button className="sound-note" title="Sound experience is not enabled"><Volume2 size={14}/> SOUND OFF</button></footer>
    </section>
  </main>
}
export default App