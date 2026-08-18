import { useEffect, useMemo, useState } from 'react';
import { products as fallbackProducts } from '../data/products';
import { apiFetch } from '../utils/api';
import ProductCard from './ProductCard';

const categories = [
  { id: 'all', label: 'All' },
  { id: 'fashion', label: 'Fashion' },
  { id: 'electronics', label: 'Electronics' },
  { id: 'home', label: 'Home & Living' },
  { id: 'beauty', label: 'Beauty' },
  { id: 'footwear', label: 'Footwear' },
];

export default function ProductGrid() {
  const [products, setProducts] = useState(fallbackProducts);
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [sort, setSort] = useState('trending');

  useEffect(() => {
    apiFetch('/api/products')
      .then((data) => setProducts(data.products || []))
      .catch((err) => console.error('Could not load products from backend:', err));
  }, []);

  const filtered = useMemo(() => {
    let list = products.filter((p) =>
      p.name.toLowerCase().includes(query.trim().toLowerCase())
    );
    if (activeCategory !== 'all') list = list.filter((p) => p.category === activeCategory);
    if (sort === 'price-low') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-high') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, query, activeCategory, sort]);

  return (
    <section id="shop" className="tc-shop container">
      <div className="tc-shop__header">
        <h2 className="tc-section-title">Shop the trend</h2>
        <div className="tc-shop__controls">
          <div className="tc-search">
            <span className="tc-search__icon" aria-hidden>⌕</span>
            <input type="search" placeholder="Search products…" value={query}
              onChange={(e) => setQuery(e.target.value)} aria-label="Search products" />
          </div>
          <select className="tc-sort" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products">
            <option value="trending">Sort: Trending</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>
      <div className="tc-chips">
        {categories.map((c) => (
          <button key={c.id} className={`tc-chip ${activeCategory === c.id ? 'tc-chip--active' : ''}`}
            onClick={() => setActiveCategory(c.id)}>{c.label}</button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <div className="tc-empty">
          <p>No products match “{query}”.</p>
          <button className="btn tc-btn tc-btn--outline"
            onClick={() => { setQuery(''); setActiveCategory('all'); }}>Clear filters</button>
        </div>
      ) : (
        <div className="row g-3 g-md-4">
          {filtered.map((p) => <div key={p.id} className="col-6 col-md-4 col-lg-3"><ProductCard product={p} /></div>)}
        </div>
      )}
    </section>
  );
}
