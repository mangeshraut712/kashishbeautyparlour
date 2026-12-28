<p align="center">
  <img src="public/icon.png" alt="Kashish Beauty Parlour" width="120" height="120" style="border-radius: 50%;">
</p>

<h1 align="center">Kashish Beauty Parlour &amp; Training Center</h1>

<p align="center">
  <strong>Premium Beauty Services • AI-Powered Support • Seamless Booking</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.4-black?style=for-the-badge&logo=next.js" alt="Next.js">
  <img src="https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178c6?style=for-the-badge&logo=typescript" alt="TypeScript">
  <img src="https://img.shields.io/badge/Tailwind-4.1-38bdf8?style=for-the-badge&logo=tailwindcss" alt="Tailwind">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Framer_Motion-11-ff0055?style=flat-square&logo=framer" alt="Framer Motion">
  <img src="https://img.shields.io/badge/Google_Gemini-AI-4285f4?style=flat-square&logo=google" alt="Gemini">
  <img src="https://img.shields.io/badge/Razorpay-Payments-528ff0?style=flat-square&logo=razorpay" alt="Razorpay">
  <img src="https://img.shields.io/badge/Firebase-Backend-ffca28?style=flat-square&logo=firebase" alt="Firebase">
</p>

<p align="center">
  <a href="https://mangeshraut712.github.io/kashishbeautyparlour/"><strong>Live site</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/mangeshraut712/kashishbeautyparlour">Source</a>
</p>

---

For men’s haircuts and beard grooming in Pimple Nilakh, visit [The Kohinoor AC Salon](https://kohinoor-hair-salon.pages.dev/). Contact each shop directly for its services and hours.

Follow a service to its appointment form or browse the training pages. Use the documented customer journeys when checking a change.

[Routes](app) · [Translations](i18n) · [Customer tests](docs/CUSTOMER_E2E.md)

## 📋 Overview

**Kashish Beauty Parlour & Training Center** is a multilingual static site for exploring treatments, training and prices. Visitors prepare appointment requests for WhatsApp and confirm availability with the salon.

### 🎯 Key Highlights

- 🤖 **AI Chatbot** - Built-in rule-based smart assistant for 24/7 customer support
- 📅 **Smart Booking** - Prepare an appointment request
- 💳 **Secure Payments** - UPI app handoff and QR code
- 🌐 **Multilingual** - Full support for English, Hindi & Marathi
- 📱 **PWA Ready** - Installable progressive web app
- ⚡ **Lightning Fast** - 95+ Lighthouse performance score

---

## Screenshots

Framed captures of the live site (current UI).

<div align="center">

<img src="docs/screenshots/01-home.webp" alt="Homepage: book beauty services in Pune" width="720" />

<img src="docs/screenshots/02-services.webp" alt="Services catalog with bridal, hair, and skin treatments" width="720" />

<img src="docs/screenshots/03-gallery.webp" alt="Visual gallery of makeup and parlour work" width="720" />

<img src="docs/screenshots/04-contact.webp" alt="Contact and online booking in Thergaon" width="720" />

</div>

---

## ✨ Features

### 🎨 User Experience

| Feature | Description |
|---------|-------------|
| **Premium Design** | Gold gradient theme (#D4AF37) with modern glass morphism effects |
| **Smooth Animations** | Framer Motion powered transitions & micro-interactions |
| **Responsive Design** | Mobile-first approach, optimized for all devices |
| **Floating Actions** | Quick access to call, WhatsApp, and chat |
| **SEO Optimized** | Perfect scores for search engine visibility |

### 🤖 AI-Powered Chatbot

- Powered by a built-in rule-based chatbot engine (no API key required)
- Context-aware beauty service recommendations
- Appointment booking assistance
- Multilingual support (English/Marathi)
- Natural conversation interface

### 📅 Advanced Booking System

- Interactive calendar interface
- Service selection with dynamic pricing
- Staff/beautician selection
- Timed services must fit before the 10 PM close, using the longer estimate for ranges. Only the salon can confirm availability.
- Review the price and duration, enter a 10-digit mobile number (optional +91), then send the prepared request in WhatsApp.
- The training page prepares a separate WhatsApp inquiry with the course, duration and listed fee. It does not enroll a student or collect payment.

### 💳 Payment Integration

The public contact page displays a UPI QR code and opens a UPI app. This handoff does not confirm settlement or reserve an appointment.

The separate Razorpay server examples under `server/api/payment/` are outside the static export. They require a server deployment and a test account for provider testing. The order handler accepts decimal rupee amounts with at most two decimal places. Signature verification alone does not create an invoice or update a booking.

### 🌐 Internationalization (i18n)

- **next-intl** powered translations
- The language buttons expose the full names English, हिंदी and मराठी and identify the active language for assistive technology.
- URL-based locale routing (`/en/`, `/mr/`)
- Automatic language detection
- Easy to add more languages

### 📱 Progressive Web App (PWA)

- Offline functionality
- Install to home screen
- App-like experience
- Push notifications ready
- Background sync capability
- Cached assets for speed

---

## 📄 Pages

| Page | Route | Features |
|------|-------|----------|
| **Home** | `/` | Hero, services showcase, testimonials, Instagram feed, staff profiles |
| **About** | `/about` | Our story, team profiles, core values, achievements |
| **Services** | `/services` | Complete service catalog with pricing and categories |
| **Bridal** | `/bridal` | Bridal packages, wedding services, inquiry forms |
| **Gallery** | `/gallery` | Photo & video gallery with before/after transformations |
| **Training** | `/training` | Beauty courses, certifications, ISO-certified programs |
| **Contact** | `/contact` | Location map, booking form, contact information |
| **Blog** | `/blog` | Beauty tips and a link to the salon’s Instagram updates. The static blog does not collect email addresses. |

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 20+ 
- **npm** 10+
- **Git**

### Installation

```bash
# Clone the repository
git clone https://github.com/mangeshraut712/kashishbeautyparlour.git

# Navigate to directory
cd kashishbeautyparlour

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your API keys

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

The static preview runs without payment credentials. Use `.env.local` only for integrations you configure.

```env
# Google Gemini (Optional, not used by the chatbot)
# GOOGLE_GEMINI_API_KEY=your_gemini_api_key

# Optional server integration only. Keep the secret on the server.
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret

# Site URL (Production; read by lib/site.ts)
NEXT_PUBLIC_SITE_URL=https://mangeshraut712.github.io/kashishbeautyparlour

# Optional: Firebase
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CLIENT_EMAIL=your_client_email
FIREBASE_PRIVATE_KEY="your_private_key"

# Optional: SMS/WhatsApp
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
```

See `.env.example` for the complete list of variables.

---

## 📋 Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run dev:turbo` | Start with Turbopack (faster) |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint checks |
| `npm run lint:fix` | Auto-fix ESLint issues |
| `npm run type-check` | TypeScript validation |
| `npm run analyze` | Bundle size analysis |
| `npm run clean` | Clear build cache |
| `npm run deploy:prod` | Deploy to Vercel |

---

## 🛠️ Tech Stack

### Core Framework

| Technology | Version | Purpose |
|------------|---------|---------|
| **Next.js** | 16.4.6 | React framework with App Router |
| **React** | 19.2.0 | UI library |
| **TypeScript** | 5.9.3 | Type-safe development |

### Styling & UI

| Technology | Version | Purpose |
|------------|---------|---------|
| **Tailwind CSS** | 4.1.14 | Utility-first CSS |
| **Framer Motion** | 11.18.2 | Animations |
| **Lucide React** | 0.545.0 | Icons |

### Backend & APIs

| Technology | Version | Purpose |
|------------|---------|---------|
| **Google Generative AI** | 0.24.1 | Gemini SDK (not used by the chatbot) |
| **Razorpay** | 2.9.6 | Payment processing |
| **Firebase Admin** | 14.4.0 | Database & storage |
| **Twilio** | 5.11.1 | SMS & WhatsApp |
| **Zod** | 4.6.7 | Schema validation |

### Internationalization

| Technology | Version | Purpose |
|------------|---------|---------|
| **next-intl** | 4.7.0 | i18n routing & translations |
| **next-themes** | 0.4.6 | Theme management |

### Performance & Analytics

| Technology | Version | Purpose |
|------------|---------|---------|
| **@vercel/analytics** | 1.5.0 | Web analytics |
| **@vercel/speed-insights** | 1.2.0 | Performance monitoring |
| **Sharp** | 0.35.5 | Image optimization |

---

## 📁 Project Structure

```
kashishbeautyparlour/
├── app/                        # Next.js App Router
│   ├── [locale]/              # Internationalized routes
│   │   ├── page.tsx           # Homepage
│   │   ├── about/             # About page
│   │   ├── bridal/            # Bridal services
│   │   ├── contact/           # Contact page
│   │   ├── gallery/           # Photo gallery
│   │   ├── services/          # Services catalog
│   │   └── training/          # Training courses
│   └── globals.css            # Global styles
│
├── server/                     # Server code
│   └── api/                   # Route handlers (not mounted under app/)
│       ├── chat/              # Chatbot endpoint
│       ├── contact/           # Contact form
│       └── payment/           # Razorpay
│
├── components/                 # React components
│   ├── booking/               # Booking system
│   ├── chat/                  # AI chatbot
│   ├── home/                  # Homepage sections
│   ├── layout/                # Header, Footer
│   ├── payment/               # Payment UI
│   └── ui/                    # UI primitives
│
├── lib/                        # Utilities
│   ├── data/                  # Static data
│   │   ├── gallery.ts         # Gallery images
│   │   ├── services.ts        # Service catalog
│   │   └── staff.ts           # Team profiles
│   ├── constants.ts           # Business info
│   └── utils.ts               # Helper functions
│
├── i18n/                       # Internationalization
│   ├── messages/
│   │   ├── en.json            # English
│   │   └── mr.json            # Marathi
│   └── routing.ts             # Locale routing
│
├── public/                     # Static assets
│   ├── images/                # Images
│   ├── videos/                # Videos
│   └── manifest.json          # PWA manifest
│
├── .env.example               # Environment template
├── next.config.ts             # Next.js config
├── tailwind.config.ts         # Tailwind config
├── vercel.json                # Vercel settings
└── package.json               # Dependencies
```

---

## 🚀 Deployment

Production is on **GitHub Pages**: [mangeshraut712.github.io/kashishbeautyparlour](https://mangeshraut712.github.io/kashishbeautyparlour/). Vercel remains an optional alternative.

### Vercel

#### Method 1: GitHub Integration

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Deploy on Vercel**
   - Go to [vercel.com/new](https://vercel.com/new)
   - Import your GitHub repository
   - Add environment variables from `.env.example`
   - Click **Deploy**

3. **Configure Domain** (Optional)
   - Add custom domain in Vercel dashboard
   - Update DNS settings
   - SSL automatically configured

#### Method 2: Vercel CLI

```bash
# Install Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

### Environment Setup on Vercel

Add these in **Settings → Environment Variables**:

- `NEXT_PUBLIC_RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `NEXT_PUBLIC_SITE_URL`
- All optional variables as needed

---

## ⚙️ Configuration

### Business Information

Edit `lib/constants.ts`:

```typescript
export const BUSINESS_INFO = {
  name: 'Kashish Beauty Parlour & Training Center',
  phone: '7276784825',
  whatsapp: '+917276784825',
  email: 'kashishparlour15@gmail.com',
  
  address: {
    full: 'Shop No. 5, Nisarg Raj Society, Thergaon, Pune - 411033',
    city: 'Pune',
    state: 'Maharashtra',
  },
  
  hours: {
    weekdays: '10:00 AM - 10:00 PM',
    sunday: '10:00 AM - 10:00 PM',
  },
  
  social: {
    instagram: 'https://www.instagram.com/kashishbeautyandtraining/',
    facebook: 'https://www.facebook.com/profile.php?id=100064114598364',
  }
}
```

### Theme Customization

Edit `tailwind.config.ts`:

```typescript
theme: {
  extend: {
    colors: {
      primary: '#D4AF37',    // Gold
      secondary: '#1a1a1a',  // Dark
    },
  }
}
```

---

## 📊 Performance

### Lighthouse Scores

| Metric | Score |
|--------|-------|
| **Performance** | 95+ |
| **Accessibility** | 98+ |
| **Best Practices** | 100 |
| **SEO** | 100 |

### Core Web Vitals

| Metric | Target | Achieved |
|--------|--------|----------|
| **LCP** (Largest Contentful Paint) | < 2.5s | ✅ ~1.2s |
| **FID** (First Input Delay) | < 100ms | ✅ ~15ms |
| **CLS** (Cumulative Layout Shift) | < 0.1 | ✅ ~0.02 |

### Optimizations

- ✅ Image optimization with Sharp
- ✅ Code splitting & lazy loading
- ✅ Static page generation
- ✅ Edge caching headers
- ✅ Gzip/Brotli compression
- ✅ Font optimization
- ✅ CSS minification

---

## 🔐 Security

| Feature | Implementation |
|---------|----------------|
| **HTTPS** | Enforced via Vercel |
| **Security Headers** | HSTS, X-Frame-Options, CSP configured |
| **Input Validation** | Zod schema validation on all forms |
| **Rate Limiting** | API route protection |
| **Environment Variables** | Secure storage in Vercel |
| **XSS Protection** | React's built-in protection |

---

## 📞 Contact & Support

### Business Contact

- **Location:** Thergaon, Pune, Maharashtra 411033
- **Phone:** [+91 7276784825](tel:+917276784825)
- **Email:** [kashishparlour15@gmail.com](mailto:kashishparlour15@gmail.com)
- **WhatsApp:** [Chat with us](https://wa.me/917276784825)

### Social Media

- **Instagram:** [@kashishbeautyandtraining](https://www.instagram.com/kashishbeautyandtraining/)
- **Facebook:** [Kashish Beauty Parlour](https://www.facebook.com/profile.php?id=100064114598364)

### Owner

- **Meena Raut** - Founder & Professional Beautician
  - Instagram: [@meenaraut150880](https://www.instagram.com/meenaraut150880/)
  - Experience: 10+ years
  - Certifications: Jawed Habib Certified, Government Certified

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License**. Copyright © 2026 Kashish Beauty Parlour And Training Center.

---

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org) - The React Framework for Production
- [Vercel](https://vercel.com) - Deployment and Hosting Platform
- [Tailwind CSS](https://tailwindcss.com) - Utility-First CSS Framework
- [Framer Motion](https://www.framer.com/motion) - Animation Library
- [Lucide](https://lucide.dev) - Beautiful Icon Set
- [Google AI](https://ai.google.dev) - Gemini API for AI Chatbot

---

<p align="center">
  <strong>Built with ❤️ by Kashish Beauty Parlour Team · © 2026</strong>
</p>

<p align="center">
  <a href="https://www.instagram.com/kashishbeautyandtraining/">Instagram</a> •
  <a href="https://www.facebook.com/profile.php?id=100064114598364">Facebook</a> •
  <a href="tel:+917276784825">Call Us</a>
</p>

<p align="center">
  ⭐ Star this repo if you found it helpful!
</p>

---

**Version:** 2.0.0  
**Last Updated:** September 2026  
**Status:** ✅ Production Ready

---

<!-- codex:project-diagram:start -->

## Project Diagram

```mermaid
flowchart LR
    A["Browser"] --> B["Frontend App"]
    B --> C["API / Serverless"]
    C --> D["Deploy"]
```

_High-level flow of the deployed web experience and supporting services._

<!-- codex:project-diagram:end -->

[Repository guide](REPOSITORY_GUIDE.md) · [Contributing](CONTRIBUTING.md) · [Agent instructions](AGENTS.md)
