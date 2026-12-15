export enum AppointmentStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

export enum AppointmentRequestType {
  CANCEL = 'cancel',
  RESCHEDULE = 'reschedule',
}

export enum AppointmentRequestStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  WITHDRAWN = 'withdrawn',
}

export enum RescheduleReason {
  PATIENT_REQUEST = 'patient_request',
  PATIENT_EMERGENCY = 'patient_emergency',
  DOCTOR_UNAVAILABLE = 'doctor_unavailable',
  MEDICAL_FOLLOW_UP = 'medical_follow_up',
  OTHER = 'other',
}

export enum GenderEnum {
  MALE = 'male',
  FEMALE = 'female',
}

export enum MessageStatus {
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
}

export enum AnalysisStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

/** Which models the doctor asked for: both stages (Stage 2 runs when Stage 1 finds DR), Stage 1 only, or Stage 2 only. */
export enum AnalysisMode {
  FULL = 'full',
  STAGE1 = 'stage1',
  STAGE2 = 'stage2',
}

/** Stage 1 outcome: DETECTED when a class passes its threshold, SUSPECTED otherwise (top classes are shown instead). */
export enum Stage1Status {
  DETECTED = 'DETECTED',
  SUSPECTED = 'SUSPECTED',
}

export enum DRLevel {
  NO_DR = 0,
  MILD = 1,
  MODERATE = 2,
  SEVERE = 3,
  PROLIFERATIVE = 4,
}

export const DrSeverity = DRLevel;

export const DR_LEVEL_LABELS: Record<DRLevel, string> = {
  [DRLevel.NO_DR]: 'No DR',
  [DRLevel.MILD]: 'Mild',
  [DRLevel.MODERATE]: 'Moderate',
  [DRLevel.SEVERE]: 'Severe',
  [DRLevel.PROLIFERATIVE]: 'Proliferative DR',
};

export const DR_LEVEL_DESCRIPTIONS: Record<DRLevel, string> = {
  [DRLevel.NO_DR]: 'No signs of diabetic retinopathy were detected.',
  [DRLevel.MILD]: 'Early, small changes in the retinal blood vessels. Usually monitored with regular check-ups.',
  [DRLevel.MODERATE]: 'More blood vessels are affected. Referral to an eye specialist is recommended.',
  [DRLevel.SEVERE]: 'Many blood vessels are blocked. Prompt specialist assessment is needed.',
  [DRLevel.PROLIFERATIVE]: 'Advanced stage with new abnormal blood vessels. Urgent specialist treatment is needed.',
};

export const DR_LEVEL_VALUES = [0, 1, 2, 3, 4] as const;

export enum EyeSide {
  LEFT = 'left',
  RIGHT = 'right',
  UNKNOWN = 'unknown',
}

export enum ImageSource {
  UPLOAD = 'upload',
}

export enum DevicePlatform {
  ANDROID = 'android',
  IOS = 'ios',
  WEB = 'web',
}

export enum NotificationType {
  APPOINTMENT = 'appointment',
  ANALYSIS = 'analysis',
  REPORT = 'report',
  MESSAGE = 'message',
  SYSTEM = 'system',
  NOTE = 'note',
  FOLLOW_UP = 'follow_up',
}

export enum ReportStatus {
  DRAFT = 'draft',
  SENT = 'sent',
}

export enum AssignmentStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  ENDED = 'ended',
}

export enum DoctorVerificationStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}
