export function withAreaAskName(query: string, areaName: string): string {
  const tag = `Area: ${areaName}`;
  const trimmed = query.trim();
  if (!trimmed || trimmed.includes(tag)) return trimmed;
  return `${trimmed}\n\n${tag}`;
}

const AREA_TAG = /(?:^|\n)Area:\s*(.+)\s*$/;

export function splitAreaAskTag(message: string): {
  body: string;
  areaName: string | null;
} {
  const match = message.match(AREA_TAG);
  if (!match) return { body: message, areaName: null };
  const body = message.slice(0, match.index).trimEnd();
  return { body, areaName: match[1].trim() || null };
}
