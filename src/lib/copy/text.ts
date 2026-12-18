import type { Status } from './types';

export const clamp = (n: number, lo = 0, hi = 100): number =>
  Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;

export const statusOf = (score: number): Status =>
  score >= 75 ? 'pass' : score >= 50 ? 'warn' : 'fail';

export const words = (s: string): string[] => s.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}'-]*/gu) ?? [];

export const BUZZWORDS = [
  'seamless', 'seamlessly', 'powerful', 'revolutionary', 'revolutionize', 'effortless', 'effortlessly',
  'supercharge', 'unlock', 'empower', 'transform', 'next-gen', 'next-generation', 'cutting-edge',
  'leverage', 'streamline', 'best-in-class', 'robust', 'innovative', 'ai-powered', 'all-in-one',
  'synergy', 'limitless', 'game-changing', 'holistic', 'scalable', 'intelligent', 'platform',
];

const STOP = new Set(
  'the a an and or of to in on for with your you our we is are be it its this that from by as at into any every each'.split(' '),
);

export const contentWords = (s: string): string[] => words(s).filter((w) => w.length > 3 && !STOP.has(w));

export const BULLET = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/;
