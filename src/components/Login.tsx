/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shield, Sparkles, Zap, Building2, Eye, EyeOff, UserPlus, LogIn, AlertCircle, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface LoginProps {
  onLogin: (role: string, email?: string, name?: string) => void;
}

export default function Login({ onLogin }: LoginProps) {
  // Authentication modes: Sign In vs Sign Up
  const [isSignUp, setIsSignUp] = useState(false);

  // Sign In & Sign Up Shared States
  const [username, setUsername] = useState('admin@university.edu');
  const [password, setPassword] = useState('password');
  const [role, setRole] = useState('Facility Manager');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sign Up Specific States
  const [fullName, setFullName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Notification states
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [showDemoAccounts, setShowDemoAccounts] = useState(false);

  const roles = [
    'Facility Manager',
    'Hostel Warden',
    'Electrical Maintenance Team',
    'Sustainability Committee',
    'University Administration'
  ];

  // Helper to toggle between Sign In & Sign Up
  const toggleAuthMode = () => {
    setIsSignUp(!isSignUp);
    setErrorMsg(null);
    setSuccessMsg(null);
    setPassword('');
    setConfirmPassword('');
    // Prefill appropriate defaults for convenience
    if (isSignUp) {
      // Switching to Sign In
      setUsername('admin@university.edu');
      setPassword('password');
    } else {
      // Switching to Sign Up
      setUsername('');
    }
  };

  // Pre-fill fields for a selected demo account
  const handleSelectDemoAccount = (demoEmail: string, demoRole: string) => {
    setIsSignUp(false);
    setErrorMsg(null);
    setSuccessMsg(null);
    setUsername(demoEmail);
    setPassword('password');
    setRole(demoRole);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const emailClean = username.trim().toLowerCase();

    if (isSignUp) {
      // SIGN UP FLOW
      setTimeout(() => {
        const userFullName = fullName.trim();

        if (!userFullName) {
          setErrorMsg('Full Name is required.');
          setIsSubmitting(false);
          return;
        }
        if (!emailClean || !emailClean.includes('@')) {
          setErrorMsg('Please enter a valid campus email address.');
          setIsSubmitting(false);
          return;
        }
        if (password.length < 6) {
          setErrorMsg('Password must be at least 6 characters long.');
          setIsSubmitting(false);
          return;
        }
        if (password !== confirmPassword) {
          setErrorMsg('Passwords do not match.');
          setIsSubmitting(false);
          return;
        }

        // Check if email already conflicts with default admin emails
        const defaults = [
          'admin@university.edu',
          'warden@university.edu',
          'maintenance@university.edu',
          'sustainability@university.edu',
          'dean@university.edu'
        ];
        if (defaults.includes(emailClean)) {
          setErrorMsg('This email address is already associated with a core university profile.');
          setIsSubmitting(false);
          return;
        }

        try {
          const stored = localStorage.getItem('energy_guard_registered_users');
          const users = stored ? JSON.parse(stored) : [];
          
          const exists = users.some((u: any) => u.email.trim().toLowerCase() === emailClean);
          if (exists) {
            setErrorMsg('An account with this email address already exists.');
            setIsSubmitting(false);
            return;
          }

          // Register and save new user
          const newUser = {
            name: userFullName,
            email: emailClean,
            passwordHash: password,
            role: role
          };
          users.push(newUser);
          localStorage.setItem('energy_guard_registered_users', JSON.stringify(users));

          // Toggle back to Sign In with success message
          setIsSubmitting(false);
          setSuccessMsg(`Account registered successfully for ${userFullName}! Please sign in below.`);
          setIsSignUp(false);
          setUsername(emailClean);
          setPassword('');
          setConfirmPassword('');
        } catch (err) {
          console.error('Error saving user registration', err);
          setErrorMsg('Registration failed due to storage restriction.');
          setIsSubmitting(false);
        }
      }, 900);

    } else {
      // SIGN IN FLOW
      setTimeout(() => {
        // 1. Check core admin seed accounts
        const coreDefaults: Record<string, { role: string, name: string }> = {
          'admin@university.edu': { role: 'Facility Manager', name: 'Eng. David K.' },
          'warden@university.edu': { role: 'Hostel Warden', name: 'Warden Joseph M.' },
          'maintenance@university.edu': { role: 'Electrical Maintenance Team', name: 'Chief Mark T.' },
          'sustainability@university.edu': { role: 'Sustainability Committee', name: 'Dr. Sarah Chen' },
          'dean@university.edu': { role: 'University Administration', name: 'Dean Elizabeth R.' }
        };

        if (coreDefaults[emailClean] && password === 'password') {
          setIsSubmitting(false);
          onLogin(coreDefaults[emailClean].role, emailClean, coreDefaults[emailClean].name);
          return;
        }

        // 2. Check registered accounts from localStorage
        try {
          const stored = localStorage.getItem('energy_guard_registered_users');
          if (stored) {
            const users = JSON.parse(stored);
            const found = users.find((u: any) => u.email.trim().toLowerCase() === emailClean);
            if (found && found.passwordHash === password) {
              setIsSubmitting(false);
              onLogin(found.role, found.email, found.name);
              return;
            }
          }
        } catch (err) {
          console.error('Error reading registered users', err);
        }

        setIsSubmitting(false);
        setErrorMsg('Authentication failed. Incorrect email or password. Verify your details or register a new account.');
      }, 800);
    }
  };

  return (
    <div id="login-container" className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-50 font-sans">
      
      {/* Visual Campus Brand Panel - Left Side */}
      <div id="brand-panel" className="hidden lg:flex lg:col-span-7 bg-slate-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        {/* Background Decorative Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30" />
        
        {/* Header */}
        <div className="z-10 flex items-center gap-3">
          <div className="p-2.5 bg-sky-500/15 border border-sky-400/30 rounded-xl text-sky-400">
            <Zap className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl tracking-wide text-white">
              ENERGY GUARD
            </h1>
            <p className="text-[10px] text-sky-400 tracking-widest uppercase font-mono">
              UNICON Analytics Engine
            </p>
          </div>
        </div>

        {/* Animated Connected Smart Campus Network Illustration */}
        <div className="z-10 my-auto py-12 flex flex-col items-center">
          <div className="relative w-full max-w-[450px] aspect-square flex items-center justify-center">
            
            {/* Pulsing Energy Waves */}
            <div className="absolute w-[280px] h-[280px] bg-emerald-500/10 rounded-full animate-ping [animation-duration:3s]" />
            <div className="absolute w-[360px] h-[360px] bg-sky-500/5 rounded-full animate-ping [animation-duration:5s]" />

            {/* Simulated Campus Grid Connections (SVG drawing) */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 400">
              <defs>
                <linearGradient id="glowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#0284c7" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.8" />
                </linearGradient>
              </defs>
              {/* Connection lines from buildings to central node */}
              <line x1="200" y1="200" x2="100" y2="100" stroke="url(#glowGrad)" strokeWidth="2" strokeDasharray="5,5" className="animate-[dash_10s_linear_infinite]" />
              <line x1="200" y1="200" x2="300" y2="100" stroke="url(#glowGrad)" strokeWidth="2" strokeDasharray="5,5" />
              <line x1="200" y1="200" x2="310" y2="280" stroke="url(#glowGrad)" strokeWidth="2" strokeDasharray="5,5" />
              <line x1="200" y1="200" x2="90" y2="270" stroke="url(#glowGrad)" strokeWidth="2" strokeDasharray="5,5" />
              <line x1="200" y1="200" x2="200" y2="330" stroke="url(#glowGrad)" strokeWidth="2" strokeDasharray="5,5" />
              <line x1="200" y1="200" x2="200" y2="60" stroke="url(#glowGrad)" strokeWidth="2" strokeDasharray="5,5" />
            </svg>

            {/* Central Intelligence Core */}
            <div className="absolute w-24 h-24 bg-gradient-to-tr from-sky-600 to-emerald-500 rounded-2xl flex items-center justify-center shadow-[0_0_40px_rgba(2,132,199,0.5)] border border-white/20 z-20">
              <Zap className="h-10 w-10 text-white animate-bounce" />
            </div>

            {/* Surrounding Connected Node Buildings */}
            <div className="absolute top-[30px] left-[170px] bg-slate-800/90 border border-sky-400/40 p-2.5 rounded-lg flex flex-col items-center gap-1 shadow-lg text-center w-[70px]">
              <Building2 className="h-4 w-4 text-sky-400" />
              <span className="text-[9px] font-mono tracking-tight">Admin</span>
            </div>

            <div className="absolute top-[80px] left-[60px] bg-slate-800/90 border border-sky-400/40 p-2.5 rounded-lg flex flex-col items-center gap-1 shadow-lg text-center w-[70px]">
              <Building2 className="h-4 w-4 text-emerald-400" />
              <span className="text-[9px] font-mono tracking-tight">Hostel A</span>
            </div>

            <div className="absolute top-[80px] right-[65px] bg-slate-800/90 border border-red-400/50 p-2.5 rounded-lg flex flex-col items-center gap-1 shadow-lg text-center w-[70px]">
              <Building2 className="h-4 w-4 text-red-400" />
              <span className="text-[9px] font-mono tracking-tight">Hostel B</span>
            </div>

            <div className="absolute bottom-[90px] left-[50px] bg-slate-800/90 border border-sky-400/40 p-2.5 rounded-lg flex flex-col items-center gap-1 shadow-lg text-center w-[70px]">
              <Building2 className="h-4 w-4 text-sky-400" />
              <span className="text-[9px] font-mono tracking-tight">Library</span>
            </div>

            <div className="absolute bottom-[90px] right-[55px] bg-slate-800/90 border border-sky-400/40 p-2.5 rounded-lg flex flex-col items-center gap-1 shadow-lg text-center w-[70px]">
              <Building2 className="h-4 w-4 text-sky-400" />
              <span className="text-[9px] font-mono tracking-tight">Labs</span>
            </div>

            <div className="absolute bottom-[20px] left-[165px] bg-slate-800/90 border border-sky-400/40 p-2.5 rounded-lg flex flex-col items-center gap-1 shadow-lg text-center w-[80px]">
              <Building2 className="h-4 w-4 text-emerald-400" />
              <span className="text-[9px] font-mono tracking-tight">Cafeteria</span>
            </div>
          </div>

          <div className="mt-6 text-center max-w-[380px]">
            <h2 className="text-lg font-display font-medium text-white mb-2">
              Transforming Campus Energy Data
            </h2>
            <p className="text-slate-400 text-xs leading-relaxed">
              Consolidating historical records, predicting hourly trends, and highlighting critical grid anomalies instantly using the university's official UNICON Dataset.
            </p>
          </div>
        </div>

        {/* Footer info */}
        <div className="z-10 flex items-center justify-between text-xs text-slate-500 font-mono border-t border-slate-800 pt-4">
          <span>Data Source: UNICON Dataset</span>
          <span>v2.4.0</span>
        </div>
      </div>

      {/* Form Panel - Right Side */}
      <div id="form-panel" className="lg:col-span-5 flex flex-col justify-center items-center p-8 lg:p-16 bg-white shadow-2xl relative overflow-y-auto">
        <div className="w-full max-w-[380px] py-6 animate-fade-in">
          
          {/* Logo/Identity for mobile view */}
          <div className="flex lg:hidden items-center gap-2 mb-8">
            <div className="p-2 bg-sky-600 rounded-lg text-white">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg tracking-wide text-slate-950">
                Energy Guard
              </h2>
              <p className="text-[9px] text-sky-600 tracking-wider uppercase font-mono">
                Campus Energy Platform
              </p>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl lg:text-3xl font-display font-bold text-slate-900 tracking-tight">
              {isSignUp ? 'Create New Account' : 'Sign In'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {isSignUp 
                ? 'Join Energy Guard platform with a new administrative profile' 
                : 'AI-Powered Campus Energy Optimization Platform'}
            </p>
          </div>

          {/* Feedback Messages */}
          {errorMsg && (
            <div className="mb-4 p-3.5 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-red-700 animate-pulse">
              <AlertCircle className="h-4.5 w-4.5 text-red-500 shrink-0 mt-0.5" />
              <p className="text-xs leading-normal font-medium">{errorMsg}</p>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl flex items-start gap-2 text-emerald-800">
              <CheckCircle className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
              <p className="text-xs leading-normal font-medium">{successMsg}</p>
            </div>
          )}

          <form onSubmit={handleFormSubmit} className="space-y-4">
            
            {/* Full Name field (Only in Sign Up Mode) */}
            {isSignUp && (
              <div className="animate-fade-in">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all text-slate-800"
                  placeholder="e.g. Prof. Alice Smith"
                />
              </div>
            )}

            {/* Campus Email Address */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Campus Email address
              </label>
              <input
                type="email"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all text-slate-800"
                placeholder="you@university.edu"
              />
            </div>

            {/* Password */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                {!isSignUp && (
                  <a href="#forgot" onClick={(e) => { e.preventDefault(); setErrorMsg("Password reset is managed by campus administrator database.")}} className="text-xs text-sky-600 hover:text-sky-700 font-medium">
                    Forgot?
                  </a>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all text-slate-800"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {isSignUp && (
                <p className="text-[10px] text-slate-400 mt-1">Must be at least 6 characters.</p>
              )}
            </div>

            {/* Confirm Password (Only in Sign Up Mode) */}
            {isSignUp && (
              <div className="animate-fade-in">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all text-slate-800"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 focus:outline-none"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            {/* Operational Role Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                {isSignUp ? 'Target Operational Role' : 'Operational Role'}
              </label>
              <div className="relative">
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all appearance-none text-slate-800 font-medium"
                >
                  {roles.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute right-4 top-3.5 text-slate-500">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
              <p className="text-[10px] text-slate-400 mt-1.5 leading-relaxed">
                Selecting a role updates the visual focus and prioritized KPIs based on your administrative requirements.
              </p>
            </div>

            {/* Remember Me checkbox (Only in Sign In Mode) */}
            {!isSignUp && (
              <div className="flex items-center py-1">
                <input
                  id="remember_me"
                  type="checkbox"
                  defaultChecked
                  className="h-4 w-4 text-sky-600 border-slate-300 rounded focus:ring-sky-500"
                />
                <label htmlFor="remember_me" className="ml-2 text-xs text-slate-600 select-none">
                  Remember this workstation for 30 days
                </label>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-semibold tracking-wide shadow-lg focus:outline-none transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-80"
            >
              {isSubmitting ? (
                <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {isSignUp ? <UserPlus className="h-4 w-4" /> : <Shield className="h-4 w-4" />}
                  <span>{isSignUp ? 'Register Profile' : 'Authenticate Session'}</span>
                </>
              )}
            </button>
          </form>

          {/* Toggle authentication modes */}
          <div className="mt-5 text-center text-xs">
            {isSignUp ? (
              <p className="text-slate-500">
                Already have an account?{' '}
                <button 
                  onClick={toggleAuthMode}
                  className="text-sky-600 hover:text-sky-700 font-bold hover:underline cursor-pointer focus:outline-none"
                >
                  Log in for already created accounts
                </button>
              </p>
            ) : (
              <p className="text-slate-500">
                Don't have an account?{' '}
                <button 
                  onClick={toggleAuthMode}
                  className="text-sky-600 hover:text-sky-700 font-bold hover:underline cursor-pointer focus:outline-none"
                >
                  Create new account
                </button>
              </p>
            )}
          </div>

          {/* Pre-configured Demo Accounts Panel (Only in Sign In Mode for convenience) */}
          {!isSignUp && (
            <div className="mt-5 p-3 bg-slate-50 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setShowDemoAccounts(!showDemoAccounts)}
                className="w-full flex items-center justify-between text-xs font-bold text-slate-600 hover:text-slate-800 focus:outline-none cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  Pre-Configured Administrative Access
                </span>
                <span className="text-[10px] text-slate-400">{showDemoAccounts ? 'Collapse ▲' : 'Expand ▼'}</span>
              </button>
              
              {showDemoAccounts && (
                <div className="mt-2.5 space-y-1.5 text-[11px] text-slate-500 border-t border-slate-200/60 pt-2 font-mono">
                  <p className="text-[10px] text-slate-400 font-sans mb-1.5">
                    Click any core profile to automatically load credentials (pass: password):
                  </p>
                  {[
                    { label: 'Facility Manager', email: 'admin@university.edu' },
                    { label: 'Hostel Warden', email: 'warden@university.edu' },
                    { label: 'Maintenance Team', email: 'maintenance@university.edu' },
                    { label: 'Sustainability Com.', email: 'sustainability@university.edu' },
                    { label: 'University Admin', email: 'dean@university.edu' }
                  ].map((demo) => (
                    <button
                      key={demo.email}
                      type="button"
                      onClick={() => handleSelectDemoAccount(demo.email, demo.label === 'University Admin' ? 'University Administration' : demo.label === 'Maintenance Team' ? 'Electrical Maintenance Team' : demo.label === 'Sustainability Com.' ? 'Sustainability Committee' : demo.label)}
                      className="w-full text-left p-1.5 hover:bg-white rounded border border-transparent hover:border-slate-200/50 flex justify-between items-center group transition-all text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      <span>{demo.label}</span>
                      <span className="text-[10px] text-sky-600 group-hover:underline font-mono">{demo.email}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Quick Note about UNICON */}
          <div className="mt-6 p-3.5 bg-sky-50 border border-sky-100 rounded-xl flex items-start gap-2.5">
            <Sparkles className="h-4.5 w-4.5 text-sky-500 shrink-0 mt-0.5" />
            <div>
              <span className="block text-[11px] font-bold text-sky-950">
                Authorized Workspace
              </span>
              <p className="text-[10px] text-sky-800 leading-normal mt-0.5">
                This platform is backed by the UNICON University Campus Energy Dataset. Access is monitored and aligned with university eco-sustainability mandates.
              </p>
            </div>
          </div>

          <div className="mt-6 text-center">
            <p className="text-[11px] text-slate-400 font-mono">
              Designed for Google AI Studio Web Application Challenge
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
