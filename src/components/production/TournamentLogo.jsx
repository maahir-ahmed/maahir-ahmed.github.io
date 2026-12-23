// A tournament logo, swapping to its dark-mode version when there is one.
// `decorative` drops the alt text where the event name is already next to it
// (a credits row), so a screen reader doesn't read the name twice.
export default function TournamentLogo({ production, className, decorative = false }) {
  const { logo, logoDark, event } = production;
  if (!logo && !logoDark) return null;
  const alt = decorative ? '' : `${event} logo`;
  // Logos are paths typed in /admin (any size, may be off-site), sized by CSS
  if (!logo || !logoDark) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logo || logoDark} alt={alt} className={className} loading="lazy" decoding="async" />;
  }
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo} alt={alt} className={`${className} logo-for-light`} loading="lazy" decoding="async" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logoDark} alt={alt} className={`${className} logo-for-dark`} loading="lazy" decoding="async" />
    </>
  );
}
