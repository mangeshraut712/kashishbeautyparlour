'use client'

import { useState } from 'react'
import { Link } from '@/i18n/routing'
import Image from 'next/image'
import { ArrowLeft, ArrowRight, ArrowUpRight, Clock, MapPin, Phone } from 'lucide-react'
import { heroContent } from '@/lib/data/home'
import { services } from '@/lib/data/services'
import { BUSINESS_STATS, BUSINESS_INFO } from '@/lib/constants'
import { useLocale, useTranslations } from 'next-intl'

const featured = ['bridal-makeup-premium', 'engagement-look', 'haircut-styling', 'gold-facial']
    .flatMap(id => services.filter(service => service.id === id))

export default function Hero() {
  const t = useTranslations('Hero')
  const tReviews = useTranslations('ReviewReference')
  const locale = useLocale()
  const [index, setIndex] = useState(0)
  const service = featured.at(index)

  return (
    <section className="bg-[#fdf7ef] pt-[76px] text-[#402522] md:pt-[90px]">
      <div className="mx-auto grid max-w-[1328px] items-center gap-9 px-5 py-8 sm:px-10 lg:grid-cols-[1fr_1fr] lg:gap-14 lg:py-14">
        <div className="text-center lg:text-left">
          <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[.18em] text-[#82552b] lg:justify-start">
            <MapPin size={16} aria-hidden /> Thergaon, Pune
          </div>
          <h1 className="mt-5 text-[clamp(2.7rem,6.2vw,5.55rem)] leading-[1.09] font-medium tracking-[-.05em] text-[#41211f]">
            {locale === 'en' ? <>Where <em className="text-[#9a572b]">Beauty</em><br /> Meets Artistry</> : t('title')}
          </h1>
          <p className="mx-auto mt-5 max-w-[510px] text-[15px] leading-relaxed text-[#654f4a] sm:text-lg lg:mx-0">{t('description')}</p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-5 sm:gap-7 lg:justify-start">
            <Link href="/contact#booking" className="inline-flex items-center gap-3 rounded-full bg-[#672c33] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#481d23]">
              {t('cta')} <ArrowUpRight size={18} aria-hidden />
            </Link>
            <Link href={heroContent.cta.secondary.href} className="border-b border-[#9a572b] py-2 text-sm font-semibold hover:text-[#9a572b]">
              {t('secondaryCta')}
            </Link>
          </div>
          <div className="mt-8 hidden flex-wrap items-center gap-6 text-sm text-[#634640] lg:flex">
            <span className="flex items-center gap-2"><Clock size={16} aria-hidden />{BUSINESS_INFO.hours.weekdays}</span>
            <a href={`tel:${BUSINESS_INFO.contact.whatsapp}`} className="flex items-center gap-2 hover:underline">
              <Phone size={16} aria-hidden />{BUSINESS_INFO.contact.phone}
            </a>
          </div>
        </div>
        <div className="mx-auto w-full max-w-[590px]">
          {service && (
            <div aria-live="polite">
              <div className="relative aspect-[1.16] overflow-hidden rounded-t-[46%] rounded-b-xl bg-[#ead9c6] lg:aspect-[1.03]">
                <Image src={service.image} alt={service.name} sizes="(max-width: 780px) 90vw, 590px"
                  fill priority className="object-cover object-[center_36%]" />
                <div className="pointer-events-none absolute inset-2 rounded-t-[46%] rounded-b-lg border border-white/65" />
              </div>
              <div className="mt-4 flex items-center gap-3">
                <Link className="group min-w-0 flex-1" href={`/contact?service=${service.id}#booking`}>
                  <span className="flex items-center gap-2 text-base font-semibold group-hover:underline sm:text-lg">
                    {service.name} <ArrowUpRight aria-hidden className="size-4 shrink-0" />
                  </span>
                  <span className="mt-1 block text-sm text-[#735347]">{service.price} · {service.duration}</span>
                </Link>
                <button type="button" className="grid size-11 shrink-0 place-items-center rounded-full border border-[#b99274] hover:bg-white" aria-label={t('previous')}
                  onClick={() => setIndex((index + featured.length - 1) % featured.length)}><ArrowLeft size={18} /></button>
                <button type="button" className="grid size-11 shrink-0 place-items-center rounded-full border border-[#b99274] hover:bg-white" aria-label={t('next')}
                  onClick={() => setIndex((index + 1) % featured.length)}><ArrowRight size={18} /></button>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="border-t border-[#e8dac6] bg-[#f8efdf]">
        <div className="mx-auto flex max-w-[1250px] flex-wrap items-center justify-center gap-x-10 gap-y-4 px-5 py-6 text-sm lg:justify-between">
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs lg:hidden">
            <span>{BUSINESS_INFO.hours.weekdays}</span>
            <a href={`tel:${BUSINESS_INFO.contact.whatsapp}`}>{BUSINESS_INFO.contact.phone}</a>
          </div>
          <span className="hidden text-xs font-semibold uppercase tracking-[.16em] xl:block">{t('tagline')}</span>
          <span><strong className="mr-1 text-xl">{BUSINESS_STATS.totalServices}</strong> {t('stats.servicesLabel')}</span>
          <span><strong className="mr-1 text-xl">{BUSINESS_STATS.yearsOfExperience}</strong> {t('stats.yearsLabel')}</span>
          <a className="inline-flex items-center gap-2 font-semibold hover:underline" href={BUSINESS_INFO.maps.reviews} target="_blank" rel="noopener noreferrer">
            {tReviews('read')} <ArrowUpRight size={16} aria-hidden />
          </a>
        </div>
      </div>
    </section>
  )
}
