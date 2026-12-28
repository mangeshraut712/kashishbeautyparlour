'use client'

import { useCallback, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react'

/**
 * Before/After Gallery - Critical for building trust in Indian market
 * Shows transformation results with slider comparison
 */

const transformations = [
    {
        id: 1,
        title: 'Complete Bridal Makeover',
        category: 'Bridal Makeup',
        before: '/images/transformations/bridal-1.jpg',
        after: '/images/transformations/bridal-2.jpg',
        description: 'From natural to stunning! Traditional Maharashtrian bridal look with HD makeup, intricate jewelry styling, and flawless finish by Meena Raut.',
        service: 'Premium Bridal Package',
        duration: '4-5 hours',
    },
    {
        id: 2,
        title: 'Engagement Glam Transformation',
        category: 'Party Makeup',
        before: '/images/hairstyles/hair-4.jpg',
        after: '/images/hairstyles/hair-5.jpg',
        description: 'Say hello to glamour! Professional party makeup that brings out your natural beauty with modern techniques and long-lasting finish.',
        service: 'Party Makeup Package',
        duration: '2-3 hours',
    },
    {
        id: 3,
        title: 'Reception Night Look',
        category: 'Bridal Makeup',
        before: '/images/hairstyles/hair-2.jpg',
        after: '/images/hairstyles/hair-3.jpg',
        description: 'Stunning reception transformation! Elegant evening makeup with detailed contouring and luminous skin finish for your special night.',
        service: 'Reception Makeup Package',
        duration: '3 hours',
    },
]

interface TransformationCardProps {
    transformation: typeof transformations[0]
}

function TransformationCard({ transformation }: TransformationCardProps) {
    const [sliderPosition, setSliderPosition] = useState(50)
    const touch = useRef<{ id: number; x: number; y: number; initial: number } | null>(null)
    const backdropPress = useRef(false)
    const dialog = useRef<HTMLDialogElement>(null)
    const t = useTranslations('Comparison')

    // The native slider can move before this card hydrates.
    const syncRange = useCallback((input: HTMLInputElement | null) => {
        if (!input) return
        setSliderPosition(input.valueAsNumber)
        input.dataset.ready = 'true'
    }, [])

    function endTouch(event: React.PointerEvent<HTMLInputElement>) {
        const start = touch.current
        if (!start || start.id !== event.pointerId) return
        // A native range may jump on touch-down before the browser starts scrolling.
        if (event.type === 'pointercancel') setSliderPosition(start.initial)
        touch.current = null
    }

    function outsideDialog(event: React.MouseEvent<HTMLDialogElement>) {
        if (event.target !== event.currentTarget) return false
        const rect = event.currentTarget.getBoundingClientRect()
        return event.clientX < rect.left || event.clientX >= rect.right ||
            event.clientY < rect.top || event.clientY >= rect.bottom
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-[2rem] overflow-hidden shadow-lg border border-gray-100 group"
        >
            {/* Before/After Slider */}
            <div className="relative h-80 select-none overflow-hidden">
                {/* After Image (Background) */}
                <div className="absolute inset-0">
                    <Image
                        src={transformation.after}
                        alt={`${transformation.title} - ${t('after')}`}
                        fill
                        className="object-cover object-top"
                        sizes="(max-width: 768px) 100vw, 50vw"
                    />
                    <div className="absolute top-4 right-4 px-4 py-1.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-xs font-black uppercase tracking-widest rounded-full shadow-lg">
                        ✓ {t('after')}
                    </div>
                </div>

                {/* Before Image (Clipped) */}
                <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
                >
                    <div className="relative w-full h-full">
                        <Image
                            src={transformation.before}
                            alt={`${transformation.title} - ${t('before')}`}
                            fill
                            className="object-cover object-top"
                            sizes="(max-width: 768px) 100vw, 50vw"
                        />
                    </div>
                    <div className="absolute top-4 left-4 px-4 py-1.5 bg-white text-gray-900 text-xs font-black uppercase tracking-widest rounded-full shadow-lg border-2 border-gray-200">
                        {t('before')}
                    </div>
                </div>

                {/* Slider Handle */}
                <div
                    className="absolute top-0 bottom-0 w-1 bg-white shadow-lg z-10"
                    style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
                >
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center">
                        <ChevronLeft className="w-4 h-4 text-gray-600 absolute left-1" />
                        <ChevronRight className="w-4 h-4 text-gray-600 absolute right-1" />
                    </div>
                </div>

                <input
                    ref={syncRange}
                    type="range"
                    min={0}
                    max={100}
                    value={sliderPosition}
                    aria-label={`${t('compare')} · ${transformation.title}`}
                    aria-valuetext={`${t('before')} ${sliderPosition}%, ${t('after')} ${100 - sliderPosition}%`}
                    onChange={(event) => setSliderPosition(event.currentTarget.valueAsNumber)}
                    onPointerDown={(event) => {
                        if (event.pointerType === 'touch' && event.isPrimary) {
                            touch.current = { id: event.pointerId, x: event.clientX, y: event.clientY, initial: sliderPosition }
                        }
                    }}
                    onPointerMove={(event) => {
                        // Some touch browsers only drag a range from its native thumb.
                        const start = touch.current
                        if (!start || start.id !== event.pointerId) return
                        if (Math.abs(event.clientX - start.x) <= Math.abs(event.clientY - start.y)) return
                        const { left, width } = event.currentTarget.getBoundingClientRect()
                        if (width > 0) {
                            const value = Math.round(100 * (event.clientX - left) / width)
                            setSliderPosition(Math.max(0, Math.min(100, value)))
                        }
                    }}
                    onPointerUp={endTouch}
                    onPointerCancel={endTouch}
                    className="peer absolute inset-0 z-20 m-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0"
                />
                <div className="pointer-events-none absolute inset-1 z-30 rounded-xl peer-focus-visible:ring-4 peer-focus-visible:ring-white peer-focus-visible:outline-2 peer-focus-visible:outline-black" />
            </div>

            <button
                type="button"
                aria-haspopup="dialog"
                aria-label={`${t('view')} · ${transformation.title}`}
                className="mx-auto mt-4 block rounded-full border-2 border-primary px-5 py-3 text-sm font-bold text-gray-900"
                onClick={(event) => {
                    event.currentTarget.focus({ preventScroll: true })
                    dialog.current?.showModal()
                }}
            >
                {t('view')}
            </button>
            <dialog
                ref={dialog}
                aria-label={transformation.title}
                className="fixed inset-0 m-auto max-h-[95dvh] w-full max-w-5xl overflow-y-auto overscroll-contain rounded-2xl bg-gray-950 text-white backdrop:bg-black/90"
                onPointerDown={(event) => { backdropPress.current = outsideDialog(event) }}
                onPointerCancel={() => { backdropPress.current = false }}
                onClick={(event) => {
                    if (backdropPress.current && outsideDialog(event)) event.currentTarget.close()
                    backdropPress.current = false
                }}
            >
                <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-gray-950 px-4 py-2">
                    <h3 className="font-bold text-white">{transformation.title}</h3>
                    <button
                        type="button"
                        className="grid size-12 shrink-0 place-items-center rounded-full bg-white/10"
                        aria-label={t('close')}
                        onClick={() => dialog.current?.close()}
                    >
                        <X aria-hidden="true" />
                    </button>
                </div>
                <div className="grid gap-4 p-4 md:grid-cols-2">
                    {(['before', 'after'] as const).map((side) => (
                        <figure key={side} className="relative aspect-[3/4] overflow-hidden rounded-xl">
                            <Image src={transformation[side]} alt={t(side)} fill className="object-cover" sizes="(max-width: 768px) 100vw, 50vw" />
                            <figcaption className="absolute left-4 top-4 rounded-full bg-white px-4 py-2 font-bold text-gray-900">
                                {t(side)}
                            </figcaption>
                        </figure>
                    ))}
                </div>
            </dialog>

            {/* Info */}
            <div className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-primary uppercase tracking-wider bg-white border border-primary/20 px-3 py-1 rounded-full shadow-sm">
                        {transformation.category}
                    </span>
                    <span className="text-xs font-bold text-gray-500">
                        {transformation.duration}
                    </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 leading-tight">
                    {transformation.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                    {transformation.description}
                </p>
                <div className="pt-2 border-t border-gray-100">
                    <p className="text-xs font-bold text-gray-700 uppercase tracking-wider">
                        Service: <span className="text-primary">{transformation.service}</span>
                    </p>
                </div>
            </div>
        </motion.div>
    )
}

export default function BeforeAfterGallery() {
    return (
        <section className="snap-section py-16 bg-white">
            <div className="container mx-auto px-4">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center max-w-3xl mx-auto mb-16"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white border border-primary/20 shadow-sm rounded-full mb-4">
                        <Sparkles className="w-4 h-4 text-primary" />
                        <span className="text-primary font-bold text-xs uppercase tracking-[0.2em]">
                            Real Results
                        </span>
                    </div>
                    <h2 className="text-3xl md:text-5xl font-heading font-bold text-gray-900 mb-4">
                        Before & <span className="gold-text">After</span>
                    </h2>
                    <p className="text-gray-600 text-lg">
                        See the amazing transformations our expert team has achieved
                    </p>
                </motion.div>

                {/* Gallery Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {transformations.map((transformation) => (
                        <TransformationCard
                            key={transformation.id}
                            transformation={transformation}
                        />
                    ))}
                </div>

            </div>
        </section>
    )
}
