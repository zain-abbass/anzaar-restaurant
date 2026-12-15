import type { IsoTimestamp } from './common';

export type ReservationStatus =
  | 'pending'
  | 'confirmed'
  | 'seated'
  | 'completed'
  | 'cancelled';

export type SeatingPreference =
  | 'main-dining'
  | 'private-lounge'
  | 'family-hall'
  | 'outdoor-courtyard';

export interface Reservation {
  readonly id: string;
  readonly referenceCode: string;
  readonly guestName: string;
  readonly guestPhone: string;
  readonly guestEmail: string | null;
  readonly partySize: number;
  readonly reservationDate: string; // YYYY-MM-DD
  readonly timeSlot: string;        // HH:mm
  readonly seatingPreference: SeatingPreference;
  readonly specialRequests: string | null;
  readonly status: ReservationStatus;
  readonly createdAt: IsoTimestamp;
  readonly updatedAt: IsoTimestamp;
}

export interface CreateReservationInput {
  readonly guestName: string;
  readonly guestPhone: string;
  readonly guestEmail?: string;
  readonly partySize: number;
  readonly reservationDate: string;
  readonly timeSlot: string;
  readonly seatingPreference: SeatingPreference;
  readonly specialRequests?: string;
}
