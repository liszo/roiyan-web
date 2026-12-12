import "server-only";

/**
 * Public address of a file in Liara object storage (hero videos, posters, case images — CLAUDE.md rule 7:
 * media never from public/). MEDIA_BASE_URL is read when the server runs, so no rebuild is needed when
 * the bucket address changes. Upload files through /panel (roiyan-api /v1/panel/files).
 */
export function mediaUrl(key: string): string {
  const base = process.env.MEDIA_BASE_URL;
  if (!base) throw new Error("MEDIA_BASE_URL is not set (public address of the Liara bucket).");
  return `${base.replace(/\/$/, "")}/${key.replace(/^\//, "")}`;
}
