import type { IsoTimestamp } from './common';

export type AdminRole = 'owner' | 'manager' | 'host';

export interface AdminProfile {
  readonly id: string;
  readonly email: string;
  readonly fullName: string;
  readonly role: AdminRole;
  readonly isActive: boolean;
  readonly lastSignInAt: IsoTimestamp | null;
}

export interface AdminNavigationItem {
  readonly key: string;
  readonly label: string;
  readonly path: string;
  readonly allowedRoles: readonly AdminRole[];
}
