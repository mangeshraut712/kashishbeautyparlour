'use client';

import { Link } from '@/i18n/routing'
import Image from 'next/image'
import { Clock, Sparkles, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { services, serviceCategories } from '@/lib/data/services'
import ShareButtons from '@/components/social/ShareButtons'
import { useLocale, useTranslations } from 'next-intl'
import { withBasePath } from '@/lib/site'

function searchText(value: string) {
  // Fold accents on Latin letters only. Hindi and Marathi vowel signs carry meaning.
  return value.toLowerCase().normalize('NFD')
    .replace(/([a-z])[\u0300-\u036f]+/g, '$1')
    .replace(/’/g, "'")
    .replace(/[‐‑]/g, '-')
    .normalize('NFC')
}

export default function ServicesPage() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const t = useTranslations('Services')
  const tCommon = useTranslations('Common')
  const locale = useLocale()

  const [query, setQuery] = useState('')
  const [budget, setBudget] = useState('')
  const categoryMap: Record<string, string> = {
    'All': t('categories.all'),
    'Bridal & Events': t('categories.bridal'),
    'Hair Care': t('categories.hair'),
    'Facial & Skin': t('categories.skin'),
    'Makeup': t('categories.makeup'),
    'Spa & Wellness': t('categories.spa'),
    'Combo Packages': t('categories.combo'),
    'Nails': t('categories.nails'),
    'Waxing & Threading': t('categories.waxing'),
  }
  const getCategoryTranslation = (category: string) => categoryMap[category] || category

  const terms = searchText(query.trim()).split(/\s+/)
  const filteredServices = services.filter(service => {
    if (selectedCategory !== 'All' && service.category !== selectedCategory) return false
    if (budget && Number(service.price.replace(/[^0-9]/g, '')) > Number(budget)) return false
    const searchable = searchText([
      service.name, service.description, service.category, getCategoryTranslation(service.category),
      ...(service.features || []),
    ].join(' '))
    const plain = searchable.replace(/([a-z])'(?=[a-z])/g, '$1')
    return terms.every(term => searchable.includes(term) || plain.includes(term))
  })

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.01 }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0 }
  }

  return (
    <div className="min-h-screen bg-white">
      <section className="bg-[#fdf7ef] pt-28 pb-10 text-center">
        <div className="container mx-auto px-5">
          <p className="mb-4 text-xs font-semibold tracking-[.16em] text-[#805126] uppercase">
            {t('pageTagline')}
          </p>
          <h1 className="text-4xl font-medium text-[#41211f] sm:text-6xl">{t('pageTitle')}</h1>
          <p className="mt-4 text-[#654f4a]">{t('pageDescription')}</p>
          <Link href="/contact#booking" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#672c33] px-6 py-3 text-sm font-semibold text-white">
            <Sparkles size={16} />{tCommon('bookNow')}
          </Link>
        </div>
      </section>

      <section className="py-10 bg-white">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-6 grid max-w-3xl gap-3 sm:grid-cols-[2fr_1fr]">
            <input type="search" aria-label={t('search')} placeholder={t('search')}
              className="min-w-0 rounded-xl border border-[#cfbdaf] p-3 text-base text-gray-900"
              value={query} onChange={event => setQuery(event.target.value)} />
            <select aria-label={t('budget')} className="rounded-xl border border-[#cfbdaf] bg-white p-3 text-base text-gray-900"
              value={budget} onChange={event => setBudget(event.target.value)}>
              <option value="">{t('anyBudget')}</option>
              {[500,1000,2000,5000,15000].map(price => <option value={price} key={price}>
                {t('budget')} ₹{price.toLocaleString('en-IN')}
              </option>)}
            </select>
          </div>
          {/* Category Filter */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-wrap justify-center gap-2 mb-6"
          >
            {serviceCategories.map((category) => (
              <button
                key={category}
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full border px-4 py-2.5 text-sm font-medium transition ${selectedCategory === category
                  ? 'border-[#672c33] bg-[#672c33] text-white'
                  : 'border-[#d9cabb] bg-white text-gray-700 hover:bg-[#fdf7ef]'
                }`}
              >
                {getCategoryTranslation(category)}
              </button>
            ))}
          </motion.div>

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-sm text-gray-700">
            <p role="status">{filteredServices.length ? t('count', { count: filteredServices.length }) : t('empty')}</p>
            <button type="button" className="py-2 font-semibold text-[#672c33] underline"
              onClick={() => { setBudget(''); setQuery(''); setSelectedCategory('All') }}>
              {t('reset')}
            </button>
          </div>
          {/* Services Grid */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {filteredServices.map((service) => (
              <motion.div
                key={service.id}
                variants={itemVariants}
                id={service.id}
                className="group bg-white rounded-[2rem] overflow-hidden shadow-[0_10px_40px_rgba(0,0,0,0.05)] border border-gray-100 hover:shadow-[0_20px_60px_rgba(212,175,55,0.1)] hover:border-primary/20 transition-all duration-500 h-full flex flex-col"
              >
                {/* Image */}
                <div className="relative h-64 overflow-hidden">
                  <Image
                    src={service.image}
                    alt={service.name}
                    fill
                    className="object-cover group-hover:scale-110 transition-transform duration-700"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-[10px] font-bold uppercase tracking-widest text-primary border border-primary/20">
                    {getCategoryTranslation(service.category)}
                  </div>
                </div>

                {/* Content */}
                <div className="p-8 flex flex-col flex-grow">
                  <h3 className="text-xl font-heading font-bold text-gray-900 mb-3">
                    {service.name}
                  </h3>
                  <p className="text-gray-600 text-sm mb-6 line-clamp-2 font-medium leading-relaxed">
                    {service.description}
                  </p>

                  <div className="flex items-center justify-between mb-6 pb-6 border-b border-gray-100">
                    <div>
                      <div className="text-2xl font-bold text-[#805126]">
                        {service.price}
                      </div>
                      <div className="flex items-center gap-2 text-gray-500 text-xs font-medium mt-1">
                        <Clock className="w-3.5 h-3.5" />
                        {service.duration}
                      </div>
                    </div>
                  </div>

                  {/* Features */}
                  <div className="mb-6 flex-grow">
                    <h4 className="font-bold text-gray-900 text-xs uppercase tracking-widest mb-3">{tCommon('includes')}:</h4>
                    <ul className="space-y-2">
                      {service.features?.map((feature, index) => (
                        <li key={index} className="flex items-center gap-3 text-sm text-gray-600 font-medium">
                          <div className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0"></div>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col gap-4 items-center">
                    <Link
                      href={`/contact?service=${service.id}#booking`}
                      className="w-full bg-[#672c33] text-white py-4 rounded-xl font-bold transition-all duration-500 flex items-center justify-center gap-2 group-hover:shadow-lg group-hover:shadow-primary/20"
                    >
                      {tCommon('bookNow')}
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                    <ShareButtons
                      title={service.name}
                      description={service.description}
                      url={withBasePath(`/${locale}/services#${service.id}`)}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-white relative overflow-hidden border-t border-gray-100">
        <div className="absolute inset-0 pointer-events-none" />

        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-heading font-bold mb-6 text-gray-900">
              {t('readyToTransform')} <span className="gold-text">{t('yourLook')}</span>
            </h2>
            <p className="text-lg mb-10 max-w-2xl mx-auto text-gray-600 font-medium">
              {t('ctaDescription')}
            </p>
            <Link
              href="/contact#booking"
              className="group inline-flex items-center gap-3 px-10 py-5 gold-gradient text-black rounded-full font-bold transition-all duration-500 transform hover:scale-105 shadow-2xl overflow-hidden"
            >
              <span className="relative z-10">{tCommon('bookAppointment')}</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
