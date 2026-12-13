// The 13 wizard industries (docs/12 §3, playbooks §4). Leaks are written in the owner's voice;
// first steps describe outcomes, never service codes. No statistics (docs/12 §4: never quote unsourced %).
// `wizard` is the industry code the wizard and the API use (roiyan-api docs/ENGINE.md §1).
// [REVIEW] wording is Claude's draft from docs/12 — founders approve before launch.

export type Industry = {
  slug: string;
  wizard: string;
  name: string;
  /** Usual buyer groups; the first one pre-fills the wizard. */
  groups: ("G1" | "G2" | "G3" | "G4")[];
  /** Owner-voice leak, one line, for cards. */
  leak: string;
  /** 2–3 leaks for the industry page. */
  leaks: string[];
  /** What we usually fix first, as outcomes. */
  firstStep: string;
  /** Pay-for-results after the full diagnostic, when docs/12 lists a unit; plain words. */
  results?: string;
  /** Season note from docs/12 §1.8 when there is one. [VERIFY dates each year] */
  season?: string;
};

export const industries: Industry[] = [
  {
    slug: "pezeshki",
    wizard: "medical",
    name: "پزشکی و دندانپزشکی",
    groups: ["G1", "G4", "G2"],
    leak: "وقت می‌گیرند ولی نمی‌آیند",
    leaks: ["نوبت‌های خالی و بیمارهایی که بدون خبر نمی‌آیند", "نوبت‌دهی تلفنی و دایرکتی که وقت منشی را می‌گیرد", "بیمارهای قبلی که دیگر یادآوری نمی‌گیرند"],
    firstStep: "نوبت‌دهی آنلاین با یادآوری پیامکی، و ثبت درست مطب روی نقشه‌ها.",
    results: "بعد از تشخیص کامل، می‌شود برای هر نوبت تأییدشده جدا پرداخت کرد.",
  },
  {
    slug: "zibayi",
    wizard: "beauty",
    name: "زیبایی و آرایشگاه",
    groups: ["G1", "G4"],
    leak: "دایرکت‌ها دیر جواب داده می‌شوند",
    leaks: ["نوبت‌گرفتن در دایرکت، آن هم شب‌ها", "مشتری‌هایی که دوباره نوبت نمی‌گیرند", "فهرست مشتری‌ها فقط در گوشی است"],
    firstStep: "نوبت‌دهی با یادآوری، یا سیستم پاسخ و ثبت سفارش در دایرکت اینستاگرام.",
    results: "بعد از تشخیص کامل، برای نوبت تأییدشده یا سفارش ثبت‌شده در دایرکت.",
    season: "بهمن و اسفند، پیش از نوروز، شلوغ‌ترین فصل است.",
  },
  {
    slug: "restoran",
    wizard: "restaurant",
    name: "رستوران و کافه",
    groups: ["G1"],
    leak: "مشتری‌های قدیمی برنمی‌گردند",
    leaks: ["هیچ برنامه‌ای برای برگرداندن مشتری‌ها نیست", "نظرهای آنلاین بی‌پاسخ می‌ماند", "روی نقشه‌ها درست دیده نمی‌شوید"],
    firstStep: "باشگاه مشتریان پیامکی با کد تخفیف، و ثبت درست روی نقشه‌ها.",
    results: "بعد از تشخیص کامل، برای هر کد باشگاه که مشتری استفاده کند.",
    season: "شب یلدا و ماه‌های پیش از نوروز فرصت کمپین است.",
  },
  {
    slug: "forushgah",
    wizard: "shop",
    name: "فروشگاه",
    groups: ["G1", "G3"],
    leak: "کسی در محله پیدایمان نمی‌کند",
    leaks: ["در جست‌وجوی محلی و نقشه‌ها دیده نمی‌شوید", "فهرستی از مشتری‌ها ندارید", "دلیلی برای برگشتن مشتری نیست"],
    firstStep: "ثبت روی نقشه‌ها، صفحهٔ اینستاگرام مرتب و یک صفحهٔ فرود ساده؛ بعد باشگاه مشتریان.",
    results: "بعد از تشخیص کامل، برای هر کد باشگاه که مشتری استفاده کند.",
    season: "بهمن و اسفند، پیش از نوروز، اوج فروش است.",
  },
  {
    slug: "forushgah-online",
    wizard: "online_store",
    name: "فروشگاه اینترنتی",
    groups: ["G1", "G3"],
    leak: "بازدید هست، خرید نیست",
    leaks: ["سبدهای خرید رهاشده بی‌پیگیری می‌مانند", "سایت روی موبایل کند است", "خریدارهای قبلی دیگر پیامی نمی‌گیرند"],
    firstStep: "سرعت سایت روی موبایل، و پیامک پیگیری سبد رهاشده.",
    results: "بعد از تشخیص کامل، درصدی از سفارش‌های برگشته یا اولین سفارش مشتری‌های تازه.",
    season: "برای اوج اسفند، از آبان و دی آماده شوید.",
  },
  {
    slug: "amoozeshgah",
    wizard: "education",
    name: "آموزشگاه و مدرسه",
    groups: ["G1", "G2"],
    leak: "زنگ می‌زنند، ثبت‌نام نمی‌کنند",
    leaks: ["پرس‌وجوی زیاد و ثبت‌نام کم", "بعد از تماس اول پیگیری نمی‌شود", "تقاضا فقط در فصل ثبت‌نام است"],
    firstStep: "قیف ثبت‌نام با فرم و پیامک پیگیری، و متن تماس برای کارشناس‌ها.",
    results: "بعد از تشخیص کامل، برای هر پرس‌وجوی تأییدشده.",
    season: "مهر و تابستان فصل ثبت‌نام است.",
  },
  {
    slug: "amlak",
    wizard: "real_estate",
    name: "املاک",
    groups: ["G1", "G2"],
    leak: "تماس‌های دیوار پیگیری نمی‌شوند",
    leaks: ["تماس‌ها جایی ثبت نمی‌شوند", "پاسخ دیر است", "معلوم نیست کدام مشتری جدی است"],
    firstStep: "ثبت همهٔ تماس‌ها در یک CRM ساده، پاسخ پیامکی فوری و متن تماس.",
    results: "بعد از تشخیص کامل، برای هر سرنخ تأییدشده؛ هیچ‌وقت درصدی از معامله‌های شما.",
  },
  {
    slug: "khadamat-herfei",
    wizard: "professional",
    name: "خدمات حرفه‌ای",
    groups: ["G4", "G1"],
    leak: "فقط از راه معرفی مشتری می‌آید",
    leaks: ["روی نقشه و در جست‌وجو پیدا نمی‌شوید", "نوبت مشاوره تلفنی هماهنگ می‌شود", "حرفه‌ای دیده نمی‌شوید"],
    firstStep: "ثبت روی نقشه، صفحهٔ معرفی حرفه‌ای و نوبت‌دهی برای مشاوره.",
    results: "بعد از تشخیص کامل، برای سرنخ یا نوبت تأییدشده.",
  },
  {
    slug: "tolid-pakhsh",
    wizard: "manufacturing",
    name: "تولید و پخش",
    groups: ["G2"],
    leak: "عدد درست برای تصمیم نداریم",
    leaks: ["گزارش‌ها دستی و دیرهنگام است", "فروش و حسابداری جدا کار می‌کنند", "سفارش نمایندگی‌ها تلفنی است"],
    firstStep: "تشخیص کامل، بعد داشبورد فروش و گزارش ماهانه برای مدیران.",
    results: "به‌ندرت نتیجه‌محور؛ گاهی برای سرنخ‌های فروش عمده.",
  },
  {
    slug: "gardeshgari",
    wizard: "tourism",
    name: "گردشگری و هتل",
    groups: ["G1", "G2"],
    leak: "همه‌چیز دست سایت‌های رزرو است",
    leaks: ["وابستگی به آژانس‌ها و سایت‌های رزرو", "فصل‌های خالی", "نظرهای آنلاین مدیریت نمی‌شود"],
    firstStep: "رزرو مستقیم روی سایت خودتان، ثبت روی نقشه‌ها و مدیریت نظرها.",
    results: "بعد از تشخیص کامل، برای رزرو یا سرنخ تأییدشده.",
    season: "تابستان فصل اوج است.",
  },
  {
    slug: "khodro",
    wizard: "car",
    name: "خدمات خودرو",
    groups: ["G1"],
    leak: "مشتری را برای سرویس بعدی یادآوری نمی‌کنیم",
    leaks: ["یادآوری سرویس دوره‌ای نیست", "روی نقشه‌ها دیده نمی‌شوید", "وابستگی به آگهی دیوار"],
    firstStep: "ثبت روی نقشه‌ها و پیامک یادآوری سرویس.",
    results: "بعد از تشخیص کامل، برای نوبت تأییدشده.",
  },
  {
    slug: "sakhteman",
    wizard: "construction",
    name: "ساختمان و خدمات ساختمانی",
    groups: ["G1", "G2"],
    leak: "سرنخ‌های گران از دست می‌روند",
    leaks: ["سرنخ‌های پرمبلغ بی‌پیگیری می‌مانند", "چرخهٔ فروش طولانی است", "نمونه‌کار و اعتبار دیده نمی‌شود"],
    firstStep: "سایت با نمونه‌کار، و ثبت و پیگیری سرنخ‌ها در CRM.",
    results: "بعد از تشخیص کامل، برای هر سرنخ تأییدشده؛ هیچ‌وقت درصدی از قراردادهای شما.",
  },
  {
    slug: "sayer",
    wizard: "other",
    name: "سایر کسب‌وکارها",
    groups: ["G1"],
    leak: "نمی‌دانم از کجا شروع کنم",
    leaks: ["معلوم نیست نشتی اصلی کجاست"],
    firstStep: "اول تشخیص؛ پلن بعد از دیدن پاسخ‌های شما ساخته می‌شود.",
  },
];

export const industryBySlug = (slug: string) => industries.find((i) => i.slug === slug);
