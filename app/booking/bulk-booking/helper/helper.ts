type Chunk = {
  teeTime: string;
  golfers: number;
  saarc: number;
  nonSaarc: number;
  right: number;
  left: number;
};

export function splitAcrossSlots(
  allocation: { teeTime: string; golfers: number }[],
  saarc: number,
  nonSaarc: number,
  right: number,
): Chunk[] {
  let s = saarc;
  let r = right;
  return allocation.map((a) => {
    const sa = Math.min(s, a.golfers);
    s -= sa;
    const ri = Math.min(r, a.golfers);
    r -= ri;
    return {
      ...a,
      saarc: sa,
      nonSaarc: a.golfers - sa,
      right: ri,
      left: a.golfers - ri,
    };
  });
}