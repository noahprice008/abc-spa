/** Where the finger taps on the portrait-tablet screens (percent of the screen). Null: no tap.
 * Written by scripts/make-tour-shots.py together with the pictures. */
export const TABLET_TAPS: Record<
  string,
  { en: { x: number; y: number } | null; he: { x: number; y: number } | null }
> = {
  g1: { en: { x: 27.9, y: 39.8 }, he: { x: 72.1, y: 38.9 } },
  g2: { en: { x: 25.7, y: 66.9 }, he: { x: 74.3, y: 66.9 } },
  g3: { en: { x: 14.9, y: 49.7 }, he: { x: 85.1, y: 47.9 } },
  g4: { en: { x: 50.0, y: 59.4 }, he: { x: 50.0, y: 59.4 } },
  g5: { en: { x: 17.8, y: 68.5 }, he: { x: 80.0, y: 68.5 } },
  g5w: { en: { x: 50.0, y: 77.4 }, he: { x: 50.0, y: 77.4 } },
  g6: { en: { x: 74.3, y: 35.3 }, he: { x: 22.8, y: 35.3 } },
  g7: { en: null, he: null },
  t1: { en: { x: 39.4, y: 66.2 }, he: { x: 66.6, y: 66.2 } },
  t2: { en: { x: 41.4, y: 33.3 }, he: { x: 61.4, y: 33.3 } },
  t3: { en: { x: 82.9, y: 36.9 }, he: { x: 13.2, y: 36.9 } },
  t4: { en: { x: 20.3, y: 10.1 }, he: { x: 86.6, y: 10.1 } },
  t5: { en: { x: 30.6, y: 20.1 }, he: { x: 79.9, y: 20.1 } },
  t6: { en: null, he: null },
  m1: { en: { x: 68.3, y: 20.1 }, he: { x: 43.6, y: 20.1 } },
  m2: { en: { x: 21.7, y: 20.1 }, he: { x: 84.6, y: 20.1 } },
  m3: { en: { x: 36.2, y: 20.1 }, he: { x: 73.9, y: 20.1 } },
  m4: { en: { x: 48.6, y: 20.1 }, he: { x: 63.6, y: 20.1 } },
  m5: { en: { x: 91.0, y: 20.1 }, he: { x: 6.9, y: 20.1 } },
  m6: { en: { x: 92.3, y: 20.1 }, he: { x: 6.9, y: 20.1 } },
  m7: { en: null, he: null },
};
