export declare const INSTALL_FAILURE_KINDS: readonly [
  'pnpm-missing', 'timeout', 'not-found', 'no-matching-version', 'network',
  'disk-full', 'permission', 'build-blocked', 'integrity', 'unknown',
];
export type InstallFailureKind = typeof INSTALL_FAILURE_KINDS[number];
export declare function isInstallFailureKind(value: unknown): value is InstallFailureKind;

export interface InstallConfirmationError {
  readonly error: {
    readonly code: string;
    readonly kind?: InstallFailureKind;
    readonly recovery?: 'not-needed' | 'restored' | 'failed';
  };
  readonly traceId: string;
}
