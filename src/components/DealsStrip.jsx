import { products } from '../data/products';
import CountdownTimer from './CountdownTimer';
import { formatINR, discountPercent } from '../utils/format';

export default function DealsStrip() {
  const deals = [...products]
    .filter((p) => p.stock > 0)
    .sort((a, b) => discountPercent(b.price, b.mrp) - discountPercent(a.price, a.mrp))
    .slice(0, 4);

  return (
    <section id="deals" className="tc-deals">
      <div className="container">
        <div className="tc-deals__header">
          <h2 className="tc-section-title tc-section-title--light">Today's top deals</h2>
          <p>Prices this good won't last — grab them before the clock runs out.</p>
        </div>
        <div className="tc-deals__strip">
          {deals.map((p) => (
            <a href="#shop" key={p.id} className="tc-deal-chip">
              <img src={p.image} alt={p.name} />
              <div>
                <p className="tc-deal-chip__name">{p.name}</p>
                <p className="tc-deal-chip__price">
                  {formatINR(p.price)} <span>{discountPercent(p.price, p.mrp)}% off</span>
                </p>
                <CountdownTimer endTime={p.dealEndsAt} compact />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
