/**
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License.
 */

import { Components } from 'botframework-webchat'
import { FluentThemeProvider } from 'botframework-webchat-fluent-theme'
import React, { useState, useEffect } from 'react'
import { ConnectionSettings, CopilotStudioClient, CopilotStudioWebChat, CopilotStudioWebChatConnection } from '@microsoft/agents-copilotstudio-client'

import { acquireToken } from './acquireToken'

const { BasicWebChat, Composer } = Components

function Chat() {
  let agentsSettings: ConnectionSettings

  try {
    agentsSettings = require('./settings.js').settings
  } catch (error) {
    console.error(error + '\nsettings.js Not Found. Rename settings.EXAMPLE.js to settings.js and fill out necessary fields')
    agentsSettings = {
      appClientId: '',
      tenantId: '',
      environmentId: '',
      agentIdentifier: '',
      directConnectUrl: '',
    }
  }
  const [connection, setConnection] = useState<CopilotStudioWebChatConnection | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isStartingNewThread, setIsStartingNewThread] = useState(false)
  const [threadKey, setThreadKey] = useState(0)
  const webchatSettings = { showTyping: true }

  const createWebChatConnection = async (): Promise<CopilotStudioWebChatConnection> => {
    const token = await acquireToken(agentsSettings)
    const client = new CopilotStudioClient(agentsSettings, token)

    return CopilotStudioWebChat.createConnection(client, webchatSettings)
  }

  useEffect(() => {
    let cancelled = false;

    const initializeConnection = async () => {
      try {
        const nextConnection = await createWebChatConnection()

        if (cancelled) {
          nextConnection.end()
          return
        }

        setConnection(nextConnection)
      } catch (e) {
        if (cancelled) {
          return
        }

        const message = e instanceof Error ? e.message : String(e)
        console.error(e)
        setError(message)
      }
    }

    void initializeConnection()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    return () => {
      connection?.end()
    }
  }, [connection])

  const handleStartNewThread = async () => {
    setIsStartingNewThread(true)
    setError(null)

    try {
      const nextConnection = await createWebChatConnection()

      setConnection(currentConnection => {
        currentConnection?.end()
        return nextConnection
      })
      setThreadKey(currentThreadKey => currentThreadKey + 1)
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e)
      console.error(e)
      setError(message)
    } finally {
      setIsStartingNewThread(false)
    }
  }

  if (error) {
    return (
      <section className='chat-status' role='alert'>
        <h3>Authentication failed</h3>
        <p>{error}</p>
      </section>
    )
  }

  return connection
    ? (
      <FluentThemeProvider>
        <div className='chat-experience'>
          <div className='chat-actions'>
            <button className='chat-action-button' disabled={isStartingNewThread} onClick={handleStartNewThread} type='button'>
              {isStartingNewThread ? 'Starting new thread...' : 'New thread'}
            </button>
          </div>
          <Composer directLine={connection} key={threadKey}>
            <BasicWebChat />
          </Composer>
        </div>
      </FluentThemeProvider>
    )
    : (
      <section className='chat-status'>
        <h3>Connecting chat</h3>
        <p>Sign in will be reused from the existing MSAL session when available.</p>
      </section>
    )
}

export default Chat
