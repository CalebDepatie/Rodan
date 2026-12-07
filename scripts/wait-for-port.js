#!/usr/bin/env node
'use strict'

// Wait for the webpack dev server before starting Electron, otherwise the
// main window tries to load the renderer URL before it is available.

const net = require('net')

const port = Number(process.argv[2] || 8182)
const host = process.argv[3] || '127.0.0.1'
const timeoutMs = Number(process.env.WAIT_FOR_PORT_TIMEOUT || 120000)
const startedAt = Date.now()

function tryConnect() {
  const socket = net.connect({ port, host })

  socket.once('connect', () => {
    socket.destroy()
    process.exit(0)
  })

  socket.once('error', () => {
    socket.destroy()
    if (Date.now() - startedAt >= timeoutMs) {
      console.error(`Timed out waiting for ${host}:${port}`)
      process.exit(1)
    }
    setTimeout(tryConnect, 250)
  })
}

tryConnect()
