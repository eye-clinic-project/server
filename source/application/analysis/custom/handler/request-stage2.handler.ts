import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';

import { AnalysisRepository } from '../../../../database/repository/analysis.repository.js';
import { AnalysisStatus } from '../../../../dependencies/enum/database.enum.js';
import { RequestStage2Command } from '../command/request-stage2.command.js';

@CommandHandler(RequestStage2Command)
export class RequestStage2Handler implements ICommandHandler<RequestStage2Command> {
  constructor(private readonly analysisRepository: AnalysisRepository) {}

  async execute({ analysisId, by }: RequestStage2Command): Promise<boolean> {
    const result = await this.analysisRepository.updateOne({
      filter: { _id: analysisId, status: AnalysisStatus.COMPLETED, predictedLevel: null, stage2Status: { $in: [null, AnalysisStatus.FAILED] } },
      update: {
        $set: { stage2Status: AnalysisStatus.PENDING, stage2Error: null },
        $push: { history: { status: AnalysisStatus.PENDING, message: 'Stage 2 requested', at: new Date(), by } },
      },
    });
    return result.modifiedCount > 0;
  }
}
