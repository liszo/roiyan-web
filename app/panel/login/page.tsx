// /panel/login — staff login with phone + SMS code through the API. [TODO prompt 10] the form.
export default function PanelLoginPage() {
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-[420px] flex-col justify-center px-4">
      <p className="text-xl font-bold text-brand">رویان</p>
      <h1 className="mt-3 text-2xl font-bold">ورود همکاران</h1>
      <p className="mt-2 text-muted-foreground">ورود با شمارهٔ موبایل و کد پیامکی در مرحلهٔ ساخت پنل فعال می‌شود.</p>
    </main>
  );
}
