import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { InjectQueue } from '@nestjs/bullmq';
import type { Queue } from 'bullmq';
import { OnEvent } from '@nestjs/event-emitter';

import { ANALYSIS_DELETED_EVENT, AnalysisDeletedEvent } from './analysis-deleted.event.js';
import { ANALYSIS_QUEUE, ANALYSIS_TASK_QUEUE, AnalysisJob, AnalysisTaskJob, type AnalysisTaskJobData, type RunAnalysisJob } from '../queue/analysis.queue.js';
import { RequeueAnalysesCommand } from '../custom/command/requeue-analyses.command.js';
import { ANALYSIS_REQUESTED_EVENT, AnalysisRequestedEvent } from './analysis-requested.event.js';
import { LoggerService } from '../../../dependencies/service/logger.service.js';
import { REPORT_DELETED_EVENT, ReportDeletedEvent } from './report-deleted.event.js';
import { REPORT_SENT_EVENT, ReportSentEvent } from './report-sent.event.js';
import { STAGE2_REQUESTED_EVENT, Stage2RequestedEvent } from './stage2-requested.event.js';

@Injectable()
export class AnalysisListener implements OnApplicationBootstrap {
  private readonly logger = new Logger(AnalysisListener.name);

  constructor(
    private readonly loggerService: LoggerService,
    private readonly commandBus: CommandBus,
    @InjectQueue(ANALYSIS_QUEUE) private readonly analysisQueue: Queue<RunAnalysisJob>,
    @InjectQueue(ANALYSIS_TASK_QUEUE) private readonly taskQueue: Queue<AnalysisTaskJobData>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const { analyses, stage2 } = await this.commandBus.execute(new RequeueAnalysesCommand());
    if (analyses.length || stage2.length) this.logger.log(`Resuming ${analyses.length} pending analyses and ${stage2.length} Stage 2 runs`);
    await Promise.all([
      ...analyses.map((analysisId) => this.enqueueAnalysis(AnalysisJob.RUN_ANALYSIS, analysisId.toString())),
      ...stage2.map((analysisId) => this.enqueueAnalysis(AnalysisJob.RUN_STAGE2, analysisId.toString())),
    ]);
  }

  @OnEvent(ANALYSIS_REQUESTED_EVENT)
  handleAnalysisRequested({ analysisId }: AnalysisRequestedEvent): Promise<void> {
    return this.enqueueAnalysis(AnalysisJob.RUN_ANALYSIS, analysisId);
  }

  @OnEvent(STAGE2_REQUESTED_EVENT)
  handleStage2Requested({ analysisId }: Stage2RequestedEvent): Promise<void> {
    return this.enqueueAnalysis(AnalysisJob.RUN_STAGE2, analysisId);
  }

  @OnEvent(ANALYSIS_DELETED_EVENT)
  async handleAnalysisDeleted({ fileKeys }: AnalysisDeletedEvent): Promise<void> {
    if (fileKeys.length) await this.enqueueTask(AnalysisTaskJob.DELETE_FILES, { keys: fileKeys });
  }

  @OnEvent(REPORT_SENT_EVENT)
  handleReportSent({ reportId, patientId, doctorName }: ReportSentEvent): Promise<void> {
    return this.enqueueTask(AnalysisTaskJob.NOTIFY_REPORT_READY, { reportId, patientId, doctorName }, `${AnalysisTaskJob.NOTIFY_REPORT_READY}-${reportId}`);
  }

  @OnEvent(REPORT_DELETED_EVENT)
  async handleReportDeleted({ pdfKey }: ReportDeletedEvent): Promise<void> {
    if (pdfKey) await this.enqueueTask(AnalysisTaskJob.DELETE_FILES, { keys: [pdfKey] });
  }

  private async enqueueAnalysis(name: AnalysisJob, analysisId: string): Promise<void> {
    try {
      await this.analysisQueue.add(name, { analysisId }, { attempts: 1, deduplication: { id: `${name}-${analysisId}` } });
    } catch (error: unknown) {
      this.loggerService.warn(error);
    }
  }

  private async enqueueTask(name: AnalysisTaskJob, data: AnalysisTaskJobData, deduplicationId?: string): Promise<void> {
    try {
      await this.taskQueue.add(name, data, deduplicationId ? { deduplication: { id: deduplicationId } } : undefined);
    } catch (error: unknown) {
      this.loggerService.warn(error);
    }
  }
}
