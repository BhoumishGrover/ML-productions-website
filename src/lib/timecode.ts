/*
  A running film timecode, HH:MM:SS:FF at 24 frames per second, starting
  at hour 01 like a real camera roll. Used by the clapperboard's slate face
  and the contact viewfinder.
*/
export function timecode(): string {
  const ms = performance.now();
  const frames = Math.floor(ms / (1000 / 24));
  const secs = Math.floor(frames / 24);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `01:${pad(Math.floor(secs / 60) % 60)}:${pad(secs % 60)}:${pad(frames % 24)}`;
}
