import assert from 'node:assert/strict';
import test from 'node:test';
import {ACCOUNT_LOGIN_METHODS_PATH} from '@hanamesh/api-contracts/identity/account-view';
import {INSTALL_FAILURE_KINDS, isInstallFailureKind} from '@hanamesh/api-contracts/host/install-confirmation';
import {REGISTRY_FOLLOWING_PATH, REGISTRY_SAVED_PATH} from '@hanamesh/api-contracts/registry/personal';

test('bound account contracts expose the published paths and known installation kinds', () => {
  assert.equal(ACCOUNT_LOGIN_METHODS_PATH, '/v1/identity/me/login-methods');
  assert.equal(REGISTRY_SAVED_PATH, '/v1/registry/me/saved');
  assert.equal(REGISTRY_FOLLOWING_PATH, '/v1/registry/me/following');
  assert.ok(Object.isFrozen(INSTALL_FAILURE_KINDS));
  assert.equal(new Set(INSTALL_FAILURE_KINDS).size, INSTALL_FAILURE_KINDS.length);
  for (const kind of INSTALL_FAILURE_KINDS) assert.equal(isInstallFailureKind(kind), true);
  for (const kind of [undefined, null, 400, 'future-install-kind']) assert.equal(isInstallFailureKind(kind), false);
});
