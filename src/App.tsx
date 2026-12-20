import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowDownLeft, ArrowLeft, ArrowRight, AudioLines, BookOpen, Check,
  ChevronLeft, CircleHelp, Clock3, Headphones, Heart, House, Library,
  Mic, Pause, Play, RotateCcw, ShieldCheck, SkipForward, Sparkles,
  Square, TrendingUp, Volume2, X,
} from 'lucide-react'
import sourcePdf from '../עידן - תירגול.pdf?url'
import { categories, exercises, inventory, type CategoryId, type Exercise, type ExerciseId } from './data'
import { originalExercises, type OriginalExercise, type SourceSummary } from './originalExercises'
import OriginalExerciseContent from './OriginalExerciseContent'
import OriginalInteractive, { interactiveOriginalIds } from './OriginalInteractive'

type Screen = 'home' | 'library' | 'progress' | 'source'
type PracticeExercise = Exercise | OriginalExercise
type Completion = { exerciseId: ExerciseId | OriginalExercise['id']; date: string }
type Session = { endAt: number; duration: number }
const STORAGE_KEY = 'speakeasy-idan-progress-v1'
const DURATION_KEY = 'speakeasy-idan-duration-v1'
const colors = [
  { name: 'כחול', value: '#688be8' }, { name: 'ורוד', value: '#ee9cab' },
  { name: 'ירוק', value: '#81c5a5' }, { name: 'צהוב', value: '#f4cc70' },
  { name: 'סגול', value: '#ad9ae2' }, { name: 'כתום', value: '#f3aa7f' },
]
const numberSets = [['2', '12', '8', '4', '7'], ['18', '5', '21', '10', '36'], ['9', '30', '14', '6', '25']]
const letterSets = [['מ', 'ע', 'ר', 'צ', 'כ'], ['ב', 'ה', 'א', 'י', 'ח'], ['ש', 'ד', 'פ', 'ל', 'נ']]
const questions = ['איזה מקום היית רוצה לגלות?', 'מה הדבר שהכי כיף לך לעשות בזמנך הפנוי?', 'אם היית יכול להמציא משחק, איך הוא היה נראה?', 'מה הדבר הכי מעניין שקרה לך השבוע?', 'איזו חיה היית בוחר כחברה להרפתקה?', 'מה היית רוצה ללמוד לעשות?']
const thoughts = ['מקום שאני אוהב', 'משחק כיפי', 'יום שהייתי רוצה לזכור', 'משהו שמסקרן אותי', 'הרפתקה דמיונית']
const pictures = [
  { title: 'אחר הצהריים ליד הים', prompt: 'מי יכול להיות בדרך אל החוף?', scene: 'sea' },
  { title: 'טיול בין ההרים', prompt: 'לאן השביל מוביל לדעתך?', scene: 'mountain' },
  { title: 'עיר מלאה סיפורים', prompt: 'מה יכול לקרות בחלון המואר?', scene: 'city' },
]

function localDate(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function readProgress(): Completion[] {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return []
  const parsed: unknown = JSON.parse(raw)
  if (!Array.isArray(parsed)) throw new Error('Invalid saved progress')
  return parsed.filter((item): item is Completion =>
    typeof item === 'object' && item !== null &&
    typeof item.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.date) &&
    [...exercises, ...originalExercises].some(exercise => exercise.id === item.exerciseId),
  )
}

function formatTime(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}

function Recorder() {
  const [status, setStatus] = useState<'idle' | 'requesting' | 'recording'>('idle')
  const [audioUrl, setAudioUrl] = useState('')
  const [error, setError] = useState('')
  const recorder = useRef<MediaRecorder | null>(null)
  const stream = useRef<MediaStream | null>(null)
  const chunks = useRef<Blob[]>([])
  const url = useRef('')
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      if (recorder.current?.state === 'recording') recorder.current.stop()
      stream.current?.getTracks().forEach(track => track.stop())
      if (url.current) URL.revokeObjectURL(url.current)
    }
  }, [])

  async function start() {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('הקלטה אינה זמינה בדפדפן הזה. אפשר להמשיך בלי להקליט.')
      return
    }
    setError('')
    setStatus('requesting')
    try {
      const newStream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!mounted.current) {
        newStream.getTracks().forEach(track => track.stop())
        return
      }
      stream.current = newStream
      chunks.current = []
      const mediaRecorder = new MediaRecorder(newStream)
      recorder.current = mediaRecorder
      mediaRecorder.ondataavailable = event => { if (event.data.size) chunks.current.push(event.data) }
      mediaRecorder.onerror = () => {
        if (mounted.current) {
          setError('ההקלטה הופסקה בגלל תקלה. אפשר לנסות שוב או להמשיך בלעדיה.')
          setStatus('idle')
        }
        newStream.getTracks().forEach(track => track.stop())
      }
      mediaRecorder.onstop = () => {
        newStream.getTracks().forEach(track => track.stop())
        if (!mounted.current) return
        setStatus('idle')
        if (!chunks.current.length) {
          setError('לא התקבל שמע בהקלטה. אפשר לנסות שוב או להמשיך בלעדיה.')
          return
        }
        if (url.current) URL.revokeObjectURL(url.current)
        url.current = URL.createObjectURL(new Blob(chunks.current, { type: mediaRecorder.mimeType }))
        setAudioUrl(url.current)
      }
      mediaRecorder.start()
      setStatus('recording')
    } catch {
      stream.current?.getTracks().forEach(track => track.stop())
      if (mounted.current) {
        setStatus('idle')
        setError('לא ניתן להתחיל הקלטה. בדוק הרשאת מיקרופון או המשך ללא הקלטה.')
      }
    }
  }

  function remove() {
    if (url.current) URL.revokeObjectURL(url.current)
    url.current = ''
    setAudioUrl('')
  }

  return <div className="recorder">
    <div className="recorder-copy"><span className="icon-box small lavender"><Mic size={17} /></span><div><strong>רוצה להקליט את עצמך?</strong><small>רק אם מתאים לך. ההקלטה נשארת במכשיר ונמחקת ביציאה מהתרגיל.</small></div></div>
    <div className="recorder-actions">
      {status === 'recording'
        ? <button className="button outline compact" onClick={() => recorder.current?.stop()}><Square size={15} /> סיום הקלטה</button>
        : <button className="button outline compact" disabled={status === 'requesting'} onClick={start}><Mic size={15} /> {status === 'requesting' ? 'ממתינים להרשאה...' : 'התחלת הקלטה'}</button>}
      {audioUrl && <><audio controls src={audioUrl} aria-label="האזנה להקלטה" /><button className="text-button" onClick={remove}>מחיקת ההקלטה</button></>}
    </div>
    {error && <p className="notice" role="status">{error}</p>}
  </div>
}

function Scene({ scene }: { scene: string }) {
  return <div className={`scene ${scene}`} role="img" aria-label={pictures.find(p => p.scene === scene)?.title}>
    <div className="sun" /><div className="cloud cloud-one" /><div className="cloud cloud-two" />
    <div className="hill hill-back" /><div className="hill hill-front" />
    {scene === 'sea' && <><div className="sea-water" /><div className="sailboat"><span /></div></>}
    {scene === 'city' && <><div className="building building-one" /><div className="building building-two" /><div className="building building-three" /></>}
    {scene === 'mountain' && <><div className="tree tree-one" /><div className="tree tree-two" /></>}
  </div>
}

function SourceSummaries({ summaries, related, speak }: { summaries: SourceSummary[]; related: boolean; speak: (text: string) => void }) {
  return <section className="source-summary" aria-label={related ? 'תקציר מקור קשור' : 'תקציר הוראות המקור'}>
    <h2>{related ? 'תקציר מקור קשור' : 'תקציר הוראות המקור'}</h2>
    <p className="source-summary-intro">{related
      ? 'הפעילות הזאת חדשה. התקציר הבא מתאר תרגיל קשור במסמך, ולא את הוראות הפעילות החדשה.'
      : 'התקציר נכתב במילים שלנו ואינו תמלול מלא. אפשר לעיין בעמוד המקור ולראות אילו הוראות נכללו בקובץ.'}</p>
    {summaries.map(item => <div className="source-summary-item" key={`${item.page}-${item.title}`}>
      <div>
        <strong>{item.title}</strong>
        <p>{item.summary}</p>
        <a href={`${sourcePdf}#page=${item.page}`} target="_blank" rel="noreferrer">פתיחת עמוד {item.page} בקובץ המקור <ArrowDownLeft size={14} /></a>
      </div>
      <button className="sound-button" onClick={() => speak(`${item.title}. ${item.summary}`)} aria-label={`הקראת התקציר: ${item.title}`}><Volume2 size={20} /></button>
    </div>)}
    <p className="source-summary-note">גם כשהמקור מזכיר הקלטה או שותף, באפליקציה הם לבחירתך. אפשר לדלג או לעצור בכל רגע.</p>
  </section>
}

function ExerciseContent({ exercise }: { exercise: Exercise }) {
  const [index, setIndex] = useState(0)
  const [mode, setMode] = useState<'numbers' | 'letters'>('numbers')
  const [light, setLight] = useState<'red' | 'yellow' | 'green'>('green')
  const [selected, setSelected] = useState<number | null>(null)
  const next = (length: number) => { setIndex(value => (value + 1) % length); setSelected(null) }
  if (exercise.id === 'colors') return <div className="activity-content">
    <span className="eyebrow">מתבוננים ביחד</span><h3>איזה צבע תופס לך את העין?</h3>
    <div className="color-row">{colors.map((color, i) => <button key={color.name} className={`color-dot ${selected === i ? 'selected' : ''}`} style={{ backgroundColor: colors[(i + index) % colors.length].value }} onClick={() => setSelected(i)} aria-label={colors[(i + index) % colors.length].name} />)}</div>
    <p>{selected === null ? 'אפשר ללחוץ על צבע ולספר מה הוא מזכיר לך' : `בחרת ${colors[(selected + index) % colors.length].name}. מה הצבע הזה מזכיר לך?`}</p>
    <button className="button outline compact" onClick={() => next(colors.length)}><RotateCcw size={15} /> החלפת סדר</button>
  </div>
  if (exercise.id === 'numbers') {
    const sets = mode === 'numbers' ? numberSets : letterSets
    return <div className="activity-content"><div className="segmented"><button className={mode === 'numbers' ? 'active' : ''} onClick={() => { setMode('numbers'); setIndex(0) }}>מספרים</button><button className={mode === 'letters' ? 'active' : ''} onClick={() => { setMode('letters'); setIndex(0) }}>אותיות</button></div><h3>מה מופיע בסדרה?</h3><div className="number-row">{sets[index % sets.length].map((item, i) => <button key={`${item}-${i}`} className={selected === i ? 'selected' : ''} onClick={() => setSelected(i)}>{item}</button>)}</div><p>{selected === null ? 'אפשר לבחור פריט או להתבונן בסדרה כולה' : `בחרת ${sets[index % sets.length][selected]}`}</p><button className="button outline compact" onClick={() => next(sets.length)}><RotateCcw size={15} /> סדרה אחרת</button></div>
  }
  if (exercise.id === 'traffic') {
    const labels = { red: 'אפשר לעצור לנוח', yellow: 'אפשר לקחת רגע לעצמי', green: 'אפשר להמשיך כשמתאים לי' }
    return <div className="activity-content"><span className="eyebrow">הבחירה בידיים שלך</span><h3>מה מתאים לך עכשיו?</h3><div className="traffic-light">{(['red', 'yellow', 'green'] as const).map(item => <button key={item} className={`light ${item} ${light === item ? 'on' : ''}`} aria-label={labels[item]} aria-pressed={light === item} onClick={() => setLight(item)} />)}</div><p className="light-label">{labels[light]}</p></div>
  }
  if (exercise.id === 'picture') {
    const picture = pictures[index % pictures.length]
    return <div className="activity-content picture-activity"><Scene scene={picture.scene} /><h3>{picture.title}</h3><p>{picture.prompt}</p><button className="button outline compact" onClick={() => next(pictures.length)}><RotateCcw size={15} /> תמונה אחרת</button></div>
  }
  const items = exercise.id === 'conversation' ? questions : thoughts
  return <div className="activity-content"><div className="prompt-icon"><Sparkles size={25} /></div><span className="eyebrow">{exercise.id === 'conversation' ? 'נושא לשיחה' : 'מקום למחשבה'}</span><h3 className="prompt-title">{items[index % items.length]}</h3><p>אין תשובה נכונה או לא נכונה. קח את הזמן שלך.</p><button className="button outline compact" onClick={() => next(items.length)}><RotateCcw size={15} /> רעיון אחר</button></div>
}

function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [filter, setFilter] = useState<CategoryId | 'all'>('all')
  const [exercise, setExercise] = useState<PracticeExercise | null>(null)
  const [completions, setCompletions] = useState<Completion[]>([])
  const [duration, setDuration] = useState(5)
  const [session, setSession] = useState<Session | null>(null)
  const [now, setNow] = useState(Date.now())
  const [storageReady, setStorageReady] = useState(false)
  const [message, setMessage] = useState('')
  const [speechMessage, setSpeechMessage] = useState('')
  const [sessionFinished, setSessionFinished] = useState(false)

  useEffect(() => {
    try {
      setCompletions(readProgress())
      const saved = Number(localStorage.getItem(DURATION_KEY))
      if ([5, 10, 15, 20].includes(saved)) setDuration(saved)
      setStorageReady(true)
    } catch {
      setMessage('לא הצלחנו לקרוא את הנתונים השמורים בדפדפן. אפשר להמשיך לתרגל ללא שמירת התקדמות.')
    }
  }, [])
  useEffect(() => {
    if (!session) return
    const timer = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(timer)
  }, [session])
  useEffect(() => {
    if (session && now >= session.endAt) {
      setSession(null)
      setSessionFinished(true)
    }
  }, [now, session])
  useEffect(() => () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel() }, [])

  const openExercise = useCallback((item: PracticeExercise) => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    setSpeechMessage('')
    setExercise(item)
  }, [])
  function navigate(next: Screen) {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    setExercise(null)
    setScreen(next)
  }
  function saveDuration(value: number) {
    setDuration(value)
    try { localStorage.setItem(DURATION_KEY, String(value)) } catch { setMessage('לא ניתן לשמור את משך התרגול בדפדפן הזה.') }
  }
  function complete() {
    if (!exercise) return
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    const next = [...completions, { exerciseId: exercise.id, date: localDate() }]
    setCompletions(next)
    if (storageReady) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) } catch { setMessage('לא ניתן לשמור את ההתקדמות בדפדפן הזה. התרגול יופיע עד לסגירת העמוד בלבד.') }
    }
    setExercise(null)
    setMessage('כל הכבוד שהקדשת לעצמך זמן! התרגול הושלם.')
  }
  function speak(text: string) {
    if (!('speechSynthesis' in window)) {
      setSpeechMessage('הקראה אינה זמינה בדפדפן הזה.')
      return
    }
    const voice = window.speechSynthesis.getVoices().find(item => item.lang.toLowerCase().startsWith('he'))
    if (!voice) {
      setSpeechMessage('לא נמצא קול עברי במכשיר. אפשר להמשיך עם ההוראות הכתובות.')
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'he-IL'
    utterance.voice = voice
    utterance.onerror = () => setSpeechMessage('ההקראה לא הצליחה. אפשר להמשיך עם ההוראות הכתובות.')
    setSpeechMessage('')
    window.speechSynthesis.speak(utterance)
  }
  function startSession() {
    const time = Date.now()
    setNow(time)
    setSession({ endAt: time + duration * 60_000, duration })
    setSessionFinished(false)
    setScreen('library')
    setExercise(null)
  }

  const todayCount = completions.filter(item => item.date === localDate()).length
  const uniqueDays = new Set(completions.map(item => item.date)).size
  const remaining = session ? Math.max(0, Math.ceil((session.endAt - now) / 1000)) : 0
  const filteredExercises = filter === 'all' ? exercises : exercises.filter(item => item.category === filter)
  const filteredOriginals = filter === 'all' ? originalExercises : originalExercises.filter(item => item.category === filter)
  const categoryFor = (id: CategoryId) => categories.find(item => item.id === id)!
  const sourceSummaries = exercise
    ? 'pages' in exercise
      ? exercise.summaries
      : originalExercises.flatMap(item => item.summaries.filter(summary => summary.relatedTo?.includes(exercise.id)))
    : []

  return <div className="app-shell" dir="rtl">
    <aside className="sidebar">
      <button className="brand" onClick={() => navigate('home')} aria-label="SpeakEasy, לדף הבית"><span className="brand-mark"><AudioLines size={22} /></span><span><b>SpeakEasy</b><small>FOR IDAN</small></span></button>
      <div className="nav-label">המרחב שלי</div>
      <nav className="navigation" aria-label="ניווט ראשי">
        <button className={screen === 'home' && !exercise ? 'active' : ''} onClick={() => navigate('home')}><House size={19} /> דף הבית</button>
        <button className={screen === 'library' || exercise ? 'active' : ''} onClick={() => { setFilter('all'); navigate('library') }}><Library size={19} /> ספריית התרגילים</button>
        <button className={screen === 'progress' && !exercise ? 'active' : ''} onClick={() => navigate('progress')}><TrendingUp size={19} /> ההתקדמות שלי</button>
        <button className={screen === 'source' && !exercise ? 'active' : ''} onClick={() => navigate('source')}><BookOpen size={19} /> חומר המקור</button>
      </nav>
      <div className="sidebar-bottom"><div className="side-note"><Sparkles size={18} /><strong>מתקדמים בקצב שלך</strong><p>כל רגע של תרגול הוא רגע בשבילך.</p></div><div className="profile"><span className="avatar">ע</span><span><strong>המרחב של עידן</strong><small>נעים שבאת!</small></span><Heart size={17} /></div></div>
    </aside>

    <div className="main-wrap">
      <header className="topbar"><div className="mobile-brand"><span className="brand-mark"><AudioLines size={18} /></span><b>SpeakEasy</b></div><div className="breadcrumb">המרחב של עידן <ChevronLeft size={14} /> <strong>{exercise ? exercise.title : ({ home: 'דף הבית', library: 'ספריית התרגילים', progress: 'ההתקדמות שלי', source: 'חומר המקור' })[screen]}</strong></div><div className="top-right"><span className="privacy-pill"><ShieldCheck size={15} /> המרחב הפרטי שלך</span><span className="avatar small-avatar">ע</span></div></header>
      <main className="main-content">
        {message && <div className="banner" role="status"><span>{message}</span><button aria-label="סגירה" onClick={() => setMessage('')}><X size={17} /></button></div>}
        {sessionFinished && <div className="banner success" role="status"><span>הזמן שבחרת הסתיים. כל הכבוד שהקדשת זמן לעצמך! אפשר להמשיך או לעצור כאן.</span><button aria-label="סגירה" onClick={() => setSessionFinished(false)}><X size={17} /></button></div>}
        {session && <div className="session-bar"><div><span className="session-pulse" /><strong>זמן לעצמך</strong><span> · {session.duration} דקות שבחרת</span></div><div className="session-controls"><strong dir="ltr">{formatTime(remaining)}</strong><button onClick={() => { setSession(null); setMessage('סיימת את זמן התרגול. אפשר לחזור מתי שתרצה.') }}><Square size={13} /> סיום</button></div></div>}

        {exercise ? <div className="exercise-view">
          <button className="back-link" onClick={() => { setExercise(null); if ('speechSynthesis' in window) window.speechSynthesis.cancel() }}><ArrowRight size={17} /> חזרה לתרגילים</button>
          <div className="exercise-heading"><div><div className="section-kicker"><Sparkles size={14} /> {'pages' in exercise ? (interactiveOriginalIds.has(exercise.id) ? 'תרגיל מקורי · אינטראקטיבי' : 'תרגיל מקורי · סריקה') : 'פעילות חדשה · בהשראת חומר המקור'}</div><h1>{exercise.title}</h1>{!('pages' in exercise) && <p>{exercise.subtitle}</p>}</div>{!('pages' in exercise) && <span className="duration-chip"><Clock3 size={15} /> {exercise.duration}</span>}</div>
          <div className="exercise-layout"><div className="exercise-main">
            {!('pages' in exercise) && <div className="instruction"><div><strong>איך משחקים?</strong><p>{exercise.instruction}</p></div><button className="sound-button" onClick={() => speak(exercise.instruction)} aria-label="הקראת ההוראות"><Volume2 size={20} /></button></div>}
            <SourceSummaries summaries={sourceSummaries} related={!('pages' in exercise)} speak={speak} />
            {speechMessage && <p className="notice" role="status">{speechMessage}</p>}
            {'pages' in exercise
              ? interactiveOriginalIds.has(exercise.id)
                ? <><details className="original-instructions"><summary>הוראות המקור והדפים הסרוקים</summary><OriginalExerciseContent key={`source-${exercise.id}`} exercise={exercise} /></details><p className="transcription-note">הטקסטים הומרו ידנית ועשויות להיות שגיאות תמלול. אפשר להשוות לדפי המקור.</p><OriginalInteractive key={`interactive-${exercise.id}`} exercise={exercise} /></>
                : <OriginalExerciseContent key={`activity-${exercise.id}`} exercise={exercise} />
              : <ExerciseContent key={`activity-${exercise.id}`} exercise={exercise} />}
            <Recorder key={`recorder-${exercise.id}`} />
            <div className="exercise-actions"><button className="button primary" onClick={complete}><Check size={18} /> סיימתי לתרגל</button><button className="button ghost" onClick={() => { setExercise(null); if ('speechSynthesis' in window) window.speechSynthesis.cancel() }}><SkipForward size={18} /> לדלג הפעם</button></div>
          </div><aside className="exercise-aside"><div className="aside-icon"><Heart size={22} /></div><h3>אין לאן למהר</h3><p>אפשר לעצור, לדלג או לעשות הפסקה בכל רגע. התרגול הוא בשבילך.</p><div className="aside-divider" /><strong>רוצים לראות את המקור?</strong><p>{'pages' in exercise ? 'תקציר ההוראות מופיע לצד התרגיל. אפשר לעיין בדפים הזמינים בקובץ המקור.' : 'הפעילות כאן חדשה. תקציר נפרד מפנה לתרגיל קשור במסמך.'}</p><a href={`${sourcePdf}#page=${'pages' in exercise ? exercise.pages[0] : exercise.sourcePage}`} target="_blank" rel="noreferrer">פתיחת עמוד המקור <ArrowDownLeft size={15} /></a></aside></div>
        </div> : screen === 'home' ? <>
          <section className="hero"><div className="hero-copy"><div className="hero-tag"><Sparkles size={14} /> המקום שלך לדבר בחופשיות</div><h1>היי עידן, <span>טוב שבאת!</span></h1><p>כמה דקות לעצמך, בקצב שלך.<br />מוכנים לצאת לדרך?</p><button className="button primary" onClick={startSession}><Play size={16} fill="currentColor" /> מתחילים לתרגל <ArrowLeft size={17} /></button><div className="hero-foot"><Heart size={15} /> בלי לחץ, בלי ציונים, רק אתה והקצב שלך</div></div><div className="hero-art" aria-hidden="true"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-sparkle one">✦</div><div className="art-sparkle two">✳</div><div className="art-bubble bubble-back"><i /><i /><i /></div><div className="art-bubble bubble-front"><AudioLines size={74} strokeWidth={1.6} /></div><div className="art-heart"><Heart size={23} fill="currentColor" /></div></div></section>
          <div className="dashboard-row"><section className="daily-card"><div className="card-title-row"><div><span className="section-kicker">קצת זמן בשבילך</span><h2>התרגול היומי שלך</h2></div><span className="icon-box lavender"><Clock3 size={21} /></span></div><p>בחר כמה זמן מתאים לך היום. אפשר לעצור בכל רגע.</p><div className="daily-controls"><label htmlFor="duration">משך התרגול</label><select id="duration" value={duration} onChange={event => saveDuration(Number(event.target.value))}>{[5, 10, 15, 20].map(value => <option key={value} value={value}>{value} דקות</option>)}</select><button className="button dark" onClick={startSession}>בוא נתחיל <ArrowLeft size={16} /></button></div></section>
            <section className="today-card"><div className="card-title-row"><div><span className="section-kicker">כל צעד נחשב</span><h2>היום שלך</h2></div><span className="icon-box mint"><TrendingUp size={21} /></span></div><div className="today-number">{todayCount}<span> תרגולים שהושלמו</span></div><p>לא משנה כמה, העיקר שהקדשת לעצמך זמן.</p><button className="text-link" onClick={() => navigate('progress')}>להתקדמות שלי <ArrowLeft size={15} /></button></section></div>
          <div className="section-heading"><div><span className="section-kicker">מוכנים לבחור?</span><h2>מה בא לך לתרגל היום?</h2><p>כל התרגילים מחכים לך כאן, פשוט בחר מה שמעניין אותך.</p></div><button className="text-link" onClick={() => { setFilter('all'); navigate('library') }}>לכל התרגילים <ArrowLeft size={16} /></button></div>
          <div className="category-grid">{categories.map(category => <button key={category.id} className="category-card" onClick={() => { setFilter(category.id); navigate('library') }}><span className={`icon-box ${category.tone}`}><category.icon size={23} /></span><span className="category-text"><strong>{category.title}</strong><small>{category.description}</small></span><span className="card-arrow"><ArrowLeft size={17} /></span></button>)}</div>
          <div className="bottom-note"><span className="bottom-heart"><Heart size={17} /></span><span><strong>תזכורת קטנה:</strong> לא צריך להספיק הכול. כל תרגול הוא התחלה טובה.</span><Sparkles size={19} /></div>
        </> : screen === 'library' ? <>
          <div className="page-heading"><span className="section-kicker">לבחור מה שמתאים לך</span><h1>ספריית התרגילים</h1><p>תרגילים מתוך המסמך המקורי ופעילויות נוספות, בנפרד ובקצב שלך.</p></div>
          <div className="filter-row"><button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>הכול</button>{categories.map(category => <button key={category.id} className={filter === category.id ? 'active' : ''} onClick={() => setFilter(category.id)}>{category.title}</button>)}</div>
          {filteredOriginals.length > 0 && <><div className="library-section-heading"><h2>תרגילי המקור</h2><p>תרגילים אינטראקטיביים עם הוראות המקור</p></div><div className="exercise-grid">{filteredOriginals.map(item => { const category = categoryFor(item.category); return <button className="library-card original-card" key={item.id} onClick={() => openExercise(item)}><span className={`icon-box ${category.tone}`}><category.icon size={24} /></span><span className="library-category">{category.title} · {interactiveOriginalIds.has(item.id) ? 'אינטראקטיבי' : 'סריקה'}</span><strong>{item.title}</strong><p>עמודים בקובץ: {item.pages.join(', ')}</p><span className="library-card-footer"><span><BookOpen size={14} /> מתוך המסמך</span><span className="card-arrow"><ArrowLeft size={17} /></span></span></button> })}</div></>}
          {filteredExercises.length > 0 && <div className="library-section-heading additional-heading"><h2>פעילויות נוספות</h2><p>פעילויות חדשות בהשראת נושאים מהמקור</p></div>}
          <div className="exercise-grid">{filteredExercises.map(item => { const category = categoryFor(item.category); return <button className="library-card" key={item.id} onClick={() => openExercise(item)}><span className={`icon-box ${category.tone}`}><category.icon size={24} /></span><span className="library-category">{category.title} · פעילות חדשה</span><strong>{item.title}</strong><p>{item.subtitle}</p><span className="library-card-footer"><span><Clock3 size={14} /> {item.duration}</span><span className="card-arrow"><ArrowLeft size={17} /></span></span></button> })}</div>
          <div className="bottom-note"><CircleHelp size={18} /><span>רוצה לעיין בהוראות המקוריות? הן מחכות לך ב<a href="#" onClick={event => { event.preventDefault(); navigate('source') }}>חומר המקור</a>.</span></div>
        </> : screen === 'progress' ? <>
          <div className="page-heading"><span className="section-kicker">כל צעד נחשב</span><h1>ההתקדמות שלי</h1><p>כאן סופרים רק את הפעמים שבחרת לסיים פעילות. אין מדידה או הערכה של הדיבור.</p></div>
          <div className="stats-grid"><div className="stat-card"><span className="icon-box lavender"><Check size={21} /></span><strong>{completions.length}</strong><p>פעילויות שהושלמו</p></div><div className="stat-card"><span className="icon-box mint"><Clock3 size={21} /></span><strong>{uniqueDays}</strong><p>ימים שבהם תרגלת</p></div><div className="stat-card"><span className="icon-box peach"><Sparkles size={21} /></span><strong>{todayCount}</strong><p>פעילויות היום</p></div></div>
          <section className="history-card"><h2>רגעים של תרגול</h2>{completions.length === 0 ? <div className="empty-state"><Sparkles size={25} /><p>כשתסיים פעילות, היא תופיע כאן. מתחילים מתי שנוח לך.</p><button className="button primary compact" onClick={() => navigate('library')}>לתרגילים <ArrowLeft size={16} /></button></div> : <div className="history-list">{[...completions].reverse().slice(0, 10).map((item, i) => <div key={`${item.date}-${i}`}><span className="icon-box small mint"><Check size={16} /></span><strong>{[...exercises, ...originalExercises].find(e => e.id === item.exerciseId)?.title}</strong><time>{item.date.split('-').reverse().join('.')}</time></div>)}</div>}<p className="privacy-text"><ShieldCheck size={16} /> הנתונים נשמרים בדפדפן הזה בלבד. מחיקת נתוני הדפדפן תמחק גם אותם.</p></section>
        </> : <>
          <div className="page-heading"><span className="section-kicker">מפת התרגילים</span><h1>חומר המקור</h1><p>מפת נושאים מתוך ה־PDF שסופק. ההוראות המקוריות נמצאות במסמך עצמו, ללא שינוי.</p></div>
          <div className="source-intro"><span className="icon-box lavender"><BookOpen size={23} /></span><div><strong>תרגילי המקור והפעילויות הנוספות</strong><p>תרגילי המקור מוצגים מתוך סריקות המסמך בספריית התרגילים. הפעילויות הנוספות הן חדשות ומסומנות בנפרד.</p><button className="text-link" onClick={() => { setFilter('all'); navigate('library') }}>לספריית התרגילים <ArrowLeft size={15} /></button></div><a className="button outline compact" href={sourcePdf} target="_blank" rel="noreferrer">למסמך המלא <ArrowDownLeft size={15} /></a></div>
          <div className="inventory">{inventory.map(item => <section key={item.title}><div><h2>{item.title}</h2><p>{item.detail}</p></div><div className="page-links"><span>עמודים בקובץ:</span>{item.pages.map(page => <a key={page} href={`${sourcePdf}#page=${page}`} target="_blank" rel="noreferrer">{page}</a>)}</div></section>)}</div>
          <p className="source-disclaimer">מספרי העמודים מתייחסים לסדר הדפים בקובץ, לא למספרי העמודים המודפסים.</p>
        </>}
        <footer><span>נבנה באהבה לעידן <Heart size={13} /></span><span><ShieldCheck size={14} /> פרטי ונשאר אצלך</span></footer>
      </main>
    </div>
    <nav className="mobile-nav" aria-label="ניווט ראשי בנייד"><button className={screen === 'home' && !exercise ? 'active' : ''} onClick={() => navigate('home')}><House size={20} /><span>בית</span></button><button className={screen === 'library' || exercise ? 'active' : ''} onClick={() => { setFilter('all'); navigate('library') }}><Library size={20} /><span>תרגילים</span></button><button className={screen === 'progress' && !exercise ? 'active' : ''} onClick={() => navigate('progress')}><TrendingUp size={20} /><span>התקדמות</span></button><button className={screen === 'source' && !exercise ? 'active' : ''} onClick={() => navigate('source')}><BookOpen size={20} /><span>המקור</span></button></nav>
  </div>
}

export default App
