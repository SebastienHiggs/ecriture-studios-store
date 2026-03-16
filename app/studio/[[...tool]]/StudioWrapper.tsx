'use client'

import { NextStudio } from 'next-sanity/studio'
import { useEffect, useState } from 'react'
import config from '../../../sanity.config'

type AuthState = 'loading' | 'authenticated' | 'unauthenticated' | 'unauthorized'

export default function StudioWrapper() {
  const [authState, setAuthState] = useState<AuthState>('loading')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function checkAccess() {
      try {
        const projectId = config.projectId
        const response = await fetch(
          `https://${projectId}.api.sanity.io/v2021-06-07/users/me`,
          { credentials: 'include' }
        )

        if (response.status === 401) {
          setAuthState('unauthenticated')
        } else if (response.status === 403) {
          setAuthState('unauthorized')
        } else if (response.ok) {
          const data = await response.json()
          if (data?.id) {
            setAuthState('authenticated')
          } else {
            setAuthState('unauthenticated')
          }
        } else {
          setAuthState('authenticated')
        }
      } catch (err) {
        console.error('Auth check failed:', err)
        setError('Unable to verify access. Please try again.')
        setAuthState('authenticated')
      }
    }

    checkAccess()
  }, [])

  if (authState === 'loading') {
    return <LoadingScreen />
  }

  if (authState === 'unauthenticated') {
    return <NextStudio config={config} />
  }

  if (authState === 'unauthorized') {
    return <AccessDeniedScreen />
  }

  if (error) {
    return <ErrorScreen message={error} />
  }

  return <NextStudio config={config} />
}

function LoadingScreen() {
  return (
    <div className="studio-screen">
      <div className="studio-card">
        <div className="studio-spinner" />
        <p className="studio-text">Loading Studio...</p>
      </div>
      <style jsx>{studioStyles}</style>
    </div>
  )
}

function AccessDeniedScreen() {
  return (
    <div className="studio-screen">
      <div className="studio-card">
        <div className="studio-icon">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <h1 className="studio-title">Access Denied</h1>
        <p className="studio-text">
          You don&apos;t have permission to access this studio.
        </p>
        <p className="studio-subtext">
          Please contact an administrator to request access.
        </p>
        <div className="studio-actions">
          <a href="/" className="studio-button">
            Return Home
          </a>
          <button
            onClick={() => window.location.reload()}
            className="studio-button-secondary"
          >
            Try Again
          </button>
        </div>
      </div>
      <style jsx>{studioStyles}</style>
    </div>
  )
}

function ErrorScreen({ message }: { message: string }) {
  return (
    <div className="studio-screen">
      <div className="studio-card">
        <div className="studio-icon studio-icon-warning">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <h1 className="studio-title">Something went wrong</h1>
        <p className="studio-text">{message}</p>
        <div className="studio-actions">
          <button
            onClick={() => window.location.reload()}
            className="studio-button"
          >
            Try Again
          </button>
        </div>
      </div>
      <style jsx>{studioStyles}</style>
    </div>
  )
}

const studioStyles = `
  .studio-screen {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #f0f7fe 0%, #e8f4fc 100%);
    padding: 1rem;
  }

  .studio-card {
    background: rgba(255, 255, 255, 0.7);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.8);
    border-radius: 1.5rem;
    padding: 3rem;
    max-width: 420px;
    width: 100%;
    text-align: center;
    box-shadow: 0 8px 32px rgba(135, 206, 235, 0.15);
  }

  .studio-icon {
    color: #476882;
    margin-bottom: 1.5rem;
    display: flex;
    justify-content: center;
  }

  .studio-icon-warning {
    color: #d97706;
  }

  .studio-title {
    font-size: 1.5rem;
    font-weight: 600;
    color: #2d4c63;
    margin: 0 0 0.75rem 0;
  }

  .studio-text {
    color: #476882;
    margin: 0 0 0.5rem 0;
    font-size: 1rem;
    line-height: 1.5;
  }

  .studio-subtext {
    color: #6b8a9e;
    margin: 0;
    font-size: 0.875rem;
  }

  .studio-actions {
    margin-top: 2rem;
    display: flex;
    gap: 0.75rem;
    justify-content: center;
    flex-wrap: wrap;
  }

  .studio-button {
    background: #476882;
    color: white;
    padding: 0.75rem 1.5rem;
    border-radius: 0.75rem;
    text-decoration: none;
    font-weight: 500;
    font-size: 0.875rem;
    border: none;
    cursor: pointer;
    transition: background 0.2s;
  }

  .studio-button:hover {
    background: #2d4c63;
  }

  .studio-button-secondary {
    background: transparent;
    color: #476882;
    padding: 0.75rem 1.5rem;
    border-radius: 0.75rem;
    font-weight: 500;
    font-size: 0.875rem;
    border: 1px solid #476882;
    cursor: pointer;
    transition: all 0.2s;
  }

  .studio-button-secondary:hover {
    background: #476882;
    color: white;
  }

  .studio-spinner {
    width: 40px;
    height: 40px;
    border: 3px solid rgba(71, 104, 130, 0.2);
    border-top-color: #476882;
    border-radius: 50%;
    margin: 0 auto 1.5rem;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`
