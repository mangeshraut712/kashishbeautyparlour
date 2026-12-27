'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Download, X, Smartphone, Sparkles } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { withBasePath } from '@/lib/site'

/**
 * PWA Install Prompt - Full implementation
 * Shows install prompt for adding app to home screen
 */

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function recentlyDismissed() {
    try {
        const dismissed = localStorage.getItem('pwaPromptDismissed')
        return dismissed !== null && Date.now() - Date.parse(dismissed) < 7 * 24 * 60 * 60 * 1000
    } catch {
        // Skip this optional offer when a previous dismissal cannot be checked.
        return true
    }
}

export default function PWAInstallPrompt() {
    const t = useTranslations('Marketing.PWA')
    const deferredPrompt = useRef<BeforeInstallPromptEvent | null>(null)
    const [showPrompt, setShowPrompt] = useState(false)

    useEffect(() => {
        // Register Service Worker
        if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
                navigator.serviceWorker.register(withBasePath('/sw.js')).then((registration) => {
                    console.log('SW registered: ', registration);
                }).catch((registrationError) => {
                    console.log('SW registration failed: ', registrationError);
                });
            });
        }

        if (window.matchMedia('(display-mode: standalone)').matches || recentlyDismissed()) return

        let timer: number | undefined
        const handler = (event: Event) => {
            event.preventDefault()
            timer = window.setTimeout(() => {
                if (recentlyDismissed()) return
                deferredPrompt.current = event as BeforeInstallPromptEvent
                setShowPrompt(true)
            }, 30000)
        }

        const stopOffer = () => {
            window.clearTimeout(timer)
            window.removeEventListener('beforeinstallprompt', handler)
            deferredPrompt.current = null
        }
        const hideOffer = () => {
            stopOffer()
            setShowPrompt(false)
        }
        const onStorage = (event: StorageEvent) => {
            if (event.key === 'pwaPromptDismissed' && recentlyDismissed()) hideOffer()
        }
        window.addEventListener('beforeinstallprompt', handler, { once: true })
        window.addEventListener('appinstalled', hideOffer)
        window.addEventListener('storage', onStorage)
        return () => {
            stopOffer()
            window.removeEventListener('appinstalled', hideOffer)
            window.removeEventListener('storage', onStorage)
        }
    }, [])

    const handleInstall = async () => {
        const request = deferredPrompt.current
        if (!request) return

        // The browser permits only one prompt per event, even if it rejects.
        deferredPrompt.current = null
        setShowPrompt(false)
        try {
            await request.prompt()
        } catch {
            // The browser declined the request. There is no reusable offer.
        }
    }

    const handleDismiss = () => {
        setShowPrompt(false)
        deferredPrompt.current = null
        try {
            localStorage.setItem('pwaPromptDismissed', new Date().toISOString())
        } catch {
            // The offer timer already fired and the once listener was consumed.
        }
    }

    if (!showPrompt) return null

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: 100 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 100 }}
                className="fixed bottom-28 right-4 w-[calc(100%-2rem)] max-w-sm md:right-6 md:w-96 z-40"
            >
                <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
                    <div className="bg-gradient-to-r from-primary to-accent p-4 text-white">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                                    <Smartphone className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold">{t('title')}</h3>
                                    <p className="text-xs opacity-80">{t('subtitle')}</p>
                                </div>
                            </div>
                            <button
                                onClick={handleDismiss}
                                className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition"
                                aria-label={t('close')}
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    <div className="p-4">
                        <ul className="space-y-2 mb-4 text-sm text-gray-600">
                            {[1, 2, 3].map((i) => (
                                <li key={i} className="flex items-center gap-2">
                                    <Sparkles className="w-4 h-4 text-primary" />
                                    {t(`feature${i}`)}
                                </li>
                            ))}
                        </ul>

                        <button
                            onClick={handleInstall}
                            className="w-full py-3 gold-gradient text-black font-bold rounded-xl flex items-center justify-center gap-2 transition hover:shadow-lg"
                        >
                            <Download className="w-5 h-5" />
                            {t('installButton')}
                        </button>
                    </div>
                </div>
            </motion.div>
        </AnimatePresence>
    )
}
