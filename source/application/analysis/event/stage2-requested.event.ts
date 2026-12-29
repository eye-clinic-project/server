export const STAGE2_REQUESTED_EVENT = 'analysis.stage2-requested';

export class Stage2RequestedEvent {
  constructor(public readonly analysisId: string) {}
}
