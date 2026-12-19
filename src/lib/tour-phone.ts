/** Where the finger taps on the phone-size screens (percent of the screen). Null: no tap. */
export const PHONE_TAPS: Record<
  string,
  { en: { x: number; y: number } | null; he: { x: number; y: number } | null }
> = {
  g1: { en: { x: 50.0, y: 51.1 }, he: { x: 50.0, y: 49.9 } },
  g2: { en: { x: 27.2, y: 81.9 }, he: { x: 27.2, y: 81.9 } },
  g3: { en: { x: 50.0, y: 70.3 }, he: { x: 50.0, y: 70.3 } },
  g4: { en: { x: 50.0, y: 81.5 }, he: { x: 50.0, y: 79.1 } },
  g5: { en: { x: 35.0, y: 93.1 }, he: { x: 39.7, y: 93.1 } },
  g5w: { en: { x: 27.7, y: 36.7 }, he: { x: 72.3, y: 35.5 } },
  g6: { en: { x: 68.1, y: 51.3 }, he: { x: 62.1, y: 51.1 } },
  g7: { en: null, he: null },
  t1: { en: null, he: null },
  t2: { en: { x: 30.8, y: 54.3 }, he: { x: 30.0, y: 53.1 } },
  t3: { en: { x: 63.4, y: 68.5 }, he: { x: 71.7, y: 62.6 } },
  t4: { en: null, he: null },
  t5: { en: { x: 64.6, y: 26.4 }, he: { x: 42.8, y: 26.4 } },
  t6: { en: null, he: null },
  m1: { en: { x: 43.6, y: 31.2 }, he: { x: 30.8, y: 26.4 } },
  m2: { en: { x: 74.6, y: 31.2 }, he: { x: 48.7, y: 26.4 } },
  m3: { en: null, he: { x: 71.7, y: 26.4 } },
  m4: { en: null, he: null },
  m5: { en: null, he: { x: 94.1, y: 26.4 } },
  m6: { en: { x: 88.5, y: 31.2 }, he: null },
  m7: { en: null, he: null },
};
