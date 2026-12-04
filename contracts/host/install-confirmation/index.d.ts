export declare const INSTALL_FAILURE_KINDS: readonly [
  'pnpm-missing', 'timeout', 'not-found', 'no-matching-version', 'network',
  'disk-full', 'permission', 'build-blocked', 'integrity', 'unknown',
];
export type InstallFailureKind = typeof INSTALL_FAILURE_KINDS[number];
export declare function isInstallFailureKind(value: unknown): value is InstallFailureKind;

export interface InstallConfirmationError {
  readonly error: {
    readonly code: string;
    /** Forwarded wire value. Use isInstallFailureKind to recognize the published DSH enum. */
    readonly kind?: string;
    readonly recovery?: 'not-needed' | 'restored' | 'failed';
  };
  readonly traceId: string;
}
