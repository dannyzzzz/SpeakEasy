import {
  AudioLines, Brain, CircleDot, Images, MessageCircle, Palette,
  type LucideIcon,
} from 'lucide-react'

export type ExerciseId = 'colors' | 'numbers' | 'traffic' | 'picture' | 'conversation' | 'inner'
export type CategoryId = 'inner' | 'voice' | 'sounds' | 'visual' | 'pictures' | 'conversation'

export interface Category {
  id: CategoryId
  title: string
  description: string
  icon: LucideIcon
  tone: string
}

export interface Exercise {
  id: ExerciseId
  category: CategoryId
  title: string
  subtitle: string
  instruction: string
  sourcePage: number
  duration: string
}

export const categories: Category[] = [
  { id: 'inner', title: 'דיבור פנימי', description: 'מחשבות ומילים בראש', icon: Brain, tone: 'violet' },
  { id: 'voice', title: 'הפקת קול', description: 'מגלים את הקול שלנו', icon: AudioLines, tone: 'coral' },
  { id: 'sounds', title: 'צלילים והברות', description: 'משחקים עם מילים', icon: CircleDot, tone: 'blue' },
  { id: 'visual', title: 'תרגילים חזותיים', description: 'צבעים, מספרים וצורות', icon: Palette, tone: 'mint' },
  { id: 'pictures', title: 'תיאור תמונות', description: 'סיפור ששווה תמונה', icon: Images, tone: 'peach' },
  { id: 'conversation', title: 'שיחה חופשית', description: 'פשוט לדבר על מה שאוהבים', icon: MessageCircle, tone: 'yellow' },
]

// Page numbers refer to the PDF's page order, not the printed book pagination.
export const exercises: Exercise[] = [
  { id: 'colors', category: 'visual', title: 'רצף של צבעים', subtitle: 'נתבונן בצבעים ונבחר מה לספר', instruction: 'הסתכל על הצבעים. אפשר להגיד את השמות שלהם או לתאר מה הם מזכירים לך. בחר רצף חדש מתי שתרצה.', sourcePage: 1, duration: '2–3 דקות' },
  { id: 'numbers', category: 'sounds', title: 'מספרים ואותיות', subtitle: 'סדרה קטנה, המון אפשרויות', instruction: 'בחר מספרים או אותיות והתבונן בסדרה. אפשר לקרוא אותה בקול, בשקט או לבחור רק חלק ממנה.', sourcePage: 2, duration: '2–3 דקות' },
  { id: 'traffic', category: 'voice', title: 'הרמזור שלי', subtitle: 'רגע לעצור, לבחור ולהמשיך', instruction: 'לחץ על אחד הצבעים ובחר מה מתאים לך כרגע. הרמזור הוא כלי לבחירה אישית, ולא הוראה להפקת קול.', sourcePage: 14, duration: '2 דקות' },
  { id: 'picture', category: 'pictures', title: 'מה הסיפור בתמונה?', subtitle: 'מסתכלים, מדמיינים ומספרים', instruction: 'הסתכל על התמונה וספר מה מעניין אותך בה. אפשר לדמיין מה קרה לפני או מה יקרה אחר כך.', sourcePage: 7, duration: '3 דקות' },
  { id: 'conversation', category: 'conversation', title: 'פותחים שיחה', subtitle: 'שאלות טובות לסיפורים מעניינים', instruction: 'בחר שאלה וספר עליה כמה שמתאים לך. אפשר גם לענות יחד עם מישהו אחר.', sourcePage: 9, duration: '3–5 דקות' },
  { id: 'inner', category: 'inner', title: 'רגע של מחשבה', subtitle: 'נותנים לדמיון להוביל', instruction: 'בחר נושא וחשוב עליו בדרך שנוחה לך. אם מתחשק, אפשר גם לשתף מחשבה בקול.', sourcePage: 17, duration: '2 דקות' },
]

export const inventory = [
  { title: 'דימויים חזותיים', detail: 'זיהוי צבעים, מספרים, אותיות ותמונות; תיאור תמונות.', pages: [1, 2, 3, 4, 5, 6, 7] },
  { title: 'פיתוח מחשבות ושיחה', detail: 'בניית סיפורים ושאלות לשיחה ספונטנית.', pages: [8, 9] },
  { title: 'דיבור פנימי', detail: 'קריאת הברות וטקסטים וסיפור חוויה בדיבור פנימי.', pages: [15, 16, 17] },
  { title: 'מודעות להפקת קול', detail: 'פעילויות עם רמזור, קווים, תמונות, ספירה וקריאה.', pages: [10, 11, 12, 13, 14, 18, 19, 20, 21] },
  { title: 'הברות, קריאה ודיבור', detail: 'הברות בודדות ומחוברות, קריאה, תיאורים וסיפורים.', pages: [22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40] },
]
