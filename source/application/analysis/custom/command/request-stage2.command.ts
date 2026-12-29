import { Command } from '@nestjs/cqrs';
import type { Types } from 'mongoose';

export class RequestStage2Command extends Command<boolean> {
  constructor(
    public readonly analysisId: Types.ObjectId,
    public readonly by: Types.ObjectId,
  ) {
    super();
  }
}
