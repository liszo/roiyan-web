"use client";

import * as React from "react";
import { OptionCards } from "@/components/wizard/OptionCards";
import { Switch } from "@/components/plan/Switch";

// /kit only: the wizard option cards (kit #10) and the plan switch (kit #14), live, so states can be tried on a phone.
// Labels from content/wizard.md §5–§6 and content/plan.md §5.

export function RecordsDemo() {
  const [single, setSingle] = React.useState<string[]>(["G1"]);
  const [multi, setMulti] = React.useState<string[]>(["new_customers", "save_time"]);
  const [on, setOn] = React.useState(true);
  return (
    <div className="grid gap-10 md:grid-cols-2">
      <div className="flex flex-col gap-3">
        <p className="text-sm font-bold">کارت گزینه · تکی</p>
        <OptionCards
          name="kit-group"
          value={single}
          onChange={setSingle}
          options={[
            { value: "G1", label: "صاحب کسب‌وکار کوچک هستم", hint: "۱ تا ۱۹ نفر کارکنان" },
            { value: "G2", label: "مدیر یا کارمند سازمان هستم", hint: "۲۰ تا ۲۰۰ نفر کارکنان" },
          ]}
        />
      </div>
      <div className="flex flex-col gap-3">
        <p className="text-sm font-bold">کارت گزینه · چندتایی، تا ۲ مورد (سقف پر)</p>
        <OptionCards
          name="kit-goals"
          multiple
          max={2}
          limitMessage="به سقف رسیده‌اید. برای انتخاب مورد دیگر، یکی را بردارید."
          value={multi}
          onChange={setMulti}
          options={[
            { value: "new_customers", label: "مشتری جدید بیشتر" },
            { value: "repeat_customers", label: "مشتری تکراری بیشتر" },
            { value: "save_time", label: "صرفه‌جویی در زمان" },
          ]}
        />
      </div>
      <div className="flex flex-col gap-3">
        <p className="text-sm font-bold">کلید پلن</p>
        <div className="flex items-center justify-between rounded-[12px] border border-border bg-surface px-4 py-2">
          <span className="text-base font-bold">ثبت روی نقشه</span>
          <Switch checked={on} onChange={setOn} label="ثبت روی نقشه در پلن باشد" />
        </div>
      </div>
    </div>
  );
}
