#!/usr/bin/env node
'use strict'

// Electron has no official FreeBSD builds, so the `electron` npm package's
// postinstall cannot download a binary there. FreeBSD installs should set
// ELECTRON_SKIP_BINARY_DOWNLOAD=1; this launcher then falls back to a
// system-installed Electron.

const { spawn } = require('child_process')
const fs = require('fs')
const path = require('path')

function isExecutable(file) {
  try {
    fs.accessSync(file, fs.constants.X_OK)
    return fs.statSync(file).isFile()
  } catch (err) {
    return false
  }
}

function findOnPath(names) {
  const pathEntries = (process.env.PATH || '').split(path.delimiter)
  const extensions = process.platform === 'win32'
    ? (process.env.PATHEXT || '.EXE;.CMD;.BAT').split(';')
    : ['']

  for (const name of names) {
    for (const dir of pathEntries) {
      for (const ext of extensions) {
        const candidate = path.join(dir, name + ext.toLowerCase())
        if (isExecutable(candidate)) {
          return candidate
        }
        const candidateUpper = path.join(dir, name + ext)
        if (isExecutable(candidateUpper)) {
          return candidateUpper
        }
      }
    }
  }

  return null
}

function resolveElectron() {
  if (process.env.ELECTRON_BIN) {
    return process.env.ELECTRON_BIN
  }

  // Prefer the project-local Electron when it was installed successfully.
  try {
    const local = require('electron')
    if (typeof local === 'string' && isExecutable(local)) {
      return local
    }
  } catch (err) {
    // The electron package is present but its binary was skipped (FreeBSD).
  }

  const names = process.platform === 'freebsd'
    ? ['electron', 'electron38', 'electron37', 'electron36']
    : ['electron']
  const systemElectron = findOnPath(names)

  if (systemElectron) {
    return systemElectron
  }

  throw new Error(
    'Unable to find an Electron executable. Install Electron or set ELECTRON_BIN.'
  )
}

const electron = resolveElectron()
const child = spawn(electron, process.argv.slice(2), { stdio: 'inherit', windowsHide: false })

child.on('error', (err) => {
  console.error(`Failed to start Electron (${electron}):`, err.message)
  process.exit(1)
})

child.on('close', (code, signal) => {
  if (code === null) {
    console.error(electron, 'exited with signal', signal)
    process.exit(1)
  }
  process.exit(code)
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    if (!child.killed) {
      child.kill(signal)
    }
  })
}
