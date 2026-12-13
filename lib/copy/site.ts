// Site-wide wording (navbar, footer, CTA bands, guarantees). Persian, «شما» voice; no superlatives,
// no promises beyond the three guarantees (file 11 §8). Prices never live here.

export const cta = {
  start: "شروع تشخیص رایگان",
  book: "رزرو تماس",
  /** Risk-reducing micro-copy beside every primary CTA (MASTER_BRIEF §9.2). [Draft: «۴ دقیقه» to be measured on real runs] */
  trust: ["رایگان", "حدود ۴ دقیقه", "بدون تعهد"],
};

/** The four buyer groups and their landings (docs/21 §4; G3/G4 landings are Sprint 2 skeletons). */
export const groups = [
  { code: "G1", href: "/kasb-o-kar", label: "کسب‌وکار کوچک", line: "صاحب کسب‌وکار با ۱ تا ۱۹ نفر کارکنان" },
  { code: "G2", href: "/sazman", label: "سازمان", line: "مدیران سازمان‌های ۲۰ تا ۲۰۰ نفره" },
  { code: "G4", href: "/freelancer", label: "متخصص مستقل", line: "پزشک، وکیل، مشاور، طراح، مدرس" },
  { code: "G3", href: "/shoroo", label: "راه‌اندازی", line: "تازه شروع کرده‌اید یا در راه هستید" },
] as const;

export const nav = [
  { href: "/khadamat", label: "خدمات", mega: true },
  { href: "/kasb-o-kar", label: "راه‌حل‌ها", groups: true },
  { href: "/natije-mehvar", label: "نتیجه‌محور" },
  { href: "/sanat", label: "صنایع" },
  { href: "/nemoone-kar", label: "نمونه‌کار" },
  { href: "/darbare", label: "درباره ما" },
  { href: "/tamas", label: "تماس" },
] as const;

export const legalLinks = [
  { href: "/qavanin", label: "قوانین و مقررات" },
  { href: "/harim", label: "حریم خصوصی" },
  { href: "/bazgasht", label: "بازگشت وجه" },
];

/** The only three guarantees (file 11 §8; claims handled per file 32 §14). [Draft Persian] */
export const guarantees = [
  {
    title: "بازگشت هزینهٔ بررسی",
    text: "اگر گزارش بررسی متمرکز چیزی پیدا نکند که ارزش اقدام داشته باشد، هزینهٔ آن را برمی‌گردانیم.",
  },
  {
    title: "دو دور اصلاح",
    text: "در پروژه‌های قیمت‌ثابت، دو دور اصلاح در چارچوب توافق‌شده بخشی از کار است.",
  },
  {
    title: "ماه بدون نتیجه",
    text: "در پلن نتیجه‌محور، در ماهی که سیستم ما هیچ نتیجهٔ تأییدشده‌ای ثبت نکند، بابت نتیجه چیزی نمی‌پردازید؛ هزینهٔ پایه همچنان لازم است.",
  },
];

/** «قیمت‌ها تا پایان آذر معتبر است» — the only urgency device (file 11 §9). */
export const validityLine = (month: string) => `قیمت‌ها تا پایان ${month} معتبر است.`;

/** Speed-to-lead promise (docs/30 §4, Q71 default). [Draft until Q71 is closed] */
export const responsePromise = "همکار ما در ساعات کاری تا ۲ ساعت بعد تماس می‌گیرد؛ خارج از ساعات کاری، ظرف یک روز کاری.";
