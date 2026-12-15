import type { IsoTimestamp } from './common';

export type InquirySubject = 'general' | 'private-dining' | 'catering' | 'feedback';

export type InquiryStatus = 'unread' | 'reviewed' | 'resolved';

export interface ContactInquiry {
  readonly id: string;
  readonly fullName: string;
  readonly phone: string;
  readonly email: string | null;
  readonly subject: InquirySubject;
  readonly message: string;
  readonly status: InquiryStatus;
  readonly createdAt: IsoTimestamp;
}

export interface CreateContactInquiryInput {
  readonly fullName: string;
  readonly phone: string;
  readonly email?: string;
  readonly subject: InquirySubject;
  readonly message: string;
}
