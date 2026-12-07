# Project Singular Point / Rodan Initiative

#### Introduction

I've remodelled this to be an application rather than a webpage, leveraging Electron.

I'm now calling this project "Singular Point" as a reference to the Godzilla show and as this is intended to be a singular point for all my records. This front-end / C&C app is under the Rodan Initiative.

While this was first started for financial record keeping, I'm expanding it to various things like my personal projects.

#### Running on FreeBSD

Electron does not publish FreeBSD binaries, so the `electron` package's
postinstall would normally fail. Skip the binary download and use an Electron
already installed on the system:

```sh
ELECTRON_SKIP_BINARY_DOWNLOAD=1 yarn
yarn dev
```

`scripts/start-electron.js` looks for `electron`, `electron38`, `electron37`,
or `electron36` on `PATH`. Set `ELECTRON_BIN` to use a specific executable.
