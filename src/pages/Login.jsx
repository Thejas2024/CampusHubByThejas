
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  BriefcaseBusiness,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  UserRound,
} from 'lucide-react'

import Logo from '../components/Logo.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const navigate = useNavigate()
  const { login, register } = useAuth()

  const [registering, setRegistering] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [username, setUsername] = useState('')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    setSubmitting(true)

    if (!password || (!registering && !email.trim()) ||
        (registering && (!fullName.trim() || !username.trim() || !email.trim() || !phoneNumber.trim()))) {
      setError(
        registering
          ? 'Enter all required account details.'
          : 'Enter your email and password.',
      )
      setSubmitting(false)
      return
    }

    if (registering) {
      if (password !== confirmPassword) {
        setError('Passwords do not match.')
        setSubmitting(false)
        return
      }

      try {
        await register({
          fullName: fullName.trim(),
          username: username.trim(),
          email: email.trim(),
          phoneNumber: phoneNumber.trim(),
          password,
          confirmPassword,
        })
        setRegistering(false)
        setPassword('')
        setConfirmPassword('')
        setMessage('Account created successfully. You can sign in now.')
      } catch (requestError) {
        setError(requestError.message)
      } finally {
        setSubmitting(false)
      }
      return
    }

    try {
      await login({ email: email.trim(), password })
      navigate('/portal', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  const changeForm = () => {
    setRegistering((previous) => !previous)
    setError('')
    setMessage('')
    setPassword('')
    setConfirmPassword('')
  }

  return (
    <main className="login-page">
      <section className="login-promo">
        <Logo />

        <div className="login-promo-art" aria-hidden="true">
          <div className="promo-ring" />

          <div className="promo-circle">
            <GraduationCap size={54} />
          </div>

          <span className="promo-float promo-float-one">
            <BriefcaseBusiness size={21} />
          </span>

          <span className="promo-float promo-float-two">
            <ArrowRight size={21} />
          </span>
        </div>

        <div className="login-promo-copy">
          <h1>
            Learn today.
            <br />
            <span>Build your future.</span>
          </h1>

          <div className="orange-rule" />

          <p>
            Access your learning, career opportunities, and student resources
            in one place.
          </p>
        </div>
      </section>

      <section className="login-form-side">
        <div className="login-card">
          <div className="login-card-top" />

          <GraduationCap className="login-rocket" size={32} />

          <h2>{registering ? 'Create your account' : 'Welcome back'}</h2>

          <p>
            {registering
              ? 'Choose a username and password to get started.'
              : 'Sign in with your CampusHub email.'}
          </p>

          <form onSubmit={handleSubmit}>
            {registering && (
              <>
                <label htmlFor="login-full-name">
                  Full name
                  <span className="input-wrap">
                    <UserRound size={16} aria-hidden="true" />
                    <input id="login-full-name" type="text" value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      placeholder="Enter your full name" maxLength={100} required />
                  </span>
                </label>
                <label htmlFor="login-username">
                  Username
                  <span className="input-wrap">
                    <UserRound size={16} aria-hidden="true" />
                    <input id="login-username" type="text" autoComplete="username"
                      value={username} onChange={(event) => setUsername(event.target.value)}
                      placeholder="Choose a username" minLength={3} maxLength={50}
                      pattern="[A-Za-z0-9._-]+" required />
                  </span>
                </label>
              </>
            )}

            <label htmlFor="login-email">
              Email
              <span className="input-wrap">
                <UserRound size={16} aria-hidden="true" />
                <input id="login-email" type="email" autoComplete="email"
                  value={email} onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email" maxLength={254} required />
              </span>
            </label>

            {registering && (
              <label htmlFor="login-phone">
                Phone number
                <span className="input-wrap">
                  <UserRound size={16} aria-hidden="true" />
                  <input id="login-phone" type="tel" value={phoneNumber}
                    onChange={(event) => setPhoneNumber(event.target.value)}
                    placeholder="Enter your phone number" maxLength={20} required />
                </span>
              </label>
            )}

            <label htmlFor="login-password">
              Password

              <span className="input-wrap">
                <LockKeyhole size={16} aria-hidden="true" />

                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={
                    registering ? 'new-password' : 'current-password'
                  }
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={
                    registering
                      ? 'At least 8 characters'
                      : 'Enter your password'
                  }
                  minLength={registering ? 8 : undefined}
                  maxLength={128}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                >
                  {showPassword ? (
                    <EyeOff size={16} />
                  ) : (
                    <Eye size={16} />
                  )}
                </button>
              </span>
            </label>

            {registering && (
              <label htmlFor="login-confirm-password">
                Confirm password
                <span className="input-wrap">
                  <LockKeyhole size={16} aria-hidden="true" />
                  <input
                    id="login-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Re-enter your password"
                    minLength={8}
                    maxLength={128}
                    required
                  />
                </span>
              </label>
            )}

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            {message && (
              <p className="form-success" role="status">
                {message}
              </p>
            )}

            <button
              className="login-submit"
              type="submit"
              disabled={submitting}
            >
              {submitting
                ? 'Please wait…'
                : registering
                  ? 'Create account'
                  : 'Sign in'}
            </button>
          </form>

          <div className="register-prompt">
            {registering
              ? 'Already have an account?'
              : 'New to CampusHub?'}

            <button type="button" onClick={changeForm}>
              {registering ? ' Sign in' : ' Create account'}
            </button>
          </div>

          <Link className="back-home" to="/">
            ← Back to home
          </Link>

          <small className="login-prototype-note">
            CampusHub · Student Career Portal
          </small>
        </div>
      </section>
    </main>
  )
}
