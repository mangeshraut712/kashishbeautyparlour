'use client';

import { useState, useEffect } from 'react';
import { useLocale } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import { withBasePath } from '@/lib/site';
import { Globe } from 'lucide-react';

export default function LanguageSwitcher() {
    const locale = useLocale();
    const router = useRouter();
    const pathname = usePathname();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleLanguageChange = (newLocale: string) => {
        const { search, hash } = window.location;
        // The export copies the English page to / without a locale or router payload.
        if (pathname === '/' || pathname === '') {
            window.location.assign(withBasePath(`/${newLocale}/${search}${hash}`));
            return;
        }
        if (newLocale === locale) return;
        window.dispatchEvent(new CustomEvent('booking:locale', { detail: newLocale }));
        const newPath = pathname.replace(`/${locale}`, `/${newLocale}`);
        router.push(`${newPath}${search}${hash}`);
    };

    const languages = [
        { code: 'en', name: 'EN', label: 'English' },
        { code: 'hi', name: 'हिं', label: 'हिंदी' },
        { code: 'mr', name: 'म', label: 'मराठी' },
    ];

    // Don't render until mounted to avoid hydration issues
    if (!mounted) {
        return (
            <div className="flex items-center gap-1 bg-gray-100/50 backdrop-blur-sm rounded-full p-1 border border-gray-100 opacity-50">
                <div className="hidden sm:block p-1 px-2 text-primary">
                    <Globe className="w-3.5 h-3.5" />
                </div>
                <div className="px-2 py-1.5 text-[11px] font-black rounded-full bg-[#672c33] text-white shadow-sm">
                    EN
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-1 bg-gray-100/50 backdrop-blur-sm rounded-full p-1 border border-gray-100">
            <div className="hidden sm:block p-1 px-2 text-primary">
                <Globe className="w-3.5 h-3.5" />
            </div>
            {languages.map((lang) => (
                <button
                    key={lang.code}
                    lang={lang.code}
                    aria-label={lang.label}
                    aria-pressed={locale === lang.code}
                    onClick={() => handleLanguageChange(lang.code)}
                    className={`px-2 py-1.5 text-[11px] font-black rounded-full transition-all ${locale === lang.code
                        ? 'bg-[#672c33] text-white shadow-sm'
                        : 'text-gray-500 hover:text-gray-900 hover:bg-gray-200/50'
                        }`}
                >
                    {lang.name}
                </button>
            ))}
        </div>
    );
}
