export function withAreaAskName(query: string, areaName: string): string {
  const tag = `Area: ${areaName}`;
  const trimmed = query.trim();
  if (!trimmed || trimmed.includes(tag)) return trimmed;
  return `${trimmed}\n\n${tag}`;
}
