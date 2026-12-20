import { useEffect, useState } from 'react'
import type { OriginalExercise } from './originalExercises'
import { Navigation, PracticeText } from './OriginalPracticeParts'
import { innerReadingPassages, innerWordRows, originalSentences, originalSyllableSeries, readingTurnPassages, storyBeginnings, storyReadingPassages, storySteps, syllableChains, visualReadingPassages, voiceReadingSentences, voiceSyllableRows } from './originalDigitalData'

export const extraOriginalIds = new Set<OriginalExercise['id']>([
  'source-visual-reading', 'source-questions', 'source-syllable-voice',
  'source-syllable-series', 'source-inner-reading', 'source-inner-story',
  'source-reading-voice', 'source-syllable-chains', 'source-reading-turns',
  'source-story-building', 'source-spontaneous-speech', 'source-sentences',
  'source-story-reading',
])

function SeriesPractice() {
  const [index, setIndex] = useState(0)
  const [freeSeries, setFreeSeries] = useState(false)
  const [seriesLength, setSeriesLength] = useState(4)
  const [seriesItem, setSeriesItem] = useState<number | null>(null)
  const series = Array.from({ length: 13 }, (_, row) => [0, 13, 26, 39].map(offset => originalSyllableSeries[offset + row])).flat()
  return <div className="original-interactive">
    <div className="segmented">
      <button className={!freeSeries ? 'active' : ''} onClick={() => setFreeSeries(false)}>סדרות מהמקור</button>
      <button className={freeSeries ? 'active' : ''} onClick={() => setFreeSeries(true)}>סדרה חופשית</button>
    </div>
    {freeSeries ? <>
      <div className="practice-label extra-label">סדרה חופשית</div>
      <div className="segmented">{[4, 5].map(length => <button key={length} className={seriesLength === length ? 'active' : ''} onClick={() => { setSeriesLength(length); setSeriesItem(null) }}>{length} הברות</button>)}</div>
      <div className="original-grid">{Array.from({ length: seriesLength }, (_, i) => <button key={i} className={`original-token ${seriesItem === i ? 'selected' : ''}`} aria-label={`הברה ${i + 1}`} aria-pressed={seriesItem === i} onClick={() => setSeriesItem(i)}>{i + 1}</button>)}</div>
    </> : <>
    <div className="practice-label extra-label">סדרה מהמקור · תמלול ידני</div>
    <PracticeText text={series[index].replaceAll('-', ' ')} />
    <Navigation index={index} total={series.length} onChange={setIndex} item="סדרה" />
    </>}
  </div>
}

function ChainPractice() {
  const [index, setIndex] = useState(0)
  return <div className="original-interactive">
    <div className="practice-label">עמודת הברות מהמקור</div>
    <PracticeText text={syllableChains[index].join(' ')} vertical />
    <Navigation index={index} total={syllableChains.length} onChange={setIndex} item="עמודה" />
  </div>
}

function InnerWordPractice() {
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  return <div className="original-interactive">
    <div className="practice-label">שורת הברות מהמקור</div>
    <div className="inner-word-row">
      {innerWordRows[index].map((word, i) => <div key={i}>
        <span>{i % 2 === 0 ? 'בדממה' : 'בקול'}</span>
        <button className={selected === i ? 'selected' : ''} aria-pressed={selected === i} onClick={() => setSelected(i)}>{word}</button>
      </div>)}
    </div>
    <Navigation index={index} total={innerWordRows.length} onChange={value => { setIndex(value); setSelected(null) }} />
  </div>
}

function StoryBuilding() {
  const [mode, setMode] = useState<'beginnings' | 'steps'>('beginnings')
  const [index, setIndex] = useState(0)
  const [story, setStory] = useState(0)
  const [step, setStep] = useState(0)
  return <div className="original-interactive">
    <div className="segmented">
      <button className={mode === 'beginnings' ? 'active' : ''} onClick={() => setMode('beginnings')}>התחלות משפטים</button>
      <button className={mode === 'steps' ? 'active' : ''} onClick={() => setMode('steps')}>בניית סיפור</button>
    </div>
    {mode === 'beginnings' ? <>
      <div className="practice-label extra-label">התחלת משפט מהמקור</div>
      <PracticeText text={storyBeginnings[index]} />
      <Navigation index={index} total={storyBeginnings.length} onChange={setIndex} item="התחלה" />
    </> : <>
      <div className="practice-label extra-label">שלב מהמקור</div>
      <PracticeText text={storySteps[story][step]} />
      <Navigation index={step} total={storySteps[story].length} onChange={setStep} item="שלב" />
      <Navigation index={story} total={storySteps.length} onChange={value => { setStory(value); setStep(0) }} item="סיפור" />
    </>}
  </div>
}

const exampleStory = 'היום, בדרך לעבודה הייתה תנועת כלי-רכב רבה מאוד. הייתי בטוח/ה שאאחר. אפילו שיצאתי מספיק מוקדם על-מנת שאם יהיו פקקי תנועה לא אאחר. זה לא עזר, משום שהיום הפקקים היו יוצאים מגדר הרגיל. טוב היה אילו האוטובוסים עברו לעיתים קרובות יותר. האם הגעת היום למכון בתחבורה ציבורית?'

function Questions() {
  const [answer, setAnswer] = useState<string | null>(null)
  return <div className="original-interactive">
    <div className="practice-label">דוגמה מהמקור</div>
    <PracticeText text={exampleStory} />
    <div className="answer-options" aria-label="בחירת תשובה">
      {['כן', 'לא'].map(option => <button key={option} className={`button outline compact ${answer === option ? 'tool-active' : ''}`} aria-pressed={answer === option} onClick={() => setAnswer(option)}>{option}</button>)}
    </div>
  </div>
}

function DigitalSentences({ items, freeStory = false, item = 'משפט' }: { items: string[]; freeStory?: boolean; item?: string }) {
  const [index, setIndex] = useState(0)
  return <div className="original-interactive">
    <div className="practice-label">{index === items.length ? 'סיפור חופשי' : `${item} מהמקור`}</div>
    {index < items.length ? <PracticeText text={items[index]} /> : <p>אפשר לספר על חוויה שבחרת. הוראות המקור זמינות למעלה.</p>}
    <Navigation index={index} total={items.length + (freeStory ? 1 : 0)} onChange={setIndex} item={item} />
  </div>
}

function SpeechTimer() {
  const [duration, setDuration] = useState(30)
  const [remaining, setRemaining] = useState(30)
  const [endAt, setEndAt] = useState<number | null>(null)
  useEffect(() => {
    if (endAt === null) return
    const timer = window.setInterval(() => {
      const next = Math.max(0, Math.ceil((endAt - Date.now()) / 1000))
      setRemaining(next)
      if (next === 0) setEndAt(null)
    }, 200)
    return () => window.clearInterval(timer)
  }, [endAt])
  return <div className="original-interactive">
    <div className="practice-label">שעון לתרגול דיבור חופשי</div>
    <div className="segmented">{[30, 60].map(seconds => <button key={seconds} className={duration === seconds ? 'active' : ''} onClick={() => { setDuration(seconds); setRemaining(seconds); setEndAt(null) }}>{seconds} שניות</button>)}</div>
    <div className="speech-timer" aria-label={`זמן שנותר: ${remaining} שניות`}>{remaining}</div>
    <div className="answer-options">
      {endAt === null
        ? <button className="button primary compact" onClick={() => { const seconds = remaining || duration; setRemaining(seconds); setEndAt(Date.now() + seconds * 1000) }}>התחלה</button>
        : <button className="button outline compact" onClick={() => { setRemaining(Math.max(0, Math.ceil((endAt - Date.now()) / 1000))); setEndAt(null) }}>השהיה</button>}
      <button className="button outline compact" onClick={() => { setEndAt(null); setRemaining(duration) }}>איפוס</button>
    </div>
    {remaining === 0 && <p role="status">הזמן שבחרת הסתיים. אפשר להמשיך או לעצור.</p>}
  </div>
}

export default function OriginalExtraInteractive({ exercise }: { exercise: OriginalExercise }) {
  if (exercise.id === 'source-syllable-series') return <SeriesPractice />
  if (exercise.id === 'source-syllable-chains') return <ChainPractice />
  if (exercise.id === 'source-inner-reading') return <InnerWordPractice />
  if (exercise.id === 'source-story-building') return <StoryBuilding />
  if (exercise.id === 'source-reading-voice') return <DigitalSentences items={voiceReadingSentences} />
  if (exercise.id === 'source-sentences') return <DigitalSentences items={originalSentences} />
  if (exercise.id === 'source-visual-reading') return <DigitalSentences items={visualReadingPassages} item="קטע" />
  if (exercise.id === 'source-inner-story') return <DigitalSentences items={innerReadingPassages} item="קטע" freeStory />
  if (exercise.id === 'source-story-reading') return <DigitalSentences items={storyReadingPassages} item="קטע" />
  if (exercise.id === 'source-reading-turns') return <DigitalSentences items={readingTurnPassages} item="קטע" />
  if (exercise.id === 'source-syllable-voice') return <DigitalSentences items={voiceSyllableRows.map(row => row.join(' '))} item="שורה" />
  if (exercise.id === 'source-questions') return <Questions />
  if (exercise.id === 'source-spontaneous-speech') return <SpeechTimer />
  return <p className="notice" role="alert">לא ניתן להציג את התרגיל האינטראקטיבי. אפשר להשתמש בדפי המקור.</p>
}
