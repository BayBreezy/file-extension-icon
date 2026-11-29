# Changelog

## v0.0.7

[compare changes](https://github.com/BayBreezy/file-extension-icon/compare/v0.0.5...v0.0.7)

First npm release since v0.0.5. It contains all the changes listed under v0.0.6 below; v0.0.6 was tagged but never published to npm.

### 🤖 CI

- Publish with npm trusted publishing instead of an npm token, so releases now carry a provenance attestation
- The Release workflow checks that a pushed tag matches the `package.json` version, and can be run manually

### ❤️ Contributors

- Behon Baker ([@BayBreezy](https://github.com/BayBreezy))

## v0.0.6

> Not published to npm. These changes shipped in v0.0.7.

[compare changes](https://github.com/BayBreezy/file-extension-icon/compare/v0.0.5...v0.0.6)

### 🚀 Enhancements

- Output formats, path input, icon info, icon lookup by name and custom resolvers ([344451d](https://github.com/BayBreezy/file-extension-icon/commit/344451d))
- Add React and Vue components ([1e024b3](https://github.com/BayBreezy/file-extension-icon/commit/1e024b3))
- **cli:** Formats, open folders, scripted output and autocomplete browsing ([faff414](https://github.com/BayBreezy/file-extension-icon/commit/faff414))
- Add icon data sync script and monthly sync workflow ([2272c7a](https://github.com/BayBreezy/file-extension-icon/commit/2272c7a))

### 🔥 Performance

- Add per-theme entry points and stop bundling icons into the CLI ([9521400](https://github.com/BayBreezy/file-extension-icon/commit/9521400))

### 🩹 Fixes

- Ignore Object.prototype keys when looking up icons ([f764450](https://github.com/BayBreezy/file-extension-icon/commit/f764450))

### 📖 Documentation

- Document new API, components, CLI options and icon sync ([e300a61](https://github.com/BayBreezy/file-extension-icon/commit/e300a61))

### 🤖 CI

- Type-check CLI and tests, fix release workflows, track actions ([2b6306e](https://github.com/BayBreezy/file-extension-icon/commit/2b6306e))
- Check react and vue build outputs ([a2a3d08](https://github.com/BayBreezy/file-extension-icon/commit/a2a3d08))

### ❤️ Contributors

- Behon Baker ([@BayBreezy](https://github.com/BayBreezy))

## v0.0.5

[compare changes](https://github.com/BayBreezy/file-extension-icon/compare/v0.0.4...v0.0.5)

### 🩹 Fixes

- Update file icon mappings for markdown and nuxt configurations ([5921d57](https://github.com/BayBreezy/file-extension-icon/commit/5921d57))
- Add dist/\*_/_.map to .npmignore to exclude source maps from npm package ([171bf05](https://github.com/BayBreezy/file-extension-icon/commit/171bf05))
- Restructure tsdown.config.ts to separate entry points for better configuration ([2cc1828](https://github.com/BayBreezy/file-extension-icon/commit/2cc1828))
- Update import path for module in demo.html ([d7ee58c](https://github.com/BayBreezy/file-extension-icon/commit/d7ee58c))
- Update Node.js version matrix in CI configuration ([e56bc04](https://github.com/BayBreezy/file-extension-icon/commit/e56bc04))
- Update paths in package.json for consistency in exports ([4522ab1](https://github.com/BayBreezy/file-extension-icon/commit/4522ab1))

### 💅 Refactors

- Disable declarationMap in tsconfig.json to prevent generation of declaration maps ([84c41f2](https://github.com/BayBreezy/file-extension-icon/commit/84c41f2))

### 📖 Documentation

- Add nuxt.config.ts to sample files in demo ([6872097](https://github.com/BayBreezy/file-extension-icon/commit/6872097))

### 🏡 Chore

- **release:** V0.0.4 ([8f27745](https://github.com/BayBreezy/file-extension-icon/commit/8f27745))
- Update devDependencies to latest versions ([fdd3edc](https://github.com/BayBreezy/file-extension-icon/commit/fdd3edc))

### 🤖 CI

- Update build output checks in CI configuration ([c7b9dc7](https://github.com/BayBreezy/file-extension-icon/commit/c7b9dc7))

### ❤️ Contributors

- Behon Baker ([@BayBreezy](https://github.com/BayBreezy))

## v0.0.4

[compare changes](https://github.com/BayBreezy/file-extension-icon/compare/v0.0.3...v0.0.4)

### 🩹 Fixes

- Handle already published versions in release workflow ([048bbeb](https://github.com/BayBreezy/file-extension-icon/commit/048bbeb))
- Update package.json for module compatibility with .mjs and .d.mts extensions ([21d0242](https://github.com/BayBreezy/file-extension-icon/commit/21d0242))

### 🏡 Chore

- Update dependencies to latest versions ([a7fd797](https://github.com/BayBreezy/file-extension-icon/commit/a7fd797))

### ❤️ Contributors

- Behon Baker ([@BayBreezy](https://github.com/BayBreezy))

## v0.0.3

[compare changes](https://github.com/BayBreezy/file-extension-icon/compare/v0.0.2...v0.0.3)

### 🩹 Fixes

- Update the file path in the `Check build output` step ([e4f665f](https://github.com/BayBreezy/file-extension-icon/commit/e4f665f))
- Update import path to use .mjs extension for module compatibility ([cc3a255](https://github.com/BayBreezy/file-extension-icon/commit/cc3a255))
- Update release script to include --push flag for changelogen ([c84d270](https://github.com/BayBreezy/file-extension-icon/commit/c84d270))

### 🏡 Chore

- **deps):(deps-dev:** Bump the development-dependencies group with 8 updates ([db74e6f](https://github.com/BayBreezy/file-extension-icon/commit/db74e6f))
- **deps):(deps-dev:** Bump the development-dependencies group with 7 updates ([a7a9539](https://github.com/BayBreezy/file-extension-icon/commit/a7a9539))
- Update dependencies to latest versions ([ed4a12b](https://github.com/BayBreezy/file-extension-icon/commit/ed4a12b))

### 🎨 Styles

- Standardize quotes and formatting in configuration and documentation files ([857c986](https://github.com/BayBreezy/file-extension-icon/commit/857c986))

### ❤️ Contributors

- Behon Baker ([@BayBreezy](https://github.com/BayBreezy))

## v0.0.2

### 🚀 Enhancements

- Initial release with Material and VSCode icon utilities ([5acf50d](https://github.com/BayBreezy/file-extension-icon/commit/5acf50d))

### 🏡 Chore

- Initial release ([8058e59](https://github.com/BayBreezy/file-extension-icon/commit/8058e59))
- Remove outdated README.md from GitHub configuration ([ff593d7](https://github.com/BayBreezy/file-extension-icon/commit/ff593d7))

### ❤️ Contributors

- Behon Baker ([@BayBreezy](https://github.com/BayBreezy))
