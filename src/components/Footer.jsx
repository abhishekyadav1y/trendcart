const socials = [
  { label: 'Instagram', href: 'https://instagram.com/trendcart', icon: '📸' },
  { label: 'Facebook', href: 'https://facebook.com/trendcart', icon: '📘' },
  { label: 'Twitter / X', href: 'https://x.com/trendcart', icon: '🐦' },
  { label: 'YouTube', href: 'https://youtube.com/@trendcart', icon: '▶️' },
];

export default function Footer() {
  return (
    <footer id="contact" className="tc-footer">
      <div className="container tc-footer__inner">
        <div className="tc-footer__brand">
          <p className="tc-nav__brand">Trend<span>Cart</span></p>
          <p>Trending products. Honest prices. Fast checkout.</p>
          <div className="tc-footer__socials">
            {socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label}>
                <span aria-hidden>{s.icon}</span>
              </a>
            ))}
          </div>
        </div>

        <div className="tc-footer__col">
          <h3>Get in touch</h3>
          <p>📞 <a href="tel:+911234567890">+91 12345 67890</a></p>
          <p>✉️ <a href="mailto:orders@trendcart.example">orders@trendcart.example</a></p>
          <p>💬 <a href="https://wa.me/911234567890" target="_blank" rel="noreferrer">Chat on WhatsApp</a></p>
        </div>

        <div className="tc-footer__col">
          <h3>Shop</h3>
          <p><a href="#shop">All products</a></p>
          <p><a href="#deals">Today's deals</a></p>
          <p><a href="#about">About us</a></p>
        </div>
      </div>

      <div className="tc-footer__bottom">
        <p>© {new Date().getFullYear()} TrendCart. All rights reserved.</p>
      </div>
    </footer>
  );
}
