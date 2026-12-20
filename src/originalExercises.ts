import type { CategoryId, ExerciseId } from './data'

export interface SourceSummary {
  title: string
  summary: string
  page: number
  relatedTo?: ExerciseId[]
}

export interface OriginalExercise {
  id: `source-${string}`
  category: CategoryId
  title: string
  pages: number[]
  summaries: SourceSummary[]
}

// Each entry points to the supplied scan, including continuation pages.
export const originalExercises: OriginalExercise[] = [
  { id: 'source-colors', category: 'visual', title: 'זיהוי צבעים', pages: [1], summaries: [
    { title: 'צבעים', page: 1, relatedTo: ['colors'], summary: 'במקור מתבוננים בצבעים ומתארים את מה שרואים, תוך התייחסות למודעות לדיבור ולהפקת קול. המקור מבקש גם הקלטה.' },
  ] },
  { id: 'source-shapes-numbers', category: 'visual', title: 'צורות ומספרים', pages: [2], summaries: [
    { title: 'צורות', page: 2, summary: 'דף הצורות מופיע כהמשך; ההוראות לתרגיל הצורות אינן מופיעות בקובץ שסופק.' },
    { title: 'מספרים', page: 2, relatedTo: ['numbers'], summary: 'במקור מתבוננים במספרים שבתוך העיגולים ומתארים את מה שרואים, תוך התייחסות להפקת קול. חלק מתחילת ההוראה מוסתר בסריקה.' },
  ] },
  { id: 'source-letters', category: 'visual', title: 'אותיות', pages: [3], summaries: [
    { title: 'אותיות', page: 3, relatedTo: ['numbers'], summary: 'דף האותיות מופיע בקובץ, אך עמוד ההוראות לתרגיל אינו כלול בו.' },
  ] },
  { id: 'source-visual-reading', category: 'visual', title: 'קריאה ודימויים חזותיים', pages: [4, 5, 6], summaries: [
    { title: 'קריאה ודימויים', page: 4, summary: 'המקור מתאר קריאה תוך התמקדות בדימויים ובהפקת קול, ומציין סימונים שלפיהם נעשות הפוגות.' },
  ] },
  { id: 'source-pictures', category: 'pictures', title: 'תיאור תמונות', pages: [7], summaries: [
    { title: 'תיאור תמונות', page: 7, relatedTo: ['picture'], summary: 'במקור מתארים את הפעולות בתמונה ומדמיינים מה קרה לפניה ומה עשוי לקרות אחריה, תוך התייחסות להפקת קול ולהפוגות.' },
  ] },
  { id: 'source-stories', category: 'conversation', title: 'בניית סיפורים', pages: [8], summaries: [
    { title: 'סיפורים וזיכרונות', page: 8, summary: 'המקור מציע לספר על זיכרונות הקשורים לרשימת נושאים, ללא תכנון מראש, ומבקש להקליט.' },
  ] },
  { id: 'source-conversation', category: 'conversation', title: 'שיחות ספונטניות', pages: [9], summaries: [
    { title: 'שיחה עם שותף', page: 9, relatedTo: ['conversation'], summary: 'במקור שותף או קלינאי פותחים בשאלה, ומשם השיחה מתפתחת לפי תחומי העניין של המשתתפים.' },
  ] },
  { id: 'source-questions', category: 'voice', title: 'הקשבה ומענה לשאלות', pages: [10], summaries: [
    { title: 'הקשבה ומענה', page: 10, summary: 'במקור מקשיבים לסיפור קצר מפי שותף או קלינאית, מפיקים קול בזמן ההקשבה ומשיבים תשובה קצרה לשאלה.' },
  ] },
  { id: 'source-counting', category: 'voice', title: 'יצירת קול וספירה', pages: [10, 18], summaries: [
    { title: 'ספירת כוכבים', page: 10, summary: 'במקור סופרים בשקט את הכוכבים בכל ריבוע ובמקביל מפיקים קול.' },
  ] },
  { id: 'source-picture-voice', category: 'pictures', title: 'תיאור תמונות ומודעות לקול', pages: [11], summaries: [
    { title: 'תמונות ומודעות לקול', page: 11, summary: 'במקור מתבוננים בתמונות ומתארים תמונה ששותף או קלינאית מצביעים עליה, תוך התייחסות לסימוני הרמזור מהתרגיל הקודם.' },
  ] },
  { id: 'source-syllable-voice', category: 'voice', title: 'הברות ומודעות לקול', pages: [12], summaries: [
    { title: 'מילים ומודעות לקול', page: 12, summary: 'במקור מתבוננים בטבלת המילים ואומרים מילה ששותף או קלינאית מצביעים עליה, תוך התייחסות לסימוני הרמזור.' },
  ] },
  { id: 'source-lines', category: 'voice', title: 'מעקב אחר קווים', pages: [13], summaries: [
    { title: 'קווים צבעוניים', page: 13, summary: 'במקור עוקבים באצבע אחר קווים צהובים וירוקים ומשלבים את המעקב בתרגול הקול המתואר בדף.' },
  ] },
  { id: 'source-traffic', category: 'voice', title: 'רמזור ויצירת קול', pages: [14], summaries: [
    { title: 'סימוני הרמזור', page: 14, relatedTo: ['traffic'], summary: 'המקור משתמש בשורות של סימוני רמזור: לכל צבע משויכת הנחיה שונה בנוגע להפקת קול, ובין השורות מצוינת הפוגה.' },
  ] },
  { id: 'source-syllable-series', category: 'inner', title: 'סדרות הברות', pages: [15], summaries: [
    { title: 'סדרות מהטבלה', page: 15, summary: 'במקור שותף או קלינאית אומרים סדרות הברות, והמתרגל חוזר עליהן בשקט או בקול ומתנסה גם באינטונציה.' },
    { title: 'סדרה חופשית', page: 15, summary: 'המקור מציע ליצור רצפים קצרים של הברות חסרות משמעות, בשקט או בקול, עם אפשרות לשותף ולשינוי אינטונציה.' },
  ] },
  { id: 'source-inner-reading', category: 'inner', title: 'קריאת הברות ודיבור פנימי', pages: [16], summaries: [
    { title: 'הברות בשקט ובקול', page: 16, summary: 'במקור קוראים טבלת הברות לסירוגין בדממה ובקול לפי הסימון, תוך התמקדות בדיבור הפנימי.' },
  ] },
  { id: 'source-inner-story', category: 'inner', title: 'קריאה וסיפור בדיבור פנימי', pages: [17], summaries: [
    { title: 'קריאת קטעים', page: 17, summary: 'המקור מציע לקרוא פסקאות בשקט ולהתמקד בדיבור הפנימי במהלך הקריאה.' },
    { title: 'סיפור חוויה', page: 17, relatedTo: ['inner'], summary: 'המקור מציע לספר בדממה על חוויה, ובהמשך להתנסות גם בנושאים אחרים.' },
  ] },
  { id: 'source-maze', category: 'voice', title: 'מעקב אחר מבוך', pages: [18], summaries: [
    { title: 'מסלול במבוך', page: 18, summary: 'במקור עוקבים אחר מסלול המבוך מהחץ אל השמש ובחזרה, ובמקביל מפיקים קול.' },
  ] },
  { id: 'source-ideas', category: 'pictures', title: 'תמונות ופיתוח רעיונות', pages: [19, 20], summaries: [
    { title: 'רעיונות מתוך תמונה', page: 19, summary: 'במקור מתבוננים בתמונות ומפתחים רעיונות בדיבור פנימי לצד הפקת קול, בלי צורך להגות את המחשבות.' },
  ] },
  { id: 'source-reading-voice', category: 'voice', title: 'יצירת קול בזמן קריאה', pages: [20], summaries: [
    { title: 'קריאה פנימית וקול', page: 20, summary: 'במקור קוראים משפטים בדיבור פנימי ובמקביל מפיקים קול, ללא צורך להגות את המשפטים.' },
  ] },
  { id: 'source-intonation', category: 'voice', title: 'אינטונציה ומשמעות', pages: [21], summaries: [
    { title: 'משפטים ואינטונציה', page: 21, summary: 'במקור חוזרים על משפטים ומנסים דפוסי אינטונציה המדגימים מצבי רוח ומשמעויות שונות.' },
  ] },
  { id: 'source-syllable-shapes', category: 'sounds', title: 'הברות וצורות', pages: [22], summaries: [
    { title: 'צורות והברות', page: 22, summary: 'במקור כל צורה מייצגת הברה; ההנחיה מבחינה בין צורות מחוברות לבין רווחים ביניהן ומתייחסת להפקת קול.' },
  ] },
  { id: 'source-vowels', category: 'sounds', title: 'הברות ותנועות', pages: [23], summaries: [
    { title: 'תנועות לפי צורות', page: 23, summary: 'במקור משלבים צלילי תנועה בהברות לפי הצורות, עם הבחנה בין צורות מחוברות לרווחים.' },
    { title: 'תנועות ללא צורות', page: 23, summary: 'המקור מתאר חזרה על הפעילות גם בלי להתבונן בצורות.' },
  ] },
  { id: 'source-speech-sounds', category: 'sounds', title: 'הברות וצלילי דיבור', pages: [24], summaries: [
    { title: 'צלילי דיבור לפי צורות', page: 24, summary: 'במקור משלבים תנועות ועיצורים בהברות לפי הצורות, תוך הבחנה בין חיבורים לרווחים.' },
    { title: 'צלילים ללא צורות', page: 24, summary: 'המקור מתאר חזרה על הפעילות גם בלי להתבונן בצורות.' },
  ] },
  { id: 'source-syllable-chains', category: 'sounds', title: 'שרשראות הברות', pages: [25, 26, 27], summaries: [
    { title: 'עמודות הברות', page: 25, summary: 'במקור קוראים עמודות של הברות כרצף, תוך התייחסות להפקת קול לאורך העמודה.' },
  ] },
  { id: 'source-topics', category: 'conversation', title: 'תיאור מחשבות ונושאים', pages: [28, 40], summaries: [
    { title: 'מחשבות על נושאים', page: 28, summary: 'במקור מתארים מחשבות על נושאים מתוך רשימה, תוך התייחסות להברות ולהפקת קול.' },
  ] },
  { id: 'source-reading-turns', category: 'sounds', title: 'הברה בכל פעם בזמן קריאה', pages: [29, 33, 32, 34], summaries: [
    { title: 'קריאה בתורות ולבד', page: 29, summary: 'במקור קוראים פסקאות תחילה בתורות עם שותף או קלינאי, הברה בכל תור, ואחר כך קוראים את הפסקאות לבד. המקור מבקש גם הקלטה.' },
  ] },
  { id: 'source-story-building', category: 'sounds', title: 'בניית סיפור בהברות', pages: [30, 31], summaries: [
    { title: 'התחלות משפטים', page: 30, summary: 'בעמוד זה מופיע המשך של הנחיה ליצירת משפטים; תחילת ההנחיה אינה כלולה בקובץ.' },
    { title: 'בניית סיפור בשלבים', page: 31, summary: 'במקור קוראים משפטים המתרחבים בהדרגה בהברה נוספת, ואז ממשיכים את הסיפור בעזרת הדמיון.' },
  ] },
  { id: 'source-spontaneous-speech', category: 'conversation', title: 'פיתוח דיבור ספונטני', pages: [32], summaries: [
    { title: 'דיבור חופשי', page: 32, summary: 'במקור מתנסים בדיבור חופשי לבד או בשיחה, תחילה במשך 30–60 שניות ובהמשך כרצף הברות. המקור מבקש גם הקלטה.' },
  ] },
  { id: 'source-sentences', category: 'sounds', title: 'הברות בקריאה ובדיבור', pages: [35, 36, 37], summaries: [
    { title: 'קריאת משפטים', page: 35, summary: 'במקור קוראים משפטים כרצף של הברות, תוך התייחסות למיתרי הקול. המקור מבקש גם הקלטה.' },
  ] },
  { id: 'source-story-reading', category: 'sounds', title: 'קריאת סיפורים', pages: [38], summaries: [
    { title: 'קריאת פסקאות', page: 38, summary: 'במקור קוראים כל פסקה פעמיים: פעם בהתמקדות בתנועות ופעם בהברות השלמות, תוך התייחסות להפקת קול. המקור מבקש גם הקלטה.' },
  ] },
  { id: 'source-picture-descriptions', category: 'pictures', title: 'תיאור תמונות ומחשבות', pages: [39, 40], summaries: [
    { title: 'תיאור תמונות', page: 39, summary: 'במקור מתארים בקצרה את התמונות או מחשבות שהן מעוררות, תוך התייחסות להפקת הברות. המקור מבקש גם הקלטה.' },
  ] },
]
