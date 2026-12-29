import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { Types } from 'mongoose';

import { AnalysisRepository } from '../../../../database/repository/analysis.repository.js';
import { AnalysisStatus } from '../../../../dependencies/enum/database.enum.js';
import { RequeueAnalysesCommand, type RequeuedAnalyses } from '../command/requeue-analyses.command.js';

@CommandHandler(RequeueAnalysesCommand)
export class RequeueAnalysesHandler implements ICommandHandler<RequeueAnalysesCommand> {
  constructor(private readonly analysisRepository: AnalysisRepository) {}

  async execute(): Promise<RequeuedAnalyses> {
    return { analyses: await this.requeue('status'), stage2: await this.requeue('stage2Status') };
  }

  private async requeue(field: 'status' | 'stage2Status'): Promise<Types.ObjectId[]> {
    await this.analysisRepository.updateMany({ filter: { [field]: AnalysisStatus.PROCESSING }, update: { $set: { [field]: AnalysisStatus.PENDING } } });
    const pending: { _id: Types.ObjectId }[] = await this.analysisRepository.find({
      filter: { [field]: AnalysisStatus.PENDING },
      projection: { _id: 1 },
      options: { lean: true, sort: { createdAt: 1 } },
    });
    return pending.map(({ _id }) => _id);
  }
}
