import { useLayoutEffect, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { stage } from './anatomy.js'

// How much of the screen the framed region fills.
const FRAME = 1.25
// Swaying cards (teeth): seen a little from above, so the occlusal surface
// shows, and rocked at most this far (radians) either way.
const TILT = 0.2
const SWAY = 0.55

function Body({ anatomy, card }) {
  const pivot = useRef()
  const [framing, setFraming] = useState(null)

  const clock = useRef(0)

  useLayoutEffect(() => {
    setFraming(stage(anatomy, card))
    pivot.current.rotation.set(card.sway ? TILT : 0, 0, 0)
    clock.current = 0
  }, [anatomy, card])

  useFrame((_, dt) => {
    if (card.sway) {
      // Rock from side to side, never past a three-quarter view.
      clock.current += dt
      pivot.current.rotation.y = Math.sin(clock.current * 0.45) * SWAY
    } else pivot.current.rotation.y += dt * 0.3
  })

  const scale = framing ? FRAME / framing.view : 1
  const offset = framing ? framing.centre.clone().multiplyScalar(-1) : undefined

  // An upper tooth is turned crown up, like a lower one, so the jaw has to be
  // told from its shape. It turns about the left–right axis, a rotation and
  // not a mirror image: the patient's right stays on screen left and the
  // mesial side still faces the midline.
  const flip = card.tooth?.jaw === 'upper' ? Math.PI : 0

  return (
    <group ref={pivot} scale={scale}>
      <group rotation-x={flip}>
        <group position={offset}>
          <primitive object={anatomy.root} />
        </group>
      </group>
    </group>
  )
}

export default function Specimen({ anatomy, card }) {
  return (
    <>
      {card.sway && (
        <p className="sides" aria-hidden>
          <span>R</span>
          <span>L</span>
        </p>
      )}
      <Canvas camera={{ position: [0, 0.1, 2.4], fov: 32 }} dpr={[1, 2]}>
        <hemisphereLight args={['#ffffff', '#b9b2a6', 1.1]} />
        <directionalLight position={[2.5, 3, 2]} intensity={1.6} />
        <directionalLight position={[-3, 1, -2]} intensity={0.5} />
        <Body anatomy={anatomy} card={card} />
        <OrbitControls enablePan={false} enableZoom={false} rotateSpeed={0.6} />
      </Canvas>
    </>
  )
}
