// Calendar values for copy (Tehran time). Cached for a day so pages stay static (cacheComponents):
// «تا پایان آذر», «© ۱۴۰۵». The month changes at most a day late — prices are reviewed on the first working day anyway.
import { cacheLife } from "next/cache";

const month = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { month: "long", timeZone: "Asia/Tehran" });
const year = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { year: "numeric", timeZone: "Asia/Tehran" });

export async function currentMonth(): Promise<string> {
  "use cache";
  cacheLife("days");
  return month.format(new Date());
}

export async function currentYear(): Promise<string> {
  "use cache";
  cacheLife("days");
  return year.format(new Date()).replace(/\s*ه‍?\.ش\.?/, "").trim();
}
