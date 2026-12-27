function ScrollerLogo({ logo, alt }) {
  const { img, imgDark, invert, name } = logo;
  if (!img && !imgDark) return <span className="logo-scroller-text">{name}</span>;
  // Logos are paths typed in /admin (any size, may be off-site), sized by CSS
  if (!img || !imgDark) {
    // eslint-disable-next-line @next/next/no-img-element -- see above
    return <img src={img || imgDark} alt={alt} className={`logo-scroller-img${invert ? ' logo-invert' : ''}`} decoding="async" />;
  }
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- see above */}
      <img src={img} alt={alt} className="logo-scroller-img logo-for-light" decoding="async" />
      {/* eslint-disable-next-line @next/next/no-img-element -- see above */}
      <img src={imgDark} alt={alt} className="logo-scroller-img logo-for-dark" decoding="async" />
    </>
  );
}

export default function ProductionLogoScroller({ logos = [] }) {
  if (logos.length === 0) return null;
  // Four copies: the track loops by scrolling a quarter of its width (one
  // copy). Only the first copy is exposed to assistive tech; the rest are
  // there for the visual loop and would otherwise be read out four times.
  const copies = [0, 1, 2, 3];

  return (
    <div className="logo-scroller-wrapper">
      {/* 3s per logo keeps the speed steady as the list grows */}
      <ul className="logo-scroller-track" style={{ animationDuration: `${Math.max(22, logos.length * 3)}s` }}>
        {copies.flatMap(copy => logos.map(logo => (
          <li key={`${copy}-${logo.id}`} className="logo-scroller-item" aria-hidden={copy > 0 || undefined}>
            <ScrollerLogo logo={logo} alt={copy > 0 ? '' : logo.name} />
          </li>
        )))}
      </ul>
    </div>
  );
}
