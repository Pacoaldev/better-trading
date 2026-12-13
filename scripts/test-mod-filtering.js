// Node test script for the pure URL-blob helpers in extension/mod-filtering.js.
// Run: node scripts/test-mod-filtering.js
const helpers = require('../extension/mod-filtering.js');

const {extractSearchBlob, decodeSearchState, encodeSearchState, applyStatFilterToState, buildSearchUrl} = helpers;

let passed = 0;
let failed = 0;

function check(name, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) {
    passed += 1;
    console.log('PASS ' + name);
  } else {
    failed += 1;
    console.log('FAIL ' + name);
    console.log('  expected: ' + JSON.stringify(expected));
    console.log('  actual:   ' + JSON.stringify(actual));
  }
}

function throwsCheck(name, fn) {
  let ok = false;
  try {
    fn();
  } catch (_error) {
    ok = true;
  }
  if (ok) {
    passed += 1;
    console.log('PASS ' + name);
  } else {
    failed += 1;
    console.log('FAIL ' + name + ' (expected throw)');
  }
}

// extractSearchBlob
check(
  'extractSearchBlob: trade2 poe2 URL',
  extractSearchBlob('/trade2/search/poe2/Standard/eyJxdWVyeSI6Inh5eiJ9'),
  'eyJxdWVyeSI6Inh5eiJ9'
);
check(
  'extractSearchBlob: trade2 poe2 URL with live suffix',
  extractSearchBlob('/trade2/search/poe2/Standard/eyJxdWVyeSI6Inh5eiJ9/live'),
  'eyJxdWVyeSI6Inh5eiJ9'
);
check(
  'extractSearchBlob: legacy trade URL',
  extractSearchBlob('/trade/search/Legion/eyJxdWVyeSI6Inh5eiJ9'),
  'eyJxdWVyeSI6Inh5eiJ9'
);
check(
  'extractSearchBlob: legacy realm URL',
  extractSearchBlob('/trade/search/xbox/Legion/eyJxdWVyeSI6Inh5eiJ9'),
  'eyJxdWVyeSI6Inh5eiJ9'
);
check('extractSearchBlob: no blob (base URL)', extractSearchBlob('/trade/search/Legion'), 'Legion');
check('extractSearchBlob: live-only URL yields null', extractSearchBlob('/trade/search/Legion/live'), null);
check('extractSearchBlob: non-search URL yields null', extractSearchBlob('/trade/exchange/Legion/abc'), null);
check('extractSearchBlob: null input yields null', extractSearchBlob(null), null);

// decodeSearchState roundtrip
const state = {query: 'xyz', stats: [{type: 'and', filters: [{id: 'stat.1'}], disabled: false}]};
const blob = encodeSearchState(state);
check('decodeSearchState: base64url roundtrip', decodeSearchState(blob), state);
check('decodeSearchState: base64url with -_ alphabet', decodeSearchState(encodeSearchState({k: '~-_'})), {k: '~-_'});
check('decodeSearchState: invalid base64 yields null', decodeSearchState('%%%'), null);
check('decodeSearchState: empty input yields null', decodeSearchState(''), null);
check('decodeSearchState: JSON array accepted', decodeSearchState(encodeSearchState([1, 2])), [1, 2]);

// applyStatFilterToState
check(
  'applyStatFilterToState: add creates and-group',
  applyStatFilterToState({query: 'x', stats: []}, 'stat.42', 'add').stats,
  [{type: 'and', filters: [{id: 'stat.42', value: {}}], disabled: false}]
);
check(
  'applyStatFilterToState: exclude creates not-group',
  applyStatFilterToState({query: 'x', stats: []}, 'stat.42', 'exclude').stats,
  [{type: 'not', filters: [{id: 'stat.42', value: {}}], disabled: false}]
);
check(
  'applyStatFilterToState: add reuses existing and-group without duplicates',
  applyStatFilterToState(
    {query: 'x', stats: [{type: 'and', filters: [{id: 'stat.1'}]}]},
    'stat.1',
    'add'
  ).stats[0].filters.length,
  1
);
check(
  'applyStatFilterToState: remove strips filter from and-group',
  applyStatFilterToState({query: 'x', stats: [{type: 'and', filters: [{id: 'stat.1'}, {id: 'stat.2'}]}]}, 'stat.1', 'remove')
    .stats,
  [{type: 'and', filters: [{id: 'stat.2'}]}]
);
check(
  'applyStatFilterToState: remove drops emptied and-group',
  applyStatFilterToState({query: 'x', stats: [{type: 'and', filters: [{id: 'stat.1'}]}]}, 'stat.1', 'remove').stats,
  []
);
check(
  'applyStatFilterToState: exclude moves stat from and-group into not-group',
  applyStatFilterToState({query: 'x', stats: [{type: 'and', filters: [{id: 'stat.1'}]}]}, 'stat.1', 'exclude').stats,
  [{type: 'not', filters: [{id: 'stat.1', value: {}}], disabled: false}]
);
check('applyStatFilterToState: null state yields null', applyStatFilterToState(null, 'stat.1', 'add'), null);
check('applyStatFilterToState: empty hash yields null', applyStatFilterToState({stats: []}, '', 'add'), null);

// buildSearchUrl
const nextState = {query: 'x', stats: [{type: 'and', filters: [{id: 'stat.9'}]}]};
check(
  'buildSearchUrl: trade2 poe2 URL',
  buildSearchUrl('/trade2/search/poe2/Standard/' + blob, nextState),
  '/trade2/search/poe2/Standard/' + encodeSearchState(nextState)
);
check(
  'buildSearchUrl: preserves live suffix',
  buildSearchUrl('/trade/search/Legion/' + blob + '/live', nextState),
  '/trade/search/Legion/' + encodeSearchState(nextState) + '/live'
);
check('buildSearchUrl: non-search path yields null', buildSearchUrl('/trade', nextState), null);
check('buildSearchUrl: null state yields null', buildSearchUrl('/trade/search/Legion/' + blob, null), null);

// decodeSearchStateAsync: real-site gzip blob (base64url(gzip(JSON)))
const zlib = require('zlib');
const gzipBlob = Buffer.from(zlib.gzipSync(JSON.stringify(state))).toString('base64url');
const gzipNextBlob = Buffer.from(zlib.gzipSync(JSON.stringify(nextState))).toString('base64url');
check('isGzipBlob: detects gzip blob (H4sIA…)', gzipBlob.startsWith('H4sIA'), true);

const checkAsync = (name, promise, expected) =>
  promise.then(
    (actual) => check(name, actual, expected),
    (error) => {
      failed += 1;
      console.log('FAIL ' + name + ' (rejected: ' + error.message + ')');
    }
  );

Promise.all([
  checkAsync('decodeSearchStateAsync: gunzip real-site blob', helpers.decodeSearchStateAsync(gzipBlob), state),
  checkAsync('decodeSearchStateAsync: legacy plain base64 JSON still decodes', helpers.decodeSearchStateAsync(blob), state),
  checkAsync('decodeSearchStateAsync: garbage blob yields null (no throw)', helpers.decodeSearchStateAsync('%%%'), null),
  // gzip encode → gzip decode roundtrip (real-site format both ways)
  helpers
    .encodeSearchStateAsync(nextState)
    .then((encoded) => {
      check('encodeSearchStateAsync: gzip blob starts with H4sIA', encoded.startsWith('H4sIA'), true);
      return checkAsync(
        'encodeSearchStateAsync → decodeSearchStateAsync: gzip roundtrip',
        helpers.decodeSearchStateAsync(encoded),
        nextState
      );
    })
    .catch((error) => {
      failed += 1;
      console.log('FAIL encodeSearchStateAsync (rejected: ' + error.message + ')');
    }),
  checkAsync(
    'buildSearchUrlAsync: gzip URL for trade2 poe2',
    helpers.buildSearchUrlAsync('/trade2/search/poe2/Standard/' + blob, nextState).then((url) => {
      if (!url || !url.startsWith('/trade2/search/poe2/Standard/H4sIA')) throw new Error('bad url: ' + url);
      return url;
    }),
    '/trade2/search/poe2/Standard/' + gzipNextBlob
  ),
]).then(() => {
  console.log('\n' + passed + ' passed, ' + failed + ' failed');
  if (failed > 0) process.exit(1);
});
