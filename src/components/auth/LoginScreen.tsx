import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { Lock, Mail, Eye, EyeOff, Loader2, ArrowRight, ExternalLink, AlertCircle } from 'lucide-react'

export const LoginScreen: React.FC = () => {
  const { signIn } = useAuth()
  const { theme } = useTheme()
  const [email, setEmail] = useState('contact@marjukamin.com')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      setErrorMsg('Please enter your email and password.')
      return
    }
    setIsLoading(true)
    setErrorMsg(null)
    const res = await signIn(email.trim(), password)
    if (res.error) {
      setErrorMsg(res.error)
    }
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#fcfafa] dark:bg-[#0d0406] text-zinc-950 dark:text-[#fcf8f9]">
      <div className="w-full max-w-md bg-white dark:bg-[#15060b] rounded-3xl border border-zinc-200 dark:border-[#3b111a] p-7 sm:p-8 shadow-xl space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center space-y-3">
          <img
            src={theme === 'dark' ? '/logo_marjukamin_dark.webp' : '/logo_marjukamin_light.webp'}
            alt="Marjuk Amin"
            className="w-14 h-14 rounded-2xl object-cover shadow-md ring-1 ring-black/5 dark:ring-white/10"
          />
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-zinc-950 dark:text-white">
              Marjuk Amin Invoice Studio
            </h1>
            <p className="text-xs text-zinc-500 dark:text-[#a69096] mt-1">
              Private billing workspace. Sign in with your Supabase account to sync across devices.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1.5">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-9 pr-3 py-2.5 text-xs bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-xl text-zinc-950 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-brand-primary font-mono"
                placeholder="contact@marjukamin.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-200 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-9 pr-10 py-2.5 text-xs bg-zinc-50 dark:bg-[#1a060c] border border-zinc-200 dark:border-[#4b1622] rounded-xl text-zinc-950 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-brand-primary"
                placeholder="••••••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-2 p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-white"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 text-xs text-rose-700 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 bg-brand-primary hover:bg-brand-hover disabled:opacity-60 text-white text-xs font-bold rounded-xl shadow-sm shadow-brand-glow transition-all"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <span>Sign In to Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-zinc-100 dark:border-[#3b111a] text-center">
          <a
            href="https://marjukamin.com"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-[#a69096] hover:text-brand-primary dark:hover:text-rose-300 transition-colors"
          >
            <span>Looking for Marjuk Amin? Visit marjukamin.com</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  )
}
