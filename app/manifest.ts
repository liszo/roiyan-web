import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "رویان | تشخیص و رشد کسب‌وکار",
    short_name: "رویان",
    lang: "fa",
    dir: "rtl",
    start_url: "/",
    display: "browser",
    background_color: "#f6f8f7",
    theme_color: "#0f5c5a",
    icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }],
  };
}
