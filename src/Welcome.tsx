import { useEffect, useRef, useState } from 'react'
import { welcomeDefaults } from './a11y'
import { useFocusTrap } from './useFocusTrap'
import { CuisinePicker, DietPicker } from './CuisinePicker'
import { liveCuisines } from './data/cuisines'
import { MeasurePreview } from './Measure'

/**
 * First visit: up to two short questions. Asks only what hasn't been answered yet,
 * so people who already chose pictures are only asked about cuisines.
 */
export function Welcome({ askCuisines, askVisual, onCuisines, onVisual }: {
  askCuisines: boolean
  askVisual: boolean
  onCuisines: (ids: string[], diet: string) => void
  onVisual: (visual: boolean) => void
}) {
  const [picked, setPicked] = useState<string[]>(liveCuisines.map((c) => c.id))
  const [diet, setDiet] = useState('egg')
  const step = askCuisines ? 'cuisines' : 'visual'
  const box = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  // Keep Tab inside; Escape means "use the defaults" (the welcome can't just be closed: the app needs these answers).
  useFocusTrap(box, () => {
    const d = welcomeDefaults()
    if (askCuisines) onCuisines(d.cuisines, d.diet)
    if (askVisual) onVisual(d.visual)
  })
  // Start each question with focus on its heading, so a screen reader reads it first.
  useEffect(() => { heading.current?.focus() }, [step])
  const total = Number(askCuisines) + Number(askVisual)
  return (
    <div className="welcome" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <div className="welcome-card" ref={box}>
        <span className="kicker">WELCOME{total > 1 ? ` · QUESTION ${step === 'cuisines' ? 1 : 2} OF 2` : ''}</span>
        {step === 'cuisines' ? (
          <>
            <h2 id="welcome-title" ref={heading} tabIndex={-1}>What do you want to learn to cook?</h2>
            <p>Press Escape to use the suggested choices. Pick one or more. Everyone starts with the same foundations (dal, rice, heat, salt); then each cuisine you pick becomes its own track. You can change this any time from the top of the page.</p>
            <CuisinePicker value={picked} onChange={setPicked} />
            <DietPicker value={diet} onChange={setDiet} />
            <div className="welcome-actions">
              <button className="btn primary big" disabled={!picked.length} onClick={() => onCuisines(picked, diet)}>Continue →</button>
            </div>
          </>
        ) : (
          <>
            <h2 id="welcome-title" ref={heading} tabIndex={-1}>Do pictures help you learn?</h2>
            <p>If yes, every cup and spoon measure in a lesson comes with a drawing: the cup or spoon split into equal parts, with the right number filled.</p>
            <MeasurePreview />
            <div className="welcome-actions">
              <button className="btn primary big" onClick={() => onVisual(true)}>Yes, show pictures</button>
              <button className="btn big" onClick={() => onVisual(false)}>No, numbers are fine</button>
            </div>
            <p className="kv" style={{ marginBottom: 0 }}>You can change this any time with the “Pictures” switch in a lesson.</p>
          </>
        )}
      </div>
    </div>
  )
}
