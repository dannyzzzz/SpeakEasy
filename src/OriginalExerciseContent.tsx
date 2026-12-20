import { useState, type PointerEvent } from 'react'
import { ArrowLeft, ArrowRight, Eraser, PenLine, ZoomIn, ZoomOut } from 'lucide-react'
import type { OriginalExercise } from './originalExercises'
import sourcePdf from '../עידן - תירגול.pdf?url'

type Point = { x: number; y: number }
type Stroke = Point[]

export default function OriginalExerciseContent({ exercise }: { exercise: OriginalExercise }) {
  const [pageIndex, setPageIndex] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [drawing, setDrawing] = useState(false)
  const [strokesByPage, setStrokesByPage] = useState<Record<number, Stroke[]>>({})
  const [drawingPointer, setDrawingPointer] = useState<number | null>(null)
  const [failedPage, setFailedPage] = useState<number | null>(null)
  const page = exercise.pages[pageIndex]
  const strokes = strokesByPage[page] ?? []

  function getPoint(event: PointerEvent<SVGSVGElement>): Point {
    const bounds = event.currentTarget.getBoundingClientRect()
    return {
      x: (event.clientX - bounds.left) / bounds.width * 1000,
      y: (event.clientY - bounds.top) / bounds.height * 1000,
    }
  }

  function startStroke(event: PointerEvent<SVGSVGElement>) {
    if (!drawing) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    setDrawingPointer(event.pointerId)
    const point = getPoint(event)
    setStrokesByPage(previous => ({ ...previous, [page]: [...(previous[page] ?? []), [point]] }))
  }

  function continueStroke(event: PointerEvent<SVGSVGElement>) {
    if (drawingPointer !== event.pointerId) return
    const point = getPoint(event)
    setStrokesByPage(previous => {
      const current = previous[page] ?? []
      if (!current.length) return previous
      return { ...previous, [page]: [...current.slice(0, -1), [...current[current.length - 1], point]] }
    })
  }

  function finishStroke(event: PointerEvent<SVGSVGElement>) {
    if (drawingPointer === event.pointerId) setDrawingPointer(null)
  }

  return <section className="source-exercise">
    <div className="source-exercise-intro">
      <strong>תרגיל מתוך חומר המקור</strong>
      <p>הדפים וההוראות מוצגים מתוך הסריקה המקורית, ללא שינוי. אפשר להגדיל ולסמן על הדף; הסימונים זמניים. הקראה קולית אינה זמינה לדפים הסרוקים.</p>
    </div>
    <div className="source-toolbar" aria-label="כלי תצוגת הדף">
      <button className={`button outline compact ${drawing ? 'tool-active' : ''}`} aria-pressed={drawing} onClick={() => setDrawing(value => !value)}><PenLine size={15} /> {drawing ? 'סיום סימון' : 'סימון על הדף'}</button>
      <button className="button outline compact" disabled={!strokes.length} onClick={() => setStrokesByPage(previous => ({ ...previous, [page]: [] }))}><Eraser size={15} /> ניקוי סימונים</button>
      <div className="zoom-controls"><button className="icon-control" aria-label="הקטנה" disabled={zoom === 1} onClick={() => setZoom(value => Math.max(1, value - 0.5))}><ZoomOut size={18} /></button><span dir="ltr">{Math.round(zoom * 100)}%</span><button className="icon-control" aria-label="הגדלה" disabled={zoom === 2} onClick={() => setZoom(value => Math.min(2, value + 0.5))}><ZoomIn size={18} /></button></div>
    </div>
    {drawing && <p className="drawing-hint" role="status">מצב סימון פעיל. לגלילה בדף אפשר ללחוץ על ״סיום סימון״.</p>}
    <div className="source-page-scroll">
      <div className="source-page-image" style={{ width: `${zoom * 100}%` }}>
        <img src={`${import.meta.env.BASE_URL}source-pages/${String(page).padStart(2, '0')}.jpg`} alt={`עמוד ${page} מתוך חומר המקור: ${exercise.title}`} onError={() => setFailedPage(page)} />
        <svg className={`source-drawing ${drawing ? 'enabled' : ''}`} viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true" onPointerDown={startStroke} onPointerMove={continueStroke} onPointerUp={finishStroke} onPointerCancel={finishStroke}>
          {strokes.map((stroke, index) => stroke.length === 1
            ? <circle key={index} cx={stroke[0].x} cy={stroke[0].y} r="4" />
            : <polyline key={index} points={stroke.map(point => `${point.x},${point.y}`).join(' ')} />)}
        </svg>
      </div>
    </div>
    {failedPage === page && <p className="notice" role="alert">לא ניתן להציג את הדף. אפשר לפתוח אותו בקובץ המקור.</p>}
    <div className="source-pagination">
      <button className="button outline compact" disabled={pageIndex === 0} onClick={() => setPageIndex(index => index - 1)}><ArrowRight size={15} /> הקודם</button>
      <span>עמוד {page} בקובץ · {pageIndex + 1} מתוך {exercise.pages.length}</span>
      <button className="button outline compact" disabled={pageIndex === exercise.pages.length - 1} onClick={() => setPageIndex(index => index + 1)}>הבא <ArrowLeft size={15} /></button>
    </div>
    <a className="source-page-link" href={`${sourcePdf}#page=${page}`} target="_blank" rel="noreferrer">פתיחת עמוד {page} בקובץ המקור</a>
  </section>
}
