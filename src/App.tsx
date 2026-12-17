import { useState } from 'react'
import { ArrowUpRight, Compass, ExternalLink, Gauge, Map, RotateCcw, Volume2, X } from 'lucide-react'
import World, { type Project } from './World'

function App() {
  const [started, setStarted] = useState(false)
  const [selected, setSelected] = useState<Project | null>(null)
  const [mapOpen, setMapOpen] = useState(false)
  const tap = (key: string, pressed: boolean) => {
    window.dispatchEvent(new KeyboardEvent(pressed ? 'keydown' : 'keyup', { key }))
  }
  const reset = () => { setSelected(null); setStarted(true); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r' })); window.dispatchEvent(new KeyboardEvent('keyup', { key: 'r' })) }
  return <main className="game-shell">
    <World onDiscover={setSelected} />
    <div className="game-grain" />
    <header className="game-top">
      <a className="game-brand" href="https://github.com/erionbeka" target="_blank" rel="noreferrer"><span className="brand-orb">E</span><span>ERION BEKA<small>INDEPENDENTLY CURIOUS</small></span></a>
      <div className="game-coordinate"><span className="live-dot" /> OPEN WORLD <span>·</span> KOSOVO, EARTH</div>
      <button className="icon-control" onClick={() => setMapOpen(!mapOpen)} aria-label="Open world map"><Map size={17}/></button>
    </header>
    <div className="game-title"><span>AN INTERACTIVE PORTFOLIO</span><h1>Find your<br/><em>own route.</em></h1></div>
    <div className="game-bottom-left"><span className="speed-mark"><Gauge size={15}/> FREE ROAM</span><span>WASD / ARROWS TO DRIVE</span><span>SHIFT BOOST · SPACE BRAKE · E EXPLORE</span></div>
    <div className="game-bottom-right"><span>01 — 04</span><span>THE WORLD IS YOURS TO EXPLORE</span></div>
    {!started && <div className="intro-screen"><div className="intro-kicker"><Compass size={15}/> A SMALL WORLD BY ERION BEKA</div><h2>Take the<br/><em>scenic route.</em></h2><p>Four destinations. One curious mind.<br/>Take the wheel and see where it leads.</p><button className="start-button" onClick={() => setStarted(true)}>ENTER THE WORLD <ArrowUpRight size={17}/></button><span className="intro-hint">BEST EXPERIENCED WITH A KEYBOARD</span></div>}
    {started && <div className="drive-hint"><span className="keycap">W</span><span className="keycap">A</span><span className="keycap">S</span><span className="keycap">D</span><span>DRIVE</span></div>}
    {mapOpen && <aside className="map-panel"><div className="panel-head">DESTINATIONS <button onClick={() => setMapOpen(false)}><X size={16}/></button></div>{[
      ['PLAYGROUND LIFE','A world built around people'],
      ['SYSTEMS OUTPOST','Infrastructure & IT operations'],
      ['NEXIO TECH','A digital marketplace'],
      ['THE WORKSHOP','Experiments & ideas'],
    ].map((p, i) => <button className="map-destination" key={p[0]} onClick={() => { setSelected(({ id: ['playground','systems','nexio','workshop'][i], name: p[0], subtitle: p[1], description: ['An AAC-enabled guided-play platform connecting therapists, families and meaningful moments of learning.','IT operations, Linux, networking, service reliability and the everyday work of making technology dependable.','An independent e-commerce experiment focused on a clean, useful shopping experience for technology products.','Experiments, prototypes and ideas explored through making, testing and continuous learning.'][i], url: ['https://playground-life.com','https://github.com/erionbeka','https://github.com/erionbeka','https://github.com/erionbeka'][i], color: ['#ffbd70','#70d9ff','#c5a2ff','#83edc7'][i], position: [0,0,0] } as Project)); setMapOpen(false) }}><span>0{i+1}</span><b>{p[0]}</b><small>{p[1]}</small><ArrowUpRight size={14}/></button>)}</aside>}
    {selected && <div className="discovery-backdrop" onClick={() => setSelected(null)}><section className="discovery-card" onClick={e => e.stopPropagation()}><button className="close-discovery" onClick={() => setSelected(null)} aria-label="Close"><X/></button><span className="discovery-kicker">DESTINATION DISCOVERED</span><h2>{selected.name}</h2><h3>{selected.subtitle}</h3><p>{selected.description}</p><a href={selected.url} target="_blank" rel="noreferrer">EXPLORE PROJECT <ExternalLink size={15}/></a></section></div>}
    <div className="touch-controls">
      <div className="touch-steer"><button onPointerDown={() => tap('a', true)} onPointerUp={() => tap('a', false)} onPointerLeave={() => tap('a', false)}>←</button><button onPointerDown={() => tap('d', true)} onPointerUp={() => tap('d', false)} onPointerLeave={() => tap('d', false)}>→</button></div>
      <div className="touch-drive"><button onPointerDown={() => tap('w', true)} onPointerUp={() => tap('w', false)} onPointerLeave={() => tap('w', false)}>GO</button><button onPointerDown={() => tap('shift', true)} onPointerUp={() => tap('shift', false)} onPointerLeave={() => tap('shift', false)}>BOOST</button></div>
    </div>
    <div className="sound-indicator"><Volume2 size={14}/> SOUND OFF</div>
  </main>
}
export default App
