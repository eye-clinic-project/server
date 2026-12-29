import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';

import { AnalysisRepository } from '../../../../database/repository/analysis.repository.js';
import { AnalysisStatus } from '../../../../dependencies/enum/database.enum.js';
import { ANALYSIS_POPULATE, type AnalysisView } from '../../type/analysis.type.js';
import { ClaimStage2Command } from '../command/claim-stage2.command.js';

@CommandHandler(ClaimStage2Command)
export class ClaimStage2Handler implements ICommandHandler<ClaimStage2Command> {
  constructor(private readonly analysisRepository: AnalysisRepository) {}

  async execute({ analysisId }: ClaimStage2Command): Promise<AnalysisView | null> {
    const claimed = await this.analysisRepository.findOneAndUpdate({
      filter: { _id: analysisId, stage2Status: AnalysisStatus.PENDING },
      update: {
        $set: { stage2Status: AnalysisStatus.PROCESSING },
        $push: { history: { status: AnalysisStatus.PROCESSING, message: 'Sent to AI service', at: new Date() } },
      },
    });
    if (!claimed) return null;
    return this.analysisRepository.findById({ _id: analysisId, options: { lean: true, populate: ANALYSIS_POPULATE } });
  }
}
