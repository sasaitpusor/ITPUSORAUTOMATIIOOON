export type Word = {w: string; s: number; e: number; p: number; unsure: boolean};
export type Face = {t: number; boxes: number[][]};
export type Segment = {
  from: number; to: number; cut_in: number; frames: number; dur: number; start_frame: number;
  zoom?: number; side?: string; focus: {x: number; y: number; size: number; n: number} | null;
  focusOverride?: {x: number; y: number};
};
export type Prep = {
  id: string; fps: number; speechFrames: number; tailFrames: number; durationInFrames: number;
  segments: Segment[]; words: Word[]; faces: Face[];
};
export type PlateLine = {text: string; bg: string; fg: string; size?: number; font?: 'display' | 'body' | 'fun'; shift?: number};
export type Cue = {word?: string; n?: number; t?: number; seg?: number; offset?: number; sfx?: string | null};
export type Spec = {
  id: string;
  hook: {kicker?: string; lines: PlateLine[]; until: Cue};
  name: {text: string; sub: string; from: Cue; to: Cue};
  accents: string[];
  fixes?: {near: number; from: string; to: string; s?: number; e?: number; split?: boolean}[];
  cta: {lines: PlateLine[]; sub: string; handle: string};
  cues: Record<string, Cue>;
  [k: string]: unknown;
};
export type OverlayProps = {spec: Spec; prep: Prep; cue: (name: string) => number};
