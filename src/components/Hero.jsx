export default function Hero() {
  return (
    <section id="top" className="tc-hero">
      <div className="container tc-hero__inner">
        <div className="tc-hero__copy">
          <span className="tc-eyebrow">New drops every week</span>
          <h1>
            Shop what's <span className="tc-hero__accent">trending</span>,
            before it's gone.
          </h1>
          <p>
            Fashion, gadgets, home essentials & more — curated deals with
            live stock counts so you know exactly when to move fast.
          </p>
          <div className="tc-hero__cta">
            <a href="#shop" className="btn tc-btn tc-btn--primary">Start shopping</a>
            <a href="#deals" className="btn tc-btn tc-btn--ghost">See today's deals</a>
          </div>
        </div>
        <div className="tc-hero__art" aria-hidden="true">
          <div className="tc-hero__blob" />
          <img src="https://picsum.photos/seed/trendcart-hero/560/560" alt="" />
        </div>
      </div>
    </section>
  );
}
