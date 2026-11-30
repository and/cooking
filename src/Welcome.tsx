import { MeasurePreview } from './Measure'

/** First visit: a short hello, and one question that changes how lessons look. */
export function Welcome({ onChoose }: { onChoose: (visual: boolean) => void }) {
  return (
    <div className="welcome" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <div className="welcome-card">
        <span className="kicker">WELCOME</span>
        <h2 id="welcome-title">One question before you start.</h2>
        <p>
          Do pictures help you learn? If yes, every cup and spoon measure in a lesson comes with a drawing: the cup or
          spoon split into equal parts, with the right number filled.
        </p>
        <MeasurePreview />
        <div className="welcome-actions">
          <button className="btn primary big" onClick={() => onChoose(true)}>Yes, show pictures</button>
          <button className="btn big" onClick={() => onChoose(false)}>No, numbers are fine</button>
        </div>
        <p className="kv" style={{ marginBottom: 0 }}>You can change this any time with the “Pictures” switch in a lesson.</p>
      </div>
    </div>
  )
}
