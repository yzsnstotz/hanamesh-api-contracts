/** The plugin manager's classified package installation failures (DSH 0.2.2-rc.5). */
export const INSTALL_FAILURE_KINDS = Object.freeze([
  'pnpm-missing', 'timeout', 'not-found', 'no-matching-version', 'network',
  'disk-full', 'permission', 'build-blocked', 'integrity', 'unknown',
]);

export function isInstallFailureKind(value) {
  return INSTALL_FAILURE_KINDS.includes(value);
}
