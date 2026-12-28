import type { VideoGame } from './game.js';

export interface ValidationContext {
  items: readonly VideoGame[];
  currentId: string | null;
  today: string;
  isCompleted: boolean;
}

export type Validator = (value: string, context: ValidationContext) => string;

export interface FeedbackValidationContext {
  allowedPlatformLabels: readonly string[];
}

export type FeedbackValidator = (
  value: string,
  context: FeedbackValidationContext,
) => string;
