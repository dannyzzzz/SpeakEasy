import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { OriginalExercise } from './originalExercises'
import { Navigation, PracticeText, SourceCrop, type Crop } from './OriginalPracticeParts'
import OriginalExtraInteractive, { extraOriginalIds } from './OriginalExtraInteractive'
import { intonationSentences, originalPrompts, syllableShapeRows } from './originalDigitalData'

const colors = {
  yellow: { label: 'צהוב', value: '#f4da62' },
  orange: { label: 'כתום', value: '#e9a45a' },
  white: { label: 'לבן', value: '#fff' },
  purple: { label: 'סגול', value: '#9a6095' },
  green: { label: 'ירוק', value: '#4d9870' },
  blue: { label: 'כחול', value: '#456caa' },
  black: { label: 'שחור', value: '#292b30' },
  brown: { label: 'חום', value: '#805950' },
  pink: { label: 'ורוד', value: '#eaaabb' },
  cyan: { label: 'תכלת', value: '#62c7d5' },
  red: { label: 'אדום', value: '#d97066' },
  gray: { label: 'אפור', value: '#c4cece' },
} as const
type Color = keyof typeof colors
const colorRows: Color[][] = [
  ['yellow', 'orange', 'white', 'purple', 'green', 'blue'],
  ['black', 'brown', 'purple', 'pink', 'cyan', 'white'],
  ['red', 'cyan', 'pink', 'black', 'blue', 'yellow'],
  ['white', 'black', 'green', 'purple', 'gray', 'brown'],
  ['pink', 'yellow', 'cyan', 'orange', 'green', 'red'],
  ['cyan', 'gray', 'red', 'purple', 'green', 'white'],
  ['yellow', 'purple', 'white', 'pink', 'black', 'orange'],
  ['brown', 'black', 'green', 'gray', 'yellow', 'blue'],
  ['red', 'cyan', 'yellow', 'black', 'brown', 'green'],
]
const numberRows = [
  ['2', '12', '8', '4', '7'], ['89', '13', '6', '1', '48'],
  ['60', '21', '88', '75', '28'], ['11', '5', '16', '10', '52'],
  ['18', '49', '86', '31', '14'], ['5', '10', '67', '99', '27'],
]
const letterRows = [
  ['כ', 'צ', 'ר', 'ע', 'מ'], ['ח', 'י', 'א', 'ה', 'ב'],
  ['ץ', 'צ', 'פ', 'ם', 'ו'], ['נ', 'ל', 'פ', 'ד', 'ש'],
  ['ג', 'נ', 'ט', 'ר', 'ת'], ['ל', 'ר', 'פ', 'ז', 'ס'],
  ['ב', 'ה', 'נ', 'מ', 'צ'], ['ם', 'ח', 'ו', 'ע', 'מ'],
  ['ח', 'י', 'א', 'ה', 'ב'], ['צ', 'ב', 'י', 'ג', 'מ'],
  ['א', 'ב', 'צ', 'ק', 'ש'],
]
type Shape = { kind: 'triangle' | 'rectangle' | 'octagon' | 'square' | 'circle' | 'diamond' | 'oval'; fill: 'gray' | 'black' | 'white' }
const shapeRows: Shape[][] = [
  [{ kind: 'triangle', fill: 'gray' }, { kind: 'rectangle', fill: 'gray' }, { kind: 'octagon', fill: 'black' }, { kind: 'square', fill: 'white' }, { kind: 'circle', fill: 'gray' }],
  [{ kind: 'rectangle', fill: 'gray' }, { kind: 'square', fill: 'gray' }, { kind: 'diamond', fill: 'white' }, { kind: 'circle', fill: 'gray' }, { kind: 'triangle', fill: 'gray' }],
  [{ kind: 'diamond', fill: 'black' }, { kind: 'oval', fill: 'gray' }, { kind: 'square', fill: 'gray' }, { kind: 'triangle', fill: 'gray' }, { kind: 'rectangle', fill: 'gray' }],
]
const shapeNames: Record<Shape['kind'], string> = { triangle: 'משולש', rectangle: 'מלבן', octagon: 'מצולע', square: 'ריבוע', circle: 'עיגול', diamond: 'מעוין', oval: 'אליפסה' }
const trafficRows: ('red' | 'yellow' | 'green')[][] = [
  ['green', 'red', 'yellow', 'green', 'red'],
  ['green', 'red', 'yellow', 'red', 'yellow'],
  ['red', 'yellow', 'green', 'green', 'red'],
  ['yellow', 'green', 'red', 'green', 'red'],
  ['green', 'red', 'yellow', 'red', 'yellow'],
  ['green', 'red', 'yellow', 'green', 'red'],
  ['red', 'yellow', 'green', 'green', 'red'],
  ['yellow', 'green', 'green', 'green', 'red'],
  ['green', 'green', 'green', 'red', 'yellow'],
  ['yellow', 'green', 'green', 'red', 'yellow'],
  ['yellow', 'green', 'green', 'red', 'yellow'],
]
const lineGreenWidths = [40, 56, 66, 76, 86, 56, 66, 86, 36, 56, 76, 96, 86]

function gridCrops(page: number, x: number[], y: number[], width: number, height: number): Crop[] {
  return y.flatMap(top => [...x].reverse().map(left => ({ page, x: left, y: top, width, height })))
}
const pictureSets: Record<string, Crop[]> = {
  'source-pictures': gridCrops(7, [240, 530, 815], [380, 645, 910, 1170], 275, 210),
  'source-picture-voice': gridCrops(11, [210, 415, 620, 825], [455, 625, 795, 965, 1135, 1305], 200, 165),
  'source-ideas': [
    ...gridCrops(19, [115, 560], [960, 1255], 400, 270),
    ...gridCrops(20, [175, 590], [185], 405, 280),
  ],
  'source-picture-descriptions': [
    ...gridCrops(39, [90, 375, 665], [425, 735, 1060, 1240], 290, 190),
    ...gridCrops(40, [120, 420, 720], [185, 365, 545], 280, 175),
  ],
}
const countingStars: [number, number][][] = [
  [[10, 12], [33, 12], [89, 12], [50, 26], [20, 38], [77, 34], [32, 57], [52, 52], [85, 55], [11, 68], [63, 72], [85, 80], [29, 86]],
  [[10, 12], [30, 12], [85, 12], [14, 43], [37, 39], [65, 36], [85, 51], [58, 60], [33, 69], [13, 84], [65, 85], [84, 80]],
  [[12, 20], [55, 22], [89, 20], [8, 52], [33, 43], [61, 50], [82, 61], [17, 78], [47, 76], [67, 78]],
  [[16, 20], [38, 19], [63, 28], [84, 14], [14, 52], [43, 52], [64, 58], [91, 52], [22, 79], [58, 87], [81, 80]],
  [[12, 17], [40, 20], [58, 17], [89, 16], [70, 36], [9, 47], [28, 52], [48, 52], [83, 56], [13, 81], [40, 77], [67, 76], [84, 88]],
  [[15, 16], [43, 16], [70, 16], [84, 34], [48, 40], [27, 49], [77, 66], [15, 76], [30, 84], [45, 75], [61, 85], [85, 83]],
]

export const interactiveOriginalIds = new Set<OriginalExercise['id']>([
  'source-colors', 'source-shapes-numbers', 'source-letters', 'source-lines',
  'source-traffic', 'source-pictures', 'source-picture-voice', 'source-ideas',
  'source-picture-descriptions', 'source-conversation', 'source-stories', 'source-topics',
  'source-counting', 'source-maze', 'source-syllable-shapes', 'source-vowels', 'source-speech-sounds',
  'source-intonation',
  ...extraOriginalIds,
])

function ShapeIcon({ shape }: { shape: Shape }) {
  const fill = { gray: '#aeb4b6', black: '#292b30', white: '#fff' }[shape.fill]
  return <svg viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="29" fill="#fff" stroke="#31313b" strokeWidth="2" />
    {shape.kind === 'triangle' && <polygon points="32,8 8,52 56,52" fill={fill} stroke="#31313b" strokeWidth="2" />}
    {shape.kind === 'rectangle' && <rect x="7" y="21" width="50" height="22" fill={fill} stroke="#31313b" strokeWidth="2" />}
    {shape.kind === 'square' && <rect x="15" y="15" width="34" height="34" fill={fill} stroke="#31313b" strokeWidth="2" />}
    {shape.kind === 'octagon' && <polygon points="20,7 44,7 57,20 57,44 44,57 20,57 7,44 7,20" fill={fill} stroke="#31313b" strokeWidth="2" />}
    {shape.kind === 'diamond' && <polygon points="32,7 54,32 32,57 10,32" fill={fill} stroke="#31313b" strokeWidth="2" />}
    {shape.kind === 'circle' && <circle cx="32" cy="32" r="22" fill={fill} stroke="#31313b" strokeWidth="2" />}
    {shape.kind === 'oval' && <ellipse cx="32" cy="32" rx="19" ry="25" fill={fill} stroke="#31313b" strokeWidth="2" />}
  </svg>
}

type Point = { x: number; y: number }
function Maze() {
  const [strokes, setStrokes] = useState<Point[][]>([])
  const [pointer, setPointer] = useState<number | null>(null)
  const [cursor, setCursor] = useState<Point>({ x: 465, y: 920 })

  function point(event: PointerEvent<SVGSVGElement>): Point {
    const bounds = event.currentTarget.getBoundingClientRect()
    return {
      x: Math.max(0, Math.min(1000, (event.clientX - bounds.left) / bounds.width * 1000)),
      y: Math.max(0, Math.min(1000, (event.clientY - bounds.top) / bounds.height * 1000)),
    }
  }
  function start(event: PointerEvent<SVGSVGElement>) {
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    setPointer(event.pointerId)
    const next = point(event)
    setCursor(next)
    setStrokes(previous => [...previous, [next]])
  }
  function move(event: PointerEvent<SVGSVGElement>) {
    if (pointer !== event.pointerId) return
    const next = point(event)
    setCursor(next)
    setStrokes(previous => previous.length ? [...previous.slice(0, -1), [...previous[previous.length - 1], next]] : previous)
  }
  function onKeyDown(event: KeyboardEvent<SVGSVGElement>) {
    const steps: Record<string, Point> = { ArrowUp: { x: 0, y: -10 }, ArrowDown: { x: 0, y: 10 }, ArrowLeft: { x: -10, y: 0 }, ArrowRight: { x: 10, y: 0 } }
    const step = steps[event.key]
    if (!step) return
    event.preventDefault()
    const next = { x: Math.max(0, Math.min(1000, cursor.x + step.x)), y: Math.max(0, Math.min(1000, cursor.y + step.y)) }
    setStrokes(previous => [...previous, [cursor, next]])
    setCursor(next)
  }

  return <div className="original-interactive">
    <div className="practice-label">שחזור דיגיטלי של המבוך · אפשר לעקוב באצבע, בעכבר או במקשי החיצים</div>
    <div className="maze-area">
      <svg className="maze-background" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
        <g fill="none" stroke="#31313b" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round">
          <path d="M390 810 C240 820 80 800 45 675 C-20 440 150 70 490 60 C830 60 1010 430 940 685 C905 820 740 875 600 860 C535 850 495 800 495 735 L495 535 Q495 505 520 505 Q550 505 550 535 L550 620 L625 620 C680 620 690 590 690 550 C690 415 605 325 495 325 C385 325 300 415 300 550 C300 590 310 620 350 620 L420 620 L420 535 C420 455 455 425 495 425 C535 425 580 455 580 535" />
          <path d="M350 760 C220 760 125 735 110 640 C70 430 215 130 490 125 C765 125 920 425 885 650 C865 750 775 805 610 805 C575 805 550 785 550 745 L550 710 L650 710 C745 710 790 650 790 555 C790 350 655 195 495 195 C335 195 205 350 205 555 C205 650 250 710 350 710 L425 710 L435 770 Q435 800 390 810" />
          <path d="M605 760 C760 760 820 720 830 640 C855 440 725 260 495 260 C265 260 145 440 165 640 C175 715 225 760 350 760" />
          <path d="M340 655 L485 655 M560 655 L650 655 C720 655 745 610 745 550 C745 390 635 325 495 325" />
          <path d="M375 560 C375 460 430 385 495 385 C560 385 620 460 620 560" />
        </g>
        <circle cx="520" cy="535" r="13" fill="#e9b64d" />
        <path d="M455 940 L455 890 L442 890 L465 860 L488 890 L475 890 L475 940 Z" fill="#8072bb" />
      </svg>
      <svg className="maze-trace" viewBox="0 0 1000 1000" preserveAspectRatio="none" tabIndex={0} role="application" aria-label="מעקב אחר המבוך. השתמשו במקשי החיצים להזזת הסמן." onPointerDown={start} onPointerMove={move} onPointerUp={() => setPointer(null)} onPointerCancel={() => setPointer(null)} onKeyDown={onKeyDown}>
        {strokes.map((stroke, i) => stroke.length === 1
          ? <circle key={i} cx={stroke[0].x} cy={stroke[0].y} r="5" />
          : <polyline key={i} points={stroke.map(p => `${p.x},${p.y}`).join(' ')} />)}
        <circle className="maze-cursor" cx={cursor.x} cy={cursor.y} r="10" />
      </svg>
    </div>
    <button className="button outline compact" disabled={!strokes.length} onClick={() => { setStrokes([]); setCursor({ x: 465, y: 920 }) }}>ניקוי המסלול</button>
  </div>
}

export default function OriginalInteractive({ exercise }: { exercise: OriginalExercise }) {
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [group, setGroup] = useState<'shapes' | 'numbers'>('numbers')
  const [position, setPosition] = useState(0)
  const [counts, setCounts] = useState<Record<number, string>>({})
  const [markedStars, setMarkedStars] = useState<Record<number, number[]>>({})
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const changeIndex = (value: number) => { setIndex(value); setSelected(null); setPosition(0) }
  const pictures = pictureSets[exercise.id]
  const prompts = originalPrompts[exercise.id]
  const syllables = syllableShapeRows[exercise.id]

  if (extraOriginalIds.has(exercise.id)) return <OriginalExtraInteractive exercise={exercise} />

  if (exercise.id === 'source-maze') return <Maze />

  if (exercise.id === 'source-intonation') {
    const item = intonationSentences[index]
    return <div className="original-interactive">
      <div className="practice-label">משפט ואפשרויות מהמקור</div>
      <PracticeText text={item.sentence} />
      <div className="intonation-options">
        {item.options.map((option, i) => <button key={option} className={selected === i ? 'selected' : ''} aria-pressed={selected === i} onClick={() => setSelected(i)}>{option}</button>)}
      </div>
      <Navigation index={index} total={intonationSentences.length} onChange={changeIndex} item="משפט" />
    </div>
  }

  if (exercise.id === 'source-counting') return <div className="original-interactive">
    <div className="practice-label">כוכבים לפי דפי המקור · אפשר לסמן כל כוכב</div>
    <div className="star-field" aria-label="כוכבים לספירה">
      {countingStars[index].map((star, i) => <button key={i} style={{ left: `${star[0]}%`, top: `${star[1]}%` }} aria-label={`כוכב ${i + 1}`} aria-pressed={(markedStars[index] ?? []).includes(i)} onClick={() => setMarkedStars(previous => {
        const marked = previous[index] ?? []
        return { ...previous, [index]: marked.includes(i) ? marked.filter(value => value !== i) : [...marked, i] }
      })}>★</button>)}
    </div>
    <label className="count-answer">מספר הכוכבים
      <input type="number" min="0" inputMode="numeric" value={counts[index] ?? ''} onChange={event => setCounts(previous => ({ ...previous, [index]: event.target.value }))} />
    </label>
    <Navigation index={index} total={countingStars.length} onChange={changeIndex} item="ריבוע" />
  </div>

  if (syllables) return <div className="original-interactive">
    <div className="practice-label">שורת צורות מהמקור</div>
    <div className="syllable-groups">
      {syllables[index].map((count, groupIndex) => <div className="syllable-group" key={groupIndex}>
        {Array.from({ length: count }, (_, i) => {
          const itemIndex = syllables[index].slice(0, groupIndex).reduce((sum, size) => sum + size, 0) + i
          return <button key={i} aria-label={`צורה ${itemIndex + 1}`} aria-pressed={selected === itemIndex} onClick={() => setSelected(itemIndex)} />
        })}
      </div>)}
    </div>
    <Navigation index={index} total={syllables.length} onChange={changeIndex} />
  </div>

  if (pictures) return <div className="original-interactive">
    <div className="practice-label">תמונה מהמקור</div>
    <SourceCrop crop={pictures[index]} />
    <Navigation index={index} total={pictures.length} onChange={changeIndex} item="תמונה" />
  </div>

  if (prompts) return <div className="original-interactive">
    <div className="practice-label">{exercise.id === 'source-conversation' ? 'שאלה מהמקור' : 'נושא מהמקור'}</div>
    <PracticeText text={prompts[index]} />
    <label className="digital-answer">רוצה לכתוב מחשבה? לא חובה
      <textarea value={answers[index] ?? ''} onChange={event => setAnswers(previous => ({ ...previous, [index]: event.target.value }))} />
    </label>
    <Navigation index={index} total={prompts.length} onChange={changeIndex} item={exercise.id === 'source-conversation' ? 'שאלה' : 'נושא'} />
  </div>

  if (exercise.id === 'source-lines') return <div className="original-interactive">
    <div className="practice-label">הזזת הסמן לאורך הקו</div>
    <input className="line-slider" type="range" min="0" max="100" step="1" dir="rtl" aria-label={`סמן לקו ${index + 1}`} value={position} onChange={event => setPosition(Number(event.target.value))} style={{ background: `linear-gradient(to right, #75b886 0%, #75b886 ${lineGreenWidths[index]}%, #f5df76 ${lineGreenWidths[index]}%, #f5df76 100%)` }} />
    <Navigation index={index} total={lineGreenWidths.length} onChange={changeIndex} item="קו" />
  </div>

  if (exercise.id === 'source-shapes-numbers') {
    const rows = group === 'numbers' ? numberRows : shapeRows
    return <div className="original-interactive">
      <div className="segmented"><button className={group === 'numbers' ? 'active' : ''} onClick={() => { setGroup('numbers'); changeIndex(0) }}>מספרים</button><button className={group === 'shapes' ? 'active' : ''} onClick={() => { setGroup('shapes'); changeIndex(0) }}>צורות</button></div>
      <div className="original-grid" dir="ltr">
        {group === 'numbers' ? numberRows[index].map((item, i) => <button key={i} className={`original-token ${selected === i ? 'selected' : ''}`} aria-pressed={selected === i} onClick={() => setSelected(i)}>{item}</button>)
          : shapeRows[index].map((shape, i) => <button key={i} className={`original-token shape-token ${selected === i ? 'selected' : ''}`} aria-label={shapeNames[shape.kind]} aria-pressed={selected === i} onClick={() => setSelected(i)}><ShapeIcon shape={shape} /></button>)}
      </div>
      <Navigation index={index} total={rows.length} onChange={changeIndex} />
    </div>
  }

  if (exercise.id === 'source-colors' || exercise.id === 'source-traffic') {
    const rows = exercise.id === 'source-colors' ? colorRows : trafficRows
    return <div className="original-interactive">
      <div className="practice-label">{exercise.id === 'source-traffic' ? 'הרמזור מהמקור' : 'רצף הצבעים מהמקור'}</div>
      <div className="original-grid" dir="ltr">{rows[index].map((color, i) => <button key={i} className={`original-color ${selected === i ? 'selected' : ''}`} aria-label={colors[color].label} aria-pressed={selected === i} style={{ backgroundColor: colors[color].value }} onClick={() => setSelected(i)} />)}</div>
      <Navigation index={index} total={rows.length} onChange={changeIndex} />
    </div>
  }

  if (exercise.id === 'source-letters') return <div className="original-interactive">
    <div className="practice-label">רצף האותיות מהמקור</div>
    <div className="original-grid" dir="ltr">{letterRows[index].map((letter, i) => <button key={i} className={`original-token ${selected === i ? 'selected' : ''}`} aria-pressed={selected === i} onClick={() => setSelected(i)}>{letter}</button>)}</div>
    <Navigation index={index} total={letterRows.length} onChange={changeIndex} />
  </div>

  return null
}
