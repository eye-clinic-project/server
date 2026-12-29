import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';

import { AnalysisRepository } from '../../../../database/repository/analysis.repository.js';
import { AnalysisStatus } from '../../../../dependencies/enum/database.enum.js';
import { FailStage2Command } from '../command/fail-stage2.command.js';

@CommandHandler(FailStage2Command)
export class FailStage2Handler implements ICommandHandler<FailStage2Command> {
  constructor(private readonly analysisRepository: AnalysisRepository) {}

  async execute({ analysisId, message }: FailStage2Command): Promise<void> {
    await this.analysisRepository.updateOne({
      filter: { _id: analysisId, stage2Status: AnalysisStatus.PROCESSING },
      update: {
        $set: { stage2Status: AnalysisStatus.FAILED, stage2Error: message },
        $push: { history: { status: AnalysisStatus.FAILED, message, at: new Date() } },
      },
    });
  }
}
