export type PacinPlaySharePayload = { title: string; text: string; url: string };

export function buildPacinPlaySharePayload(url: string): PacinPlaySharePayload {
  return { title: "PacinPlay Ecosystem", text: "Open PacinPlay on another device for offline-ready play.", url };
}
