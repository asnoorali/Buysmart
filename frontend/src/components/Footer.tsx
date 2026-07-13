import Link from 'next/link';

const columns = [
  {
    title: 'Shop',
    links: [
      { label: 'New Arrivals', href: '/products?tag=new-arrival' },
      { label: 'Best Sellers', href: '/products?tag=best-seller' },
      { label: "Women's", href: '/products?gender=women' },
      { label: "Men's", href: '/products?gender=men' },
    ],
  },
  {
    title: 'Help',
    links: [
      { label: 'Order Status', href: '/orders' },
      { label: 'Returns', href: '#' },
      { label: 'Shipping', href: '#' },
      { label: 'Contact Us', href: '#' },
    ],
  },
  {
    title: 'About',
    links: [
      { label: 'Our Story', href: '#' },
      { label: 'Sustainability', href: '#' },
      { label: 'Careers', href: '#' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-line dark:border-white/10 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-2 md:grid-cols-5 gap-8">
        <div className="col-span-2">
          <p className="font-display italic text-2xl mb-3">MAISON</p>
          <p className="text-sm text-ink-soft dark:text-dark-text/60 max-w-xs">
            Considered fashion, fitted with care. Smart sizing and styling, built in.
          </p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <p className="eyebrow mb-3">{col.title}</p>
            <ul className="space-y-2">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-sm text-ink-soft dark:text-dark-text/70 hover:text-forest dark:hover:text-brass">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line dark:border-white/10 py-5 px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between gap-2 text-xs text-ink-soft dark:text-dark-text/50 font-mono uppercase tracking-tag">
        <span>© {new Date().getFullYear()} Maison Fashion Co.</span>
        <span>Secure checkout · Free returns within 30 days</span>
      </div>
    </footer>
  );
}
