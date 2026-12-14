![logo](./.github/readme/logo.png)

# Better trading

A browser extension that enhances the pathofexile.com trade site experience for Path of Exile and Path of Exile 2.

<a href="https://chromewebstore.google.com/detail/hpbelckeekjbdfimjncfoifbnfcehapk" target="_blank">
  <img src="./.github/readme/chrome-button.png" alt="Download for Google Chrome">
</a>

## Why not Firefox ?

There is no Firefox version of this fork.

- Firefox addon store review process for new updates is strict and time-consuming to deal with;
- The project is developed as a Chrome-first project, which means problems can be quickly detected during development instead of having to test everything twice;

## Features

- Bookmarks manager
- Equivalent pricing calculator (powered by [poe.ninja](https://poe.ninja/))
- Searched mods highlighting
- One-click mod filtering straight from the search results
- Pinned items panel
- Path of Exile 2 support, including `pathofexile2.com/trade` and ascendancy icons
- ... more to come !

## Contributing

1. Install the dependencies with `make dependencies`;
2. Build the project with `make dev`;
3. Install the local extension located at `./dist/dev`.

The command `make package` can be used to generate the store-ready zip file. This fork only ships a Chrome build.

Don't forget to run `make help` to know more about the other commands.

### Packaging on a modern Node.js

`make package-chrome` targets Node.js 10-14. On current Node releases Ember CLI 3.x fails with `util.isRegExp is not a function` (from a CSS minifier dependency) and `ERR_OSSL_EVP_UNSUPPORTED` (the legacy bundler). `scripts/ember-node-compat.js` restores the removed helpers, so the production build runs with:

```bash
export TARGET_BROWSER=chrome
node --openssl-legacy-provider ./scripts/ember-node-compat.js build --environment production --output-path ./dist/ember-build
mkdir -p ./dist/staged/assets
cp -R ./dist/ember-build/assets/better-trading.js ./dist/ember-build/assets/better-trading.css ./dist/ember-build/assets/vendor.js ./dist/ember-build/assets/vendor.css ./dist/ember-build/assets/images ./dist/staged/assets
node ./scripts/scaffold-extension.js production
```

`./dist/staged` is then the unpacked extension. On Windows, zip it with `powershell -NoProfile -Command "Compress-Archive -Path 'dist/staged\*' -DestinationPath 'dist-packages/chrome.zip' -Force"`, since `zip` is not always available in the shell.

**Useful resources**

- [How to install a local extension](https://developer.chrome.com/docs/extensions/get-started)
- [Extension reloader](https://chrome.google.com/webstore/detail/extensions-reloader/fimgfedafeadlieiabdeeaodndnlbhid)
