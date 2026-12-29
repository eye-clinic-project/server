import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';

import { AnalysisRepository } from '../../../../database/repository/analysis.repository.js';
import { AnalysisStatus } from '../../../../dependencies/enum/database.enum.js';
import { CompleteStage2Command } from '../command/complete-stage2.command.js';

@CommandHandler(CompleteStage2Command)
export class CompleteStage2Handler implements ICommandHandler<CompleteStage2Command> {
  constructor(private readonly analysisRepository: AnalysisRepository) {}

  async execute({ analysisId, prediction, gradCamKey }: CompleteStage2Command): Promise<void> {
    await this.analysisRepository.updateOne({
      filter: { _id: analysisId, stage2Status: AnalysisStatus.PROCESSING },
      update: {
        $set: {
          stage2Status: AnalysisStatus.COMPLETED,
          stage2Error: null,
          stage2GradCamKey: gradCamKey,
          stage2ModelVersion: prediction.modelVersion,
          stage2CompletedAt: new Date(),
          predictedLevel: prediction.predictedLevel,
          confidence: prediction.confidence,
          probabilities: prediction.probabilities,
          ...(prediction.isMock && { isMock: true }),
        },
        $push: { history: { status: AnalysisStatus.COMPLETED, message: `Completed by ${prediction.modelVersion}`, at: new Date() } },
      },
    });
  }
}
