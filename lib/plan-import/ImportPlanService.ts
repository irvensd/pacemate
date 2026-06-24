import { parsePlanText } from './textParser';
import type { ParsedPlan } from './types';

export interface ImportPlanService {
  parseText(input: string): ParsedPlan;
  parseScreenshot(_imageUri: string): Promise<ParsedPlan>;
}

export const importPlanService: ImportPlanService = {
  parseText(input: string): ParsedPlan {
    return parsePlanText(input);
  },
  async parseScreenshot(_imageUri: string): Promise<ParsedPlan> {
    throw new Error('Screenshot import is not available in V1.');
  },
};
