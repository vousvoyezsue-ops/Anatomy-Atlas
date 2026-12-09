import { useEffect, useState } from 'react'
import Drill from './Drill.jsx'
import { loadAnatomy } from './anatomy.js'
import { STRUCTURES } from './data/structures.js'
import { TEETH } from './data/teeth.js'

const MODEL_URL = `${import.meta.env.BASE_URL}${import.meta.env.VITE_MODEL_FILE ?? 'anatomy.glb'}`

// Each drill has its own address, so it can be opened or shared directly:
// #splanchnology, #teeth. The bare page is the opening page.
const DRILLS = {
  splanchnology: {
    mark: 'Splanchnology',
    title: 'Splanchnology',
    blurb: 'Structures from Splanchnology 1 & 2, by syllabus question',
    count: STRUCTURES.length,
  },
  teeth: {
    mark: 'Teeth',
    title: 'Teeth',
    blurb: 'Each permanent tooth by side and jaw — right upper first molar, or 16',
    count: TEETH.length,
  },
}

const route = () => {
  const hash = window.location.hash.slice(1)
  return hash in DRILLS ? hash : ''
}

function Home() {
  return (
    <main className="page home">
      <header className="top">
        <span className="mark">Anatomy</span>
      </header>
      <nav className="doors" aria-label="Choose a drill">
        {Object.entries(DRILLS).map(([key, d]) => (
          <a key={key} className="door" href={`#${key}`}>
            <span className="door-title">{d.title}</span>
            <span className="door-blurb">{d.blurb}</span>
            <span className="door-count">{d.count}</span>
          </a>
        ))}
      </nav>
      <footer className="credit">
        3D models: BodyParts3D 4.0 &amp; 3.0 © DBCLS, CC BY-SA 2.1 JP (re-oriented, simplified, names modified)
      </footer>
    </main>
  )
}

export default function App() {
  const [page, setPage] = useState(route)
  const [anatomy, setAnatomy] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const onHash = () => setPage(route())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Start loading the model on the opening page, so a drill opens ready.
  useEffect(() => {
    loadAnatomy(MODEL_URL).then(setAnatomy, () => setFailed(true))
  }, [])

  if (!page) return <Home />
  return <Drill key={page} mode={page} mark={DRILLS[page].mark} anatomy={anatomy} failed={failed} />
}
