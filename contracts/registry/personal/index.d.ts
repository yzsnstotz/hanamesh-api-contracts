export declare const REGISTRY_SAVED_PATH: '/v1/registry/me/saved';
export declare const REGISTRY_FOLLOWING_PATH: '/v1/registry/me/following';

export interface RegistryPersonalPageQuery {
  readonly limit?: number;
  readonly cursor?: string;
}

export interface RegistryPersonalPage<Item> {
  readonly source: 'registry';
  readonly items: readonly Item[];
  readonly nextCursor: string | null;
  readonly pagination: 'live-keyset';
}

export interface RegistrySavedItem {
  readonly hanaId: string;
  readonly revision: string;
  readonly recordedAt: string;
}
export interface RegistryFollowingItem {
  readonly authorPrincipalId: string;
  readonly revision: string;
  readonly recordedAt: string;
}

export interface RegistrySetSaved {
  readonly hanaId: string;
  readonly saved: boolean;
}
export interface RegistrySetFollowing {
  readonly authorPrincipalId: string;
  readonly following: boolean;
}

export type RegistrySetSavedResult = RegistrySetSaved & {readonly durability: 'committed'};
export type RegistrySetFollowingResult = RegistrySetFollowing & {readonly durability: 'committed'};

export type RegistryAuthorFollowingState =
  | {
      readonly status: 'known';
      readonly following: boolean;
      readonly authorPrincipalId: string;
      readonly revision: string | null;
      readonly recordedAt: string | null;
    }
  | {
      readonly status: 'unavailable';
      readonly following: null;
      readonly code: 'AUTH_REQUIRED' | 'AUTHOR_UNCLAIMED';
    };
