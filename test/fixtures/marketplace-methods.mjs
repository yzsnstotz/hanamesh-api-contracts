const source = { repo: 'o/memvault', ref: 'a'.repeat(40) };
const common = {
  spec: 'memvault@memvault', command: null, allowBuild: [],
  sourceId: 'awesome', sourceRef: 'o/memvault',
};

export const marketplaceCases = [
  ['claude', 'agent', source, true],
  ['codex', 'agent', source, true],
  ['claude', 'npm', source, false],
  ['codex', 'github', source, false],
  ['antigravity', 'agent', source, false],
  ['dsh', 'agent', source, false],
  ['hanamesh', 'agent', source, false],
  ['codex', 'agent', { ref: source.ref }, false],
].map(([channel, kind, marketplaceSource, allowed]) => {
  const method = { ...common, channel, kind };
  return { method, withSource: { ...method, marketplaceSource }, allowed };
});
