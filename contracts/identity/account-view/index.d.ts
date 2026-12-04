/** The current verified browser account, or the canonical account of a bound device. */
export interface BoundAccountSummary {
  readonly principalId: string;
  readonly displayName: string;
}

/** Same-deployment provider facts suitable for display on a bound device. */
export interface AccountLoginMethods {
  readonly methods: readonly string[];
  readonly emailVerified: boolean;
}

/** The principal in the existing /v1/identity/me response still identifies the credential. */
export interface MeAccountFields {
  readonly account?: BoundAccountSummary;
}

export declare const ACCOUNT_LOGIN_METHODS_PATH: '/v1/identity/me/login-methods';
