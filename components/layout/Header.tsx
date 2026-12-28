'use client'

import { Link, usePathname } from '@/i18n/routing'
import Image from 'next/image'
import { useState, useEffect, useRef } from 'react'
import { Menu, X, Phone, ChevronRight, Sparkles } from 'lucide-react'
import { BUSINESS_INFO } from '@/lib/constants'
import { isNavActive } from '@/lib/nav'
import { motion } from 'framer-motion'
import LanguageSwitcher from './LanguageSwitcher'
import { useTranslations } from 'next-intl'

// Navigation links config (hrefs only - names come from translations)
const NAV_HREFS = [
  { key: 'home', href: '/' },
  { key: 'about', href: '/about' },
  { key: 'services', href: '/services' },
  { key: 'bridal', href: '/bridal' },
  { key: 'gallery', href: '/gallery' },
  { key: 'training', href: '/training' },
  { key: 'contact', href: '/contact' },
]

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [mounted, setMounted] = useState(false)
  const desktopHomeRef = useRef<HTMLAnchorElement>(null)
  const menuToggleRef = useRef<HTMLButtonElement>(null)
  const menuCloseButtonRef = useRef<HTMLButtonElement>(null)
  const menuPanelRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const t = useTranslations('Nav')
  const tCommon = useTranslations('Common')

  useEffect(() => {
    setMounted(true)
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    // Initial check
    handleScroll()
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!isMenuOpen) return

    menuCloseButtonRef.current?.focus()
    const desktop = window.matchMedia('(min-width: 80rem)')
    const dismiss = () => {
      const active = document.activeElement
      const hidingToggle = desktop.matches && active === menuToggleRef.current
      if (active === document.body || hidingToggle || menuPanelRef.current?.contains(active)) {
        const target = desktop.matches ? desktopHomeRef : menuToggleRef
        target.current?.focus({ preventScroll: true })
      }
      setIsMenuOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        dismiss()
        return
      }

      if (event.key === 'Tab') {
        const focusableElements = Array.from(
          menuPanelRef.current?.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ) ?? [],
        )
        const firstFocusable = focusableElements[0]
        const lastFocusable = focusableElements.at(-1)

        if (!firstFocusable || !lastFocusable) {
          event.preventDefault()
          return
        }

        if (!menuPanelRef.current?.contains(document.activeElement)) {
          event.preventDefault()
          const focusTarget = event.shiftKey ? lastFocusable : firstFocusable
          focusTarget.focus()
          return
        }

        if (event.shiftKey && document.activeElement === firstFocusable) {
          event.preventDefault()
          lastFocusable.focus()
        } else if (!event.shiftKey && document.activeElement === lastFocusable) {
          event.preventDefault()
          firstFocusable.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('popstate', dismiss)
    desktop.addEventListener('change', dismiss)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('popstate', dismiss)
      desktop.removeEventListener('change', dismiss)
    }
  }, [isMenuOpen])

  const closeMenu = () => {
    menuToggleRef.current?.focus({ preventScroll: true })
    setIsMenuOpen(false)
  }

  // Prevent rendering dynamic path-dependent content until mounted
  const currentPath = mounted ? pathname : ''

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled
          ? 'py-2'
          : 'py-3 md:py-4'
          }`}
      >
        {/* Background - Glassmorphism */}
        <div
          className={`absolute inset-0 transition-all duration-500 ${isScrolled
            ? 'bg-white/90 backdrop-blur-xl border-b border-gray-100 shadow-sm'
            : 'bg-white border-b border-transparent'
            }`}
        />

        <div className="container mx-auto px-4 relative z-10">
          <nav
            className="flex items-center justify-between gap-2"
            onBlur={(event) => {
              // A breakpoint can hide the focused control even with the menu closed.
              // Leave normal Tab movement and deliberate blur on visible controls alone.
              if (event.relatedTarget || event.target.getClientRects().length) return
              const next = event.target === menuToggleRef.current ? desktopHomeRef : menuToggleRef
              next.current?.focus({ preventScroll: true })
            }}
          >
            {/* Logo */}
            <Link href="/" className="group flex items-center gap-1 sm:gap-3">
              <div className="relative flex-shrink-0">
                <div className="absolute -inset-2 rounded-full bg-primary/20 blur-lg opacity-0 group-hover:opacity-100 transition-all duration-500" />
                <Image
                  src="/icon.png"
                  alt="Kashish Beauty Parlour And Training Center"
                  width={52}
                  height={52}
                  className={`relative transition-all duration-500 group-hover:scale-110 ${isScrolled ? 'h-10 md:h-11 w-auto' : 'h-11 md:h-12 w-auto'}`}
                  priority
                />
              </div>
              <div className="flex flex-col">
                <span className="text-lg md:text-xl font-heading font-bold leading-none tracking-tight text-gray-900 transition-colors duration-500">
                  Kashish
                </span>
                <span className="hidden min-[410px]:block max-w-[180px] text-[8px] md:text-[9px] uppercase tracking-[0.2em] font-bold text-primary transition-colors duration-500">
                  Beauty Parlour And Training Center
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden xl:flex items-center rounded-full px-2 py-1.5 bg-gray-50/80 backdrop-blur-md border border-gray-100 transition-all duration-500">
              {NAV_HREFS.map((link) => {
                const isActive = isNavActive(currentPath, link.href)
                return (
                  <Link
                    key={link.href}
                    ref={link.key === 'home' ? desktopHomeRef : undefined}
                    href={link.href}
                    className={`relative px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.15em] rounded-full transition-all duration-300 ${isActive
                      ? 'text-[#672c33] bg-[#f6e8db] shadow-sm'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200/50'
                      }`}
                  >
                    {t(link.key)}
                  </Link>
                )
              })}
            </div>

            {/* Desktop Right Actions */}
            <div className="hidden xl:flex items-center gap-3">
              <LanguageSwitcher />
              <Link
                href="/contact#booking"
                className="group relative px-5 py-3 rounded-full font-bold text-xs uppercase tracking-widest overflow-hidden shadow-lg shadow-primary/10 hover:shadow-primary/20 transition-all"
              >
                <div className="absolute inset-0 gold-gradient transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <span className="relative text-black flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  {tCommon('bookAppointment')}
                </span>
              </Link>
            </div>

            {/* Mobile Actions */}
            <div className="xl:hidden flex shrink-0 items-center gap-1">
              <div className="mr-1">
                <LanguageSwitcher />
              </div>
              <button
                ref={menuToggleRef}
                onClick={() => isMenuOpen ? closeMenu() : setIsMenuOpen(true)}
                className="shrink-0 p-2 rounded-xl text-gray-700 hover:bg-gray-100 transition-all duration-300"
                aria-label="Toggle menu"
                aria-expanded={isMenuOpen}
                aria-controls="mobile-navigation"
              >
                <motion.div
                  animate={{ rotate: isMenuOpen ? 90 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </motion.div>
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile Navigation Overlay */}
      <div>
        {isMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={closeMenu}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 xl:hidden"
            />

            {/* Menu Panel */}
            <motion.div
              ref={menuPanelRef}
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 w-[85%] max-w-sm bg-white z-[60] xl:hidden shadow-2xl border-l border-gray-100"
              id="mobile-navigation"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
            >
              <div className="flex flex-col h-full">
                {/* Menu Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <Image
                      src="/icon.png"
                      alt="Kashish"
                      width={40}
                      height={40}
                      className="h-10 w-auto"
                    />
                    <div>
                      <p className="font-heading font-bold text-gray-900 leading-none">Kashish</p>
                      <p className="text-[9px] uppercase tracking-widest text-primary font-bold mt-1">Beauty Parlour And Training Center</p>
                    </div>
                  </div>
                  <button
                    ref={menuCloseButtonRef}
                    onClick={closeMenu}
                    className="p-2 rounded-xl bg-gray-50 text-gray-600 hover:bg-gray-100 transition-colors"
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Menu Links */}
                <div className="flex-1 overflow-y-auto p-6">
                  <ul className="space-y-3">
                    {NAV_HREFS.map((link, index) => {
                      const isActive = isNavActive(currentPath, link.href)
                      return (
                        <motion.li
                          key={link.href}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          <Link
                            href={link.href}
                            onClick={closeMenu}
                            className={`flex items-center justify-between p-4 rounded-2xl font-bold transition-all ${isActive
                              ? 'bg-primary text-black shadow-lg shadow-primary/20'
                              : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                              }`}
                          >
                            <span>{t(link.key)}</span>
                            <ChevronRight className={`w-4 h-4 ${isActive ? 'text-black/60' : 'text-gray-400'}`} />
                          </Link>
                        </motion.li>
                      )
                    })}
                  </ul>
                  <button className="mt-4 w-full rounded-lg border border-gray-200 p-3 text-sm text-gray-700 lg:hidden" type="button"
                    onClick={() => { closeMenu(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
                    ↑ {tCommon('backToTop')}
                  </button>
                </div>

                {/* Menu Footer */}
                <div className="p-6 border-t border-gray-100 space-y-3">
                  <Link
                    href="/contact#booking"
                    onClick={closeMenu}
                    className="flex items-center justify-center gap-2 w-full gold-gradient text-black px-6 py-4 rounded-2xl font-bold text-sm uppercase tracking-wider shadow-lg shadow-primary/20"
                  >
                    <Sparkles className="w-4 h-4" />
                    {tCommon('bookAppointment')}
                  </Link>
                  <a
                    href={`tel:${BUSINESS_INFO.contact.phone}`}
                    className="flex items-center justify-center gap-3 w-full bg-gray-50 text-gray-700 px-6 py-4 rounded-2xl font-bold hover:bg-gray-100 transition-colors"
                  >
                    <Phone className="w-4 h-4 text-primary" />
                    +91 {BUSINESS_INFO.contact.phone}
                  </a>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </div>
    </>
  )
}
