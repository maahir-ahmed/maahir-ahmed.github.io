export default function ProductionLogoScroller({ logos = [] }) {
  if (logos.length === 0) return null;
  // Four copies: the track loops by scrolling a quarter of its width (one
  // copy). Only the first copy is exposed to assistive tech; the rest are
  // there for the visual loop and would otherwise be read out four times.
  const copies = [0, 1, 2, 3];

  return (
    <div className="logo-scroller-wrapper">
      <ul className="logo-scroller-track">
        {copies.flatMap(copy => logos.map(logo => (
          <li key={`${copy}-${logo.id}`} className="logo-scroller-item" aria-hidden={copy > 0 || undefined}>
            {logo.img
              // eslint-disable-next-line @next/next/no-img-element -- a path typed in /admin (any size, may be off-site), sized by CSS
              ? <img src={logo.img} alt={copy > 0 ? '' : logo.name} className={`logo-scroller-img${logo.invert ? ' logo-invert' : ''}`} decoding="async" />
              : <span className="logo-scroller-text">{logo.name}</span>
            }
          </li>
        )))}
      </ul>
    </div>
  );
}
