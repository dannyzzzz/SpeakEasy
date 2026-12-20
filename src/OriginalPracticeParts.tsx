import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'

export type Crop = { page: number; x: number; y: number; width: number; height: number }

export function PracticeText({ text, vertical = false }: { text: string; vertical?: boolean }) {
  const [selected, setSelected] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  useEffect(() => {
    setSelected(null)
    setMessage('')
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  }, [text])
  useEffect(() => () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel() }, [])

  function speak() {
    if (!('speechSynthesis' in window)) {
      setMessage('הקראה אינה זמינה בדפדפן הזה. אפשר לקרוא ללא הקראה.')
      return
    }
    const voice = window.speechSynthesis.getVoices().find(item => item.lang.toLowerCase().startsWith('he'))
    if (!voice) {
      setMessage('לא נמצא קול עברי במכשיר. אפשר לקרוא ללא הקראה.')
      return
    }
    const utterance = new SpeechSynthesisUtterance(text.replace(/\s*\|\s*/g, ' '))
    utterance.lang = 'he-IL'
    utterance.voice = voice
    utterance.onerror = () => setMessage('ההקראה לא הצליחה. אפשר לקרוא ללא הקראה.')
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
    setMessage('')
  }

  return <>
    <div className={`digital-text ${vertical ? 'digital-chain' : ''}`} aria-label="טקסט לתרגול">
      {text.split(/\s+/).map((word, i) => word === '|'
        ? <span key={i} className="reading-pause" aria-label="סימן הפוגה">|</span>
        : <button key={i} className={selected === i ? 'selected' : ''} aria-pressed={selected === i} onClick={() => setSelected(i)}>{word}</button>)}
    </div>
    <button className="button outline compact extra-button" onClick={speak}>הקראת הטקסט</button>
    {message && <p className="notice" role="status">{message}</p>}
  </>
}

export function Navigation({ index, total, onChange, item = 'שורה' }: { index: number; total: number; onChange: (value: number) => void; item?: string }) {
  return <div className="practice-navigation">
    <button className="button outline compact" disabled={index === 0} onClick={() => onChange(index - 1)}><ArrowRight size={15} /> הקודם</button>
    <span>{item} {index + 1} מתוך {total}</span>
    <button className="button outline compact" disabled={index === total - 1} onClick={() => onChange(index + 1)}>הבא <ArrowLeft size={15} /></button>
  </div>
}

export function SourceCrop({ crop }: { crop: Crop }) {
  const [failed, setFailed] = useState(false)
  return <div className="practice-crop" style={{ aspectRatio: `${crop.width} / ${crop.height}` }} role="img" aria-label={`קטע מתוך עמוד ${crop.page} במקור`}>
    <img alt="" onError={() => setFailed(true)} onLoad={() => setFailed(false)} src={`${import.meta.env.BASE_URL}source-pages/${String(crop.page).padStart(2, '0')}.jpg`} style={{ width: `${1191 / crop.width * 100}%`, left: `${-crop.x / crop.width * 100}%`, top: `${-crop.y / crop.height * 100}%` }} />
    {failed && <span className="crop-error" role="alert">לא ניתן להציג את הקטע. אפשר לפתוח את הוראות המקור.</span>}
  </div>
}
