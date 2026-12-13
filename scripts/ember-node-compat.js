/* eslint-env node */
// Ember CLI 3.x predates modern Node: some of its dependencies still call the
// removed `util.isRegExp` helper, and the old bundler needs the legacy OpenSSL
// provider. This wrapper installs the missing helpers and hands the arguments
// over to Ember CLI, so production builds work on current Node releases:
//
//   node --openssl-legacy-provider ./scripts/ember-node-compat.js build --environment production
const util = require('util');

const missingUtilHelpers = {
  isRegExp: (value) => value instanceof RegExp,
  isArray: (value) => Array.isArray(value),
  isString: (value) => typeof value === 'string',
  isFunction: (value) => typeof value === 'function',
  isObject: (value) => value !== null && typeof value === 'object',
  isDate: (value) => value instanceof Date,
  isNull: (value) => value === null,
  isNullOrUndefined: (value) => value === null || value === undefined,
  isUndefined: (value) => value === undefined,
};

for (const [helperName, implementation] of Object.entries(missingUtilHelpers)) {
  if (typeof util[helperName] !== 'function') {
    util[helperName] = implementation;
  }
}

const emberCliPath = require.resolve('ember-cli/bin/ember');
process.argv = [process.argv[0], emberCliPath, ...process.argv.slice(2)];

require(emberCliPath);
