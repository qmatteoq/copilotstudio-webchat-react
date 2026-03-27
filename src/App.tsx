/**
 * Copyright (c) Microsoft Corporation. All rights reserved.
 * Licensed under the MIT License.
 */

import React, { useEffect, useState } from 'react'

import Chat from './Chat'

type Route = '#/' | '#/products' | '#/support'

const routes: Route[] = ['#/', '#/products', '#/support']

function getRoute (): Route {
  return routes.includes(window.location.hash as Route) ? window.location.hash as Route : '#/'
}

function App () {
  const [route, setRoute] = useState<Route>(getRoute())

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(getRoute())
    }

    window.addEventListener('hashchange', handleHashChange)

    return () => {
      window.removeEventListener('hashchange', handleHashChange)
    }
  }, [])

  return (
    <div className='app-shell'>
      <header className='hero'>
        <div>
          <p className='eyebrow'>Copilot Studio demo site</p>
          <h1>One authenticated chat across multiple pages</h1>
          <p className='hero-copy'>
            Navigation swaps the page content, while the chat panel stays mounted and keeps the same login session.
          </p>
        </div>
        <nav className='site-nav' aria-label='Primary'>
          <a className={route === '#/' ? 'nav-link active' : 'nav-link'} href='#/'>Home</a>
          <a className={route === '#/products' ? 'nav-link active' : 'nav-link'} href='#/products'>Products</a>
          <a className={route === '#/support' ? 'nav-link active' : 'nav-link'} href='#/support'>Support</a>
        </nav>
      </header>

      <main className='content-grid'>
        <section className='page-panel'>
          {route === '#/' && <HomePage />}
          {route === '#/products' && <ProductsPage />}
          {route === '#/support' && <SupportPage />}
        </section>

        <aside className='chat-panel'>
          <div className='chat-panel-header'>
            <p className='eyebrow'>Persistent assistant</p>
            <h2>Chat is available on every page</h2>
          </div>
          <Chat />
        </aside>
      </main>
    </div>
  )
}

function HomePage () {
  return (
    <>
      <p className='eyebrow'>Home</p>
      <h2>Welcome back</h2>
      <p>
        This page simulates a landing page. Move through the navigation links and the assistant stays connected.
      </p>
      <div className='card-grid'>
        <article className='info-card'>
          <h3>Shared auth session</h3>
          <p>MSAL stores the signed-in account in local storage, so refreshes and route changes reuse the same session.</p>
        </article>
        <article className='info-card'>
          <h3>Persistent chat mount</h3>
          <p>The chat component lives outside the page content area, so route changes do not recreate it.</p>
        </article>
      </div>
    </>
  )
}

function ProductsPage () {
  return (
    <>
      <p className='eyebrow'>Products</p>
      <h2>Product catalog</h2>
      <p>
        This view stands in for a second page. The authenticated WebChat panel remains available while the main content changes.
      </p>
      <div className='card-grid'>
        <article className='info-card'>
          <h3>Contoso Assist</h3>
          <p>Embedded Copilot guidance for product discovery and onboarding.</p>
        </article>
        <article className='info-card'>
          <h3>Contoso Care</h3>
          <p>Support workflows and guided troubleshooting surfaced in the same conversation.</p>
        </article>
      </div>
    </>
  )
}

function SupportPage () {
  return (
    <>
      <p className='eyebrow'>Support</p>
      <h2>Help center</h2>
      <p>
        Use this page to demonstrate that the user does not need to sign in again after moving between sections of the site.
      </p>
      <ul className='support-list'>
        <li>Open the chat once and authenticate.</li>
        <li>Switch between pages using the header navigation.</li>
        <li>Keep the same account, token cache, and chat session while browsing.</li>
      </ul>
    </>
  )
}

export default App