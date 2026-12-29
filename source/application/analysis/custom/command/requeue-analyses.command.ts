import { Command } from '@nestjs/cqrs';
import type { Types } from 'mongoose';

export interface RequeuedAnalyses {
  analyses: Types.ObjectId[];
  stage2: Types.ObjectId[];
}

export class RequeueAnalysesCommand extends Command<RequeuedAnalyses> {}
