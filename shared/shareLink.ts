export type PacinGameSharePayload = { title: string; text: string; url: string };

export function buildPacinGameSharePayload(url: string): PacinGameSharePayload {
  return { title: "PacinGame Ecosystem", text: "Open PacinGame on another device for offline-ready play.", url };
}
