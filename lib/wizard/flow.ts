// The diagnostic wizard: screens, options and answer codes.
// Labels: content/wizard.md (draft deck). Codes: roiyan-api docs/ENGINE.md §1 — the API only sees codes.
// Role shapes wording and pre-selection, never the options' meaning or price (CLAUDE.md, wizard essentials).
// Pure data + pure functions: safe on the server and in the browser.

import { toFarsiDigits } from "@/lib/farsiNumerals";

export type Group = "G1" | "G2" | "G3" | "G4";
export type Budget = "B1" | "B2" | "B3" | "B4";
export type Role = "R-OWN" | "R-STF" | "R-PRT" | "R-CEO" | "R-OPS" | "R-SAL" | "R-HR" | "R-IT" | "R-FIN";

export type OrgAnswers = {
  deciders?: "self" | "2_3" | "more_3";
  invoice?: boolean;
  timeline?: "quarter" | "6_months" | "exploring";
  accounting?: "sepidar" | "holoo" | "hamkaran" | "other" | "none";
};

/** Same shape as the API's WizardAnswers. */
export type Answers = {
  group?: Group;
  role?: Role;
  industry?: string;
  goals?: string[];
  problems?: string[];
  assets?: string[];
  channels?: string[];
  budget?: Budget;
  start?: "this_month" | "3_months" | "exploring";
  city?: "tehran" | "other";
  org?: OrgAnswers;
};

export type Option = { value: string; label: string; hint?: string };

/** Role defaults from GET /v1/wizard/config (table role_defaults, file 20 §4). */
export type RoleDefault = {
  group: string;
  role: string;
  goals: string[];
  problemsFirst: string[];
  wordingFa: string | null;
  noteFa: string | null;
};

export type WizardConfig = {
  roleDefaults: RoleDefault[];
  budgetBands: Record<string, Record<string, number | null>>;
  otp: { resendSeconds: number; length: number };
};

// ─── Shared copy (deck §1) ───────────────────────────────────────────────────

export const copy = {
  progress: (n: number, total: number) => `مرحله ${toFarsiDigits(n)} از ${toFarsiDigits(total)}`,
  start: "شروع تشخیص رایگان",
  next: "ادامه",
  back: "بازگشت",
  build: "ساخت پلن من",
  limit2: "تا ۲ مورد",
  limit3: "تا ۳ مورد",
  limitReached: "به سقف رسیده‌اید. برای انتخاب مورد دیگر، یکی را بردارید.",
  pickOne: "یک گزینه را انتخاب کنید.",
  saveFailed: "پاسخ شما ذخیره نشد. دوباره تلاش کنید.",
  prefillNote: "بر اساس نقش شما، یک مورد را از قبل انتخاب کرده‌ایم. می‌توانید عوضش کنید.",
  orderNote: "مشکل‌هایی که برای نقش شما رایج‌ترند، اول آمده‌اند.",
};

// ─── Screen 1 · group ────────────────────────────────────────────────────────

export const groupScreen = {
  question: "کدام توصیف به شما نزدیک‌تر است؟",
  hint: "این پاسخ فقط برای تنظیم سؤال‌های بعدی است.",
  options: [
    { value: "G1", label: "صاحب کسب‌وکار کوچک هستم", hint: "۱ تا ۱۹ نفر کارکنان" },
    { value: "G2", label: "مدیر یا کارمند سازمان هستم", hint: "۲۰ تا ۲۰۰ نفر کارکنان" },
    { value: "G3", label: "در حال راه‌اندازی کسب‌وکارم", hint: "ایده دارم یا تازه شروع کرده‌ام" },
    { value: "G4", label: "برای خودم کار می‌کنم", hint: "پزشک، مشاور، طراح، فریلنسر" },
  ] satisfies Option[],
};

// ─── Screen 2 · role (G1, G2 only) ───────────────────────────────────────────

export const roleScreen = {
  G1: {
    question: "نقش شما در این کسب‌وکار چیست؟",
    hint: undefined as string | undefined,
    options: [
      { value: "R-OWN", label: "صاحب کسب‌وکار هستم" },
      { value: "R-STF", label: "برای صاحب کسب‌وکار کار می‌کنم" },
      { value: "R-PRT", label: "همسر یا شریک صاحب کسب‌وکار هستم" },
    ] satisfies Option[],
  },
  G2: {
    question: "نقش شما در سازمان چیست؟",
    hint: "نقش شما فقط جمله‌بندی و ترتیب سؤال‌ها را تغییر می‌دهد. قیمت برای همهٔ همکاران شما یکی است.",
    options: [
      { value: "R-CEO", label: "مالک یا مدیرعامل" },
      { value: "R-OPS", label: "مدیر عملیات" },
      { value: "R-SAL", label: "مدیر فروش یا بازاریابی" },
      { value: "R-HR", label: "مدیر منابع انسانی" },
      { value: "R-IT", label: "مدیر فناوری یا دیجیتال" },
      { value: "R-FIN", label: "مدیر مالی" },
    ] satisfies Option[],
  },
};

// ─── Screen 3 · industry ─────────────────────────────────────────────────────

const industries: Option[] = [
  { value: "medical", label: "پزشکی و دندانپزشکی" },
  { value: "beauty", label: "زیبایی و آرایشگاه" },
  { value: "restaurant", label: "رستوران و کافه" },
  { value: "shop", label: "فروشگاه" },
  { value: "online_store", label: "فروشگاه اینترنتی" },
  { value: "education", label: "مدرسه و آموزشگاه" },
  { value: "real_estate", label: "املاک" },
  { value: "professional", label: "خدمات حرفه‌ای", hint: "حقوقی، حسابداری، مشاوره" },
  { value: "manufacturing", label: "تولید و پخش" },
  { value: "tourism", label: "گردشگری و هتل" },
  { value: "car", label: "خدمات خودرو" },
  { value: "construction", label: "ساختمان و خدمات ساختمانی" },
  { value: "other", label: "سایر" },
];

const professions: Option[] = [
  { value: "medical", label: "پزشکی و درمان" },
  { value: "legal", label: "حقوقی" },
  { value: "consulting", label: "مشاوره" },
  { value: "design", label: "طراحی" },
  { value: "education", label: "آموزش" },
  { value: "other", label: "سایر" },
];

// ─── Screen 4 · goals (≤ 2) ──────────────────────────────────────────────────

const goalsSB: Option[] = [
  { value: "new_customers", label: "مشتری جدید بیشتر" },
  { value: "repeat_customers", label: "مشتری تکراری بیشتر" },
  { value: "sell_online", label: "فروش اینترنتی" },
  { value: "save_time", label: "صرفه‌جویی در زمان" },
  { value: "look_professional", label: "حرفه‌ای‌تر دیده شدن" },
  { value: "know_numbers", label: "شناخت اعداد کسب‌وکار", hint: "عددهای کسب‌وکارم را بدانم" },
];
const goalsG3Labels: Record<string, string> = {
  new_customers: "اولین مشتری‌ها را پیدا کنم",
  look_professional: "از روز اول حرفه‌ای دیده شوم",
};
const goalsOrg: Option[] = [
  { value: "grow_sales", label: "رشد فروش" },
  { value: "less_chaos", label: "نظم بیشتر، آشفتگی کمتر" },
  { value: "data_decisions", label: "داده برای تصمیم‌گیری" },
  { value: "better_hiring", label: "استخدام بهتر" },
  { value: "less_manual", label: "کار دستی کمتر" },
];

// ─── Screen 5 · problems (≤ 3) ───────────────────────────────────────────────

const problemsSB: Option[] = [
  { value: "few_new_customers", label: "مشتری جدید کافی نیست" },
  { value: "empty_slots", label: "نوبت خالی یا غیبت مشتری" },
  { value: "not_found_online", label: "در اینترنت پیدا نمی‌شوم" },
  { value: "instagram_not_selling", label: "اینستاگرام فروش نمی‌آورد" },
  { value: "no_repeat_customers", label: "مشتری‌ها برنمی‌گردند" },
  { value: "store_low_orders", label: "بازدید هست، سفارش کم است", hint: "برای فروشگاه اینترنتی" },
  { value: "manual_work", label: "کار دستی خیلی زیاد است" },
  { value: "leads_lost", label: "سرنخ‌ها در پیگیری گم می‌شوند" },
  { value: "unknown_numbers", label: "اعداد کسب‌وکار را نمی‌دانم" },
  { value: "repeated_questions", label: "پاسخ به سؤال‌های تکراری وقت می‌گیرد" },
  { value: "looks_unprofessional", label: "حرفه‌ای دیده نمی‌شوم" },
  { value: "where_to_start", label: "نمی‌دانم از کجا شروع کنم" },
];
const problemsG3Labels: Record<string, string> = {
  few_new_customers: "نمی‌دانم مشتری اول را از کجا بیاورم",
  not_found_online: "هنوز در اینترنت پیدا نمی‌شوم",
  looks_unprofessional: "هنوز برند حرفه‌ای ندارم",
};
const problemsOrg: Option[] = [
  { value: "chaos", label: "کارها بی‌نظم است" },
  { value: "depends_on_few", label: "کار به چند نفر وابسته است" },
  { value: "hiring_slow", label: "استخدام کند یا ضعیف است" },
  { value: "disconnected_systems", label: "سیستم‌ها به هم وصل نیستند" },
  { value: "sales_accounting_split", label: "فروش و حسابداری جدا هستند", hint: "سپیدار، هلو، همکاران‌سیستم" },
  { value: "no_data", label: "برای تصمیم‌گیری عدد نداریم" },
  { value: "manual_work", label: "کار دستی خیلی زیاد است" },
  { value: "support_overload", label: "پشتیبانی شلوغ است" },
  { value: "few_leads", label: "سرنخ فروش کافی نیست" },
  { value: "leads_lost", label: "سرنخ‌ها در پیگیری گم می‌شوند" },
  { value: "where_to_start", label: "نمی‌دانم از کجا شروع کنم" },
];

// ─── Screen 6 · what you already have ────────────────────────────────────────

const assetsSB: Option[] = [
  { value: "website", label: "وب‌سایت" },
  { value: "online_store", label: "فروشگاه اینترنتی" },
  { value: "booking", label: "سیستم نوبت‌دهی" },
  { value: "instagram", label: "صفحهٔ اینستاگرام" },
  { value: "map_listing", label: "ثبت روی نقشه", hint: "نشان، بلد، گوگل‌مپ" },
  { value: "crm", label: "فهرست مشتریان یا CRM" },
];
const assetsG3: Option[] = [
  { value: "name", label: "نام کسب‌وکار" },
  { value: "logo", label: "لوگو" },
  { value: "place", label: "مکان کار" },
  { value: "products", label: "محصولات یا خدمات" },
];
const assetsOrg: Option[] = [
  { value: "crm", label: "CRM" },
  { value: "excel", label: "اکسل" },
  { value: "messengers", label: "پیام‌رسان‌ها" },
];

// ─── Screen 7 · channels (SB) / decision questions (Org) ─────────────────────

const channels: Option[] = [
  { value: "in_person", label: "حضوری" },
  { value: "phone", label: "تلفنی" },
  { value: "instagram_dm", label: "دایرکت اینستاگرام" },
  { value: "website", label: "وب‌سایت" },
  { value: "marketplaces", label: "بازارچه‌های اینترنتی", hint: "دیوار، ترب، دیجی‌کالا، باسلام" },
];

/** A short single-choice question inside a multi-question screen (Org screen 7, screen 8). */
export type OrgQuestion = {
  key: string;
  question: string;
  hint?: string;
  options: Option[];
};

const orgQuestions: Record<keyof OrgAnswers, OrgQuestion> = {
  deciders: {
    key: "deciders",
    question: "چند نفر در تصمیم‌گیری نقش دارند؟",
    options: [
      { value: "self", label: "فقط خودم" },
      { value: "2_3", label: "۲ تا ۳ نفر" },
      { value: "more_3", label: "بیش از ۳ نفر" },
    ],
  },
  invoice: {
    key: "invoice",
    question: "فاکتور رسمی لازم دارید؟",
    hint: "اگر فاکتور رسمی لازم است، در پلن یادداشتی برای آن می‌گذاریم.",
    options: [
      { value: "yes", label: "بله" },
      { value: "no", label: "خیر" },
    ],
  },
  timeline: {
    key: "timeline",
    question: "زمان‌بندی شما چیست؟",
    options: [
      { value: "quarter", label: "همین فصل" },
      { value: "6_months", label: "تا ۶ ماه آینده" },
      { value: "exploring", label: "فقط بررسی می‌کنیم" },
    ],
  },
  accounting: {
    key: "accounting",
    question: "نرم‌افزار حسابداری شما کدام است؟",
    options: [
      { value: "sepidar", label: "سپیدار" },
      { value: "holoo", label: "هلو" },
      { value: "hamkaran", label: "همکاران‌سیستم" },
      { value: "other", label: "نرم‌افزار دیگر" },
      { value: "none", label: "ندارم" },
    ],
  },
};

/** R-FIN and R-CEO see the invoice question first (spec §3, §4). */
export function orgQuestionsFor(role?: string): OrgQuestion[] {
  const order: (keyof OrgAnswers)[] =
    role === "R-FIN" || role === "R-CEO"
      ? ["invoice", "deciders", "timeline", "accounting"]
      : ["deciders", "invoice", "timeline", "accounting"];
  return order.map((k) => orgQuestions[k]);
}

// ─── Screen 8 · budget, start, city ──────────────────────────────────────────

export const budgetCopy = {
  question: "برای شروع، چه بودجه‌ای در نظر دارید؟",
  hint: "این عدد فقط برای تقسیم پلن به فاز است. اگر پلن از بودجه بیشتر شد، فاز ۱ را در حد بودجه می‌نویسیم و بقیه را به فاز ۲ می‌بریم.",
};

/** Budget bands come from the API (settings.budget_bands), so the labels follow any change the founders make. */
export function budgetOptions(group: Group, bands: WizardConfig["budgetBands"]): Option[] {
  const b = bands[group] ?? {};
  const m = (v: number | null | undefined) => toFarsiDigits(Math.round((v ?? 0) / 1_000_000));
  return [
    { value: "B1", label: `کمتر از ${m(b.B1)} میلیون تومان` },
    { value: "B2", label: `${m(b.B1)} تا ${m(b.B2)} میلیون تومان` },
    { value: "B3", label: `${m(b.B2)} تا ${m(b.B3)} میلیون تومان` },
    { value: "B4", label: `بیشتر از ${m(b.B3)} میلیون تومان` },
  ];
}

export const startQuestion: OrgQuestion = {
  key: "start",
  question: "چه زمانی می‌خواهید شروع کنید؟",
  options: [
    { value: "this_month", label: "همین ماه" },
    { value: "3_months", label: "تا ۳ ماه دیگر" },
    { value: "exploring", label: "فقط بررسی می‌کنم" },
  ],
};

export const cityQuestion: OrgQuestion = {
  key: "city",
  question: "کسب‌وکار شما در کدام شهر است؟",
  options: [
    { value: "tehran", label: "تهران" },
    { value: "other", label: "شهر دیگر" },
  ],
};

// ─── Phone gate (screen 9) ───────────────────────────────────────────────────

export const phoneGate = {
  title: "پلن شما آماده است",
  lead: "برای دیدن امتیاز و پلن، نام و شمارهٔ موبایل‌تان را وارد کنید.",
  name: "نام",
  company: "نام شرکت یا سازمان",
  phone: "شمارهٔ موبایل",
  phonePlaceholder: "۰۹۱۲۳۴۵۶۷۸۹",
  why: "شمارهٔ شما برای تأیید اینکه خودتان هستید و نگه‌داشتن پلن لازم است تا بعداً به آن برگردید. همکار ما برای توضیح پلن با شما تماس می‌گیرد و لینک پلن را پیامک می‌کنیم.",
  privacy: "حریم خصوصی",
  send: "ارسال کد تأیید",
  codeTitle: "کد تأیید را وارد کنید",
  codeLead: (phone: string) => `کد به شمارهٔ ${phone} پیامک شد.`,
  code: "کد تأیید",
  verify: "تأیید و دیدن پلن",
  resendIn: (s: number) => `ارسال دوباره کد تا ${toFarsiDigits(s)} ثانیه دیگر`,
  resend: "ارسال دوباره کد",
  editPhone: "ویرایش شماره",
  building: "در حال ساخت پلن شما",
  buildingLead: "پاسخ‌هایتان را کنار هم می‌گذاریم و قیمت هر خدمت را از فهرست همین ماه برمی‌داریم.",
  nameRequired: "نام را بنویسید.",
  phoneInvalid: "شمارهٔ موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد.",
  companyRequired: "نام شرکت یا سازمان را بنویسید.",
  codeInvalid: "کد تأیید را کامل وارد کنید.",
};

// ─── Path through the wizard ─────────────────────────────────────────────────

export type StepId = "group" | "role" | "industry" | "goals" | "problems" | "insight" | "assets" | "channels" | "budget" | "phone";

/** API screen number for each step (PATCH /v1/wizard/sessions/:id). */
export const screenOf: Record<StepId, number> = {
  group: 1,
  role: 2,
  industry: 3,
  goals: 4,
  problems: 5,
  insight: 5,
  assets: 6,
  channels: 7,
  budget: 8,
  phone: 9,
};

/** G3 and G4 skip the role screen (R-OWN is set automatically), so they see «از ۸». */
export function pathFor(group?: Group): StepId[] {
  const skipRole = group === "G3" || group === "G4";
  const steps: StepId[] = ["group", "role", "industry", "goals", "problems", "insight", "assets", "channels", "budget", "phone"];
  return skipRole ? steps.filter((s) => s !== "role") : steps;
}

/** Progress «مرحله n از total»: the insight card keeps the number of the screen before it. */
export function progressOf(step: StepId, group?: Group) {
  const counted = pathFor(group).filter((s) => s !== "insight");
  const total = counted.length;
  const at = step === "insight" ? "problems" : step;
  return { n: counted.indexOf(at) + 1, total };
}

export const isOrg = (g?: Group) => g === "G2";

export function roleDefaultFor(config: WizardConfig, a: Answers): RoleDefault | undefined {
  const role = a.group === "G3" || a.group === "G4" ? "R-OWN" : a.role;
  return config.roleDefaults.find((d) => d.group === a.group && d.role === role);
}

/** {biz}: the business named inside a sentence (deck §12), from the role defaults. */
export function bizOf(config: WizardConfig, a: Answers): string {
  const fromApi = roleDefaultFor(config, a)?.wordingFa;
  if (fromApi) return fromApi;
  if (a.group === "G2") return "سازمانتان";
  if (a.group === "G3") return "کسب‌وکار تازه‌تان";
  if (a.group === "G4") return "کارتان";
  return "کسب‌وکارتان";
}

function relabel(options: Option[], labels: Record<string, string>): Option[] {
  return options.map((o) => (labels[o.value] ? { ...o, label: labels[o.value] } : o));
}

export type Screen =
  | { kind: "single"; field: "group" | "role" | "industry"; question: string; hint?: string; options: Option[]; columns?: 1 | 2 }
  | { kind: "multi"; field: "goals" | "problems" | "assets" | "channels"; question: string; hint?: string; options: Option[]; max?: number; optional?: boolean }
  | { kind: "groups"; field: "org" | "budget"; questions: OrgQuestion[] }
  | { kind: "insight"; text: string }
  | { kind: "phone" };

/** Everything a step shows, worded for the visitor's group and role. */
export function screenFor(step: StepId, a: Answers, config: WizardConfig): Screen {
  const g = a.group;
  const biz = bizOf(config, a);
  const defaults = roleDefaultFor(config, a);
  switch (step) {
    case "group":
      return { kind: "single", field: "group", ...groupScreen };
    case "role": {
      const r = g === "G2" ? roleScreen.G2 : roleScreen.G1;
      return { kind: "single", field: "role", question: r.question, hint: r.hint, options: r.options };
    }
    case "industry":
      return g === "G4"
        ? { kind: "single", field: "industry", question: "حرفهٔ شما کدام است؟", options: professions, columns: 2 }
        : { kind: "single", field: "industry", question: `حوزهٔ فعالیت ${biz} کدام است؟`, options: industries, columns: 2 };
    case "goals": {
      const prefill = defaults?.goals.length ? ` ${copy.prefillNote}` : "";
      if (isOrg(g)) return { kind: "multi", field: "goals", question: `مهم‌ترین هدف‌های ${biz} کدام‌اند؟`, hint: `${copy.limit2}.${prefill}`, options: goalsOrg, max: 2 };
      if (g === "G3")
        return { kind: "multi", field: "goals", question: "مهم‌ترین هدف شما برای شروع کار چیست؟", hint: `${copy.limit2}.${prefill}`, options: relabel(goalsSB, goalsG3Labels), max: 2 };
      return { kind: "multi", field: "goals", question: `مهم‌ترین هدف شما برای ${biz} چیست؟`, hint: `${copy.limit2}.${prefill}`, options: goalsSB, max: 2 };
    }
    case "problems": {
      const base = isOrg(g) ? problemsOrg : g === "G3" ? relabel(problemsSB, problemsG3Labels) : problemsSB;
      const first = defaults?.problemsFirst ?? [];
      // Role's common problems first, the rest in table order, «نمی‌دانم از کجا شروع کنم» always last (deck §6).
      const ordered = [
        ...first.map((v) => base.find((o) => o.value === v)).filter((o): o is Option => !!o && o.value !== "where_to_start"),
        ...base.filter((o) => !first.includes(o.value) && o.value !== "where_to_start"),
        ...base.filter((o) => o.value === "where_to_start"),
      ];
      const note = first.length ? ` ${copy.orderNote}` : "";
      return { kind: "multi", field: "problems", question: `بزرگ‌ترین مشکل‌های ${biz} کدام‌اند؟`, hint: `${copy.limit3}.${note}`, options: ordered, max: 3 };
    }
    case "insight":
      return { kind: "insight", text: insightText(a, config) };
    case "assets":
      if (isOrg(g)) return { kind: "multi", field: "assets", question: "سازمان شما اکنون از چه سیستم‌هایی استفاده می‌کند؟", hint: "هر چه دارید را علامت بزنید. اگر هیچ‌کدام نیست، ادامه دهید.", options: assetsOrg, optional: true };
      if (g === "G3") return { kind: "multi", field: "assets", question: "از این‌ها چه چیزی آماده است؟", hint: "هر چه آماده است را علامت بزنید. اگر هنوز چیزی نیست، ادامه دهید.", options: assetsG3, optional: true };
      return { kind: "multi", field: "assets", question: "از این‌ها چه چیزی دارید؟", hint: "هر چه دارید را علامت بزنید. اگر چیزی ندارید، ادامه دهید.", options: assetsSB, optional: true };
    case "channels":
      if (isOrg(g)) return { kind: "groups", field: "org", questions: orgQuestionsFor(a.role) };
      return {
        kind: "multi",
        field: "channels",
        question: g === "G3" ? "می‌خواهید از چه راهی بفروشید؟" : "مشتری‌هایتان از چه راهی می‌خرند؟",
        hint: "هر چند مورد که درست است.",
        options: channels,
      };
    case "budget": {
      const budget: OrgQuestion = { key: "budget", question: budgetCopy.question, hint: budgetCopy.hint, options: budgetOptions(g ?? "G1", config.budgetBands) };
      return { kind: "groups", field: "budget", questions: isOrg(g) ? [budget] : [budget, startQuestion, cityQuestion] };
    }
    case "phone":
      return { kind: "phone" };
  }
}

/** Label of a problem code, worded for the group (insight card, plan page). */
export function problemLabel(code: string, group?: Group): string {
  const list = isOrg(group) ? problemsOrg : group === "G3" ? relabel(problemsSB, problemsG3Labels) : problemsSB;
  return list.find((o) => o.value === code)?.label ?? code;
}

/** The insight card (deck §7): it only repeats the visitor's own answer, never a statistic. */
export function insightText(a: Answers, config: WizardConfig): string {
  const p = a.problems?.[0];
  const biz = bizOf(config, a);
  if (!p) return "چند سؤال کوتاه مانده تا پلن را بر پایهٔ پاسخ‌های شما بسازیم.";
  const label = problemLabel(p, a.group);
  if (isOrg(a.group)) return `«${label}» مهم‌ترین موضوع شما در ${biz} است. چند سؤال کوتاه دیگر برای ساخت پلن لازم است.`;
  if (a.group === "G3") return `شروع کار با «${label}» سخت شده. چند سؤال دیگر مانده تا اولین مسیرها را بسازیم.`;
  return `شما «${label}» را بزرگ‌ترین مشکل ${biz} دانستید. چند سؤال کوتاه مانده تا پلن را بر همین پایه بسازیم.`;
}

/** Can the visitor leave this step? */
export function isAnswered(step: StepId, a: Answers): boolean {
  switch (step) {
    case "group":
      return !!a.group;
    case "role":
      return !!a.role;
    case "industry":
      return !!a.industry;
    case "goals":
      return (a.goals?.length ?? 0) > 0;
    case "problems":
      return (a.problems?.length ?? 0) > 0;
    case "insight":
    case "assets":
      return true;
    case "channels":
      if (isOrg(a.group)) {
        const o = a.org ?? {};
        return !!o.deciders && o.invoice !== undefined && !!o.timeline && !!o.accounting;
      }
      return (a.channels?.length ?? 0) > 0;
    case "budget":
      return isOrg(a.group) ? !!a.budget : !!a.budget && !!a.start && !!a.city;
    case "phone":
      return false;
  }
}

/**
 * Changing the group starts the later screens fresh: the option lists differ per track, so the API
 * never receives an Org problem on a small-business plan.
 */
export function cleanForGroup(a: Answers, prevGroup?: Group): Answers {
  if (!prevGroup || prevGroup === a.group) return a;
  return { group: a.group };
}

/** Pre-select the role's default goals the first time the goals screen opens (spec §4). */
export function withRoleDefaults(a: Answers, config: WizardConfig): Answers {
  if (a.goals !== undefined) return a;
  const goals = roleDefaultFor(config, a)?.goals ?? [];
  return goals.length ? { ...a, goals: goals.slice(0, 2) } : a;
}

/** G3/G4 never answer the role screen: the API sets R-OWN. */
export function forApi(a: Answers): Answers {
  if (a.group === "G3" || a.group === "G4") {
    const rest = { ...a };
    delete rest.role;
    return rest;
  }
  return a;
}
