export const BRAND = {
  name: 'Acunon Global Services',
  shortName: 'Acunon',
  siteName: 'acunonglobalservices',
  siteUrl: 'https://acunonglobalservices.com',
  tagline: 'Power Your World, Smarter.',
  phone: '+2348149978070',
  whatsapp: '2348149978070',
  email: 'acunonglobalservices@gmail.com',
  address:
    'Shop 19/30 Bonick Plaza, No 15, Robert Umezinne Street, Off St. Peter Road, Alaba International Market, Ojo, Lagos',
  mapsUrl: 'https://maps.app.goo.gl/yDT8WhWSSdFWrjHu9?g_st=iw',
  logo: '/logo1.jpeg',
}

let activeWhatsapp = BRAND.whatsapp

export function setActiveWhatsapp(number: string): void {
  activeWhatsapp = number.replace(/[^\d]/g, '') || BRAND.whatsapp
}

export function waLink(message: string, number = activeWhatsapp): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

export function openWhatsApp(message: string): void {
  window.open(waLink(message), '_blank', 'noopener,noreferrer')
}

export function formatNaira(value: number): string {
  return `₦${Math.round(value).toLocaleString('en-NG')}`
}
