import {isInstallFailureKind} from '@hanamesh/api-contracts/host/install-confirmation';
import type {InstallConfirmationError, InstallFailureKind} from '@hanamesh/api-contracts/host/install-confirmation';
import type {AccountLoginMethods, MeAccountFields} from '@hanamesh/api-contracts/identity/account-view';
import type {RegistryAuthorFollowingState, RegistryPersonalPage, RegistrySavedItem, RegistrySetSavedResult} from '@hanamesh/api-contracts/registry/personal';

declare const failure: InstallConfirmationError;
declare const identity: MeAccountFields;
declare const methods: AccountLoginMethods;
declare const authorFollowing: RegistryAuthorFollowingState;
declare const saved: RegistryPersonalPage<RegistrySavedItem>;
declare const result: RegistrySetSavedResult;

const kind = failure.error.kind;
const known: InstallFailureKind | null = isInstallFailureKind(kind) ? kind : null;
const canonicalId: string | undefined = identity.account?.principalId;
const emailVerified: boolean = methods.emailVerified;
const following: boolean | null = authorFollowing.following;
const cursor: string | null = saved.nextCursor;
const durability: 'committed' = result.durability;
void [known, canonicalId, emailVerified, following, cursor, durability];
