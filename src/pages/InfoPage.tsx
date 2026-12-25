import { MessageCircle, ShieldCheck } from 'lucide-react'
import { waLink } from '../lib/config'
import { useStore } from '../lib/store'
import { GlassCard, SectionHeader, ShineButton } from '../components/ui'

interface InfoContent {
  eyebrow: string
  title: string
  sections: { heading: string; body: string }[]
}

const getContent = (name: string, brandName: string): InfoContent => ({
  policy: {
    eyebrow: 'Customer Care',
    title: 'Warranty & Return Policy',
    sections: [
      {
        heading: 'Genuine Products & Warranty',
        body: `All solar panels, inverters, batteries and accessories sold by ${brandName} are sourced from verified suppliers. Manufacturer warranties apply as listed on each product page (typically 1–2 years for electronics and up to 10 years for LiFePO4 batteries). Keep your WhatsApp order confirmation as proof of purchase.`,
      },
      {
        heading: 'Before You Order',
        body: 'We strongly recommend confirming compatibility and sizing with our team on WhatsApp before payment. Our calculator gives a reliable estimate, and a quick chat ensures you buy exactly what your load needs.',
      },
      {
        heading: 'Returns & Exchanges',
        body: 'Unused items in original packaging may be exchanged within 7 days of delivery, subject to inspection. Faulty items under warranty are repaired or replaced according to the manufacturer terms. Delivery charges are non-refundable unless the wrong item was supplied by us.',
      },
    ],
  },
  privacy: {
    eyebrow: 'Your Data',
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'No Account Required',
        body: `${brandName} does not require you to create an account or log in. Your cart, calculator settings and order history are stored locally in your browser so you can pick up where you left off.`,
      },
      {
        heading: 'What We Receive',
        body: 'When you send an order or enquiry via WhatsApp, the details you type in that message (name, phone, address, product list) are received by our team in WhatsApp to process and deliver your order.',
      },
      {
        heading: 'Your Control',
        body: 'You can clear your cart or saved order history anytime from your browser settings. We never sell your information to third parties.',
      },
    ],
  },
  terms: {
    eyebrow: 'Agreement',
    title: 'Terms of Service',
    sections: [
      {
        heading: 'Quotes & Pricing',
        body: 'Prices displayed are indicative and subject to availability and confirmation on WhatsApp. Delivery fees are quoted separately based on your state and order size.',
      },
      {
        heading: 'Ordering & Payment',
        body: 'All orders are confirmed and payment arranged directly through WhatsApp with our team. An order is only final once our team confirms stock and payment details in chat.',
      },
      {
        heading: 'Installation & Safety',
        body: 'Solar electrical work should be carried out by qualified installers. Where installation is included, our team will confirm scope and schedule on WhatsApp.',
      },
    ],
  },
})[name]!

export function InfoPage({ kind }: { kind: 'policy' | 'privacy' | 'terms' }) {
  const { data: store } = useStore()
  const s = store.settings
  const data = getContent(kind, s.name) ?? getContent('policy', s.name)
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 pb-safe sm:px-5">
      <SectionHeader eyebrow={data.eyebrow} title={data.title} />
      <div className="space-y-4">
        {data.sections.map((s) => (
          <GlassCard key={s.heading} className="p-6" glow="gold">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-white">
              <ShieldCheck className="h-5 w-5 text-[#f8c030]" /> {s.heading}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/70">{s.body}</p>
          </GlassCard>
        ))}
      </div>
      <GlassCard className="mt-6 p-6" glow="green">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="font-display text-base font-bold text-white">Questions? We're on WhatsApp.</div>
            <div className="mt-1 text-xs text-white/55">{s.phone} · {s.email}</div>
          </div>
          <a
            href={waLink(`Hi ${s.name}, I have a question about your policy.`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ShineButton variant="whatsapp" className="!py-2.5 text-xs">
              <MessageCircle className="h-4 w-4" /> Chat Now
            </ShineButton>
          </a>
        </div>
      </GlassCard>
    </div>
  )
}
