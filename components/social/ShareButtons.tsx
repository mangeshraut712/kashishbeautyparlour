'use client'

import { usePathname } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import { Share2, MessageCircle, Facebook, Link2, Check } from 'lucide-react'

/**
 * Share Buttons Component - Full WhatsApp/Social sharing
 * Allows sharing services, pages, and offers via multiple platforms
 */

interface ShareButtonsProps {
    title: string
    description?: string
    url?: string
    image?: string
    variant?: 'inline' | 'floating' | 'modal'
    className?: string
}

export default function ShareButtons({
    title,
    description = '',
    url,
    variant = 'inline',
    className = ''
}: ShareButtonsProps) {
    const pathname = usePathname()
    const copyAttempt = useRef(0)
    const [copyResult, setCopyResult] = useState<{ link: string; success: boolean } | null>(null)
    const [showMenu, setShowMenu] = useState(false)
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    // The floating button survives client navigation, including hash-only changes.
    const currentShareUrl = () => url ? new URL(url, window.location.origin).href : window.location.href

    useEffect(() => {
        if (!copyResult) return
        const clear = () => setCopyResult(null)
        const timer = window.setTimeout(clear, 2000)
        // Booking uses replaceState, which fires neither hashchange nor popstate.
        // Watch only while feedback for the current page is visible.
        let frame: number | undefined
        const checkLink = () => {
            if (window.location.href !== copyResult.link) clear()
            else frame = window.requestAnimationFrame(checkLink)
        }
        if (!url) checkLink()
        return () => {
            window.clearTimeout(timer)
            if (frame !== undefined) window.cancelAnimationFrame(frame)
        }
    }, [copyResult, url])

    useEffect(() => {
        copyAttempt.current++
        setCopyResult(null)
    }, [pathname, url])

    const shareText = `${title}${description ? ` - ${description}` : ''}`

    const handleWhatsAppShare = () => {
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n\n${currentShareUrl()}`)}`
        window.open(whatsappUrl, '_blank')
    }

    const handleFacebookShare = () => {
        const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentShareUrl())}&quote=${encodeURIComponent(shareText)}`
        window.open(fbUrl, '_blank', 'width=600,height=400')
    }

    const handleCopyLink = async () => {
        const link = currentShareUrl()
        const attempt = ++copyAttempt.current
        setCopyResult(null)
        let success = false
        try {
            await navigator.clipboard.writeText(link)
            success = true
        } catch {
            // Clipboard access can be unavailable or denied.
        }
        if (attempt === copyAttempt.current && link === currentShareUrl()) {
            setCopyResult({ link, success })
        }
    }

    const handleNativeShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title,
                    text: description,
                    url: currentShareUrl(),
                })
            } catch {
                setShowMenu(true)
            }
        } else {
            setShowMenu(!showMenu)
        }
    }

    // Don't render until mounted to avoid hydration issues
    if (!mounted) return null

    const result = copyResult?.link === currentShareUrl() ? copyResult : null
    const copied = result?.success
    const feedback = result ? (copied ? 'Copied!' : 'Could not copy link.') : ''

    if (variant === 'floating') {
        return (
            <div className={`fixed bottom-[calc(10px+env(safe-area-inset-bottom))] left-1 lg:bottom-6 lg:left-6 z-[41] ${className}`}>
                <button
                    onClick={handleNativeShare}
                    className="w-11 h-11 lg:w-14 lg:h-14 bg-white text-[#672c33] border border-[#e8dac6] rounded-full shadow-md flex items-center justify-center transition-all hover:scale-110"
                    aria-label="Share"
                >
                    <Share2 className="w-6 h-6" />
                </button>

                <span className="sr-only" role="status">{feedback}</span>
                {showMenu && (
                    <div className="absolute bottom-16 left-0 bg-white rounded-2xl shadow-xl border p-3 space-y-2 min-w-[160px]">
                        <button
                            onClick={handleWhatsAppShare}
                            className="w-full flex items-center gap-3 px-4 py-2 hover:bg-green-50 rounded-xl text-sm font-medium text-gray-700"
                        >
                            <MessageCircle className="w-5 h-5 text-green-500" />
                            WhatsApp
                        </button>
                        <button
                            onClick={handleFacebookShare}
                            className="w-full flex items-center gap-3 px-4 py-2 hover:bg-blue-50 rounded-xl text-sm font-medium text-gray-700"
                        >
                            <Facebook className="w-5 h-5 text-blue-600" />
                            Facebook
                        </button>
                        <button
                            onClick={handleCopyLink}
                            className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 rounded-xl text-sm font-medium text-gray-700"
                        >
                            {copied ? <Check className="w-5 h-5 text-green-500" /> : <Link2 className="w-5 h-5 text-gray-500" />}
                            {feedback || 'Copy Link'}
                        </button>
                    </div>
                )}
            </div>
        )
    }

    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <span className="text-sm text-gray-500 mr-2">Share:</span>
            <span className="sr-only" role="status">{feedback}</span>
            <button
                onClick={handleWhatsAppShare}
                className="w-10 h-10 rounded-full bg-green-500 hover:bg-green-600 text-white flex items-center justify-center transition-colors"
                aria-label="Share on WhatsApp"
            >
                <MessageCircle className="w-5 h-5" />
            </button>
            <button
                onClick={handleFacebookShare}
                className="w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center transition-colors"
                aria-label="Share on Facebook"
            >
                <Facebook className="w-5 h-5" />
            </button>
            <button
                onClick={handleCopyLink}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${copied ? 'bg-green-500 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                    }`}
                aria-label="Copy link"
            >
                {copied ? <Check className="w-5 h-5" /> : <Link2 className="w-5 h-5" />}
            </button>
        </div>
    )
}
