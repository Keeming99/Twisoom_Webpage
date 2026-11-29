import { SHOP } from '@/lib/config';
import { generalChatUrl } from '@/lib/whatsapp';

export default function Footer() {
  return (
    <footer id="contact" className="mt-20 bg-sage-light">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2">
        <div>
          <h2 className="text-3xl">Visit or message {SHOP.name}</h2>
          <p className="mt-3 max-w-md text-muted">
            Questions about a bouquet, a special date or a custom design? Send us a message and we will reply as soon as we can.
          </p>
          <a className="btn btn-primary mt-6" href={generalChatUrl()} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
        </div>
        <dl className="grid gap-4 text-sm">
          <div><dt className="font-medium">Phone</dt><dd className="text-muted">{SHOP.phone}</dd></div>
          <div><dt className="font-medium">Email</dt><dd className="text-muted"><a className="underline" href={`mailto:${SHOP.email}`}>{SHOP.email}</a></dd></div>
          <div><dt className="font-medium">Address</dt><dd className="text-muted">{SHOP.address}</dd></div>
          <div><dt className="font-medium">Opening hours</dt><dd className="text-muted">{SHOP.hours}</dd></div>
          <div><dt className="font-medium">Instagram</dt><dd className="text-muted"><a className="underline" href={SHOP.instagram} target="_blank" rel="noopener noreferrer">{SHOP.instagram.replace(/^https?:\/\/(www\.)?/, '')}</a></dd></div>
        </dl>
      </div>
      <p className="border-t border-ink/10 py-5 text-center text-xs text-muted">&copy; {new Date().getFullYear()} {SHOP.name}. All rights reserved.</p>
    </footer>
  );
}
