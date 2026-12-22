import TournamentLogo from './TournamentLogo';

export default function ProductionCredits({ text, orgs = [], productions = [] }) {
  const grouped = productions.reduce((acc, item) => {
    (acc[item.year] = acc[item.year] || []).push(item);
    return acc;
  }, {});
  const years = Object.keys(grouped).map(Number).sort((a, b) => b - a);

  return (
    <section id="credits">
      <div className="container">
        <h2 className="section-title">{text.title}</h2>
        <div className="credits-grouped">
          {orgs.length > 0 && (
            <div className="credits-year-block">
              <h3 className="credits-year-label">{text.orgsTitle}</h3>
              <dl className="spec-list">
                {orgs.map(entry => (
                  <div key={entry.id}>
                    <dt>
                      {entry.period.includes('Present') && (
                        <>
                          <span className="tally" aria-hidden="true" />
                          <span className="visually-hidden">Current: </span>
                        </>
                      )}
                      {entry.org}
                    </dt>
                    <dd>{entry.roles.join(', ')}</dd>
                    <dd className="credit-date">{entry.period}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {years.map(year => (
            <div key={year} className="credits-year-block">
              <h3 className="credits-year-label">{year}</h3>
              <ul className="credits-rows">
                {grouped[year].map(credit => (
                  <li key={credit.slug}>
                    <a href={`/production/${credit.slug}`} className="credits-row">
                      <span className="credit-logo"><TournamentLogo production={credit} className="credit-logo-img" decorative /></span>
                      <span className="credit-date">{credit.date}</span>
                      <span className="credit-event">{credit.event}</span>
                      <span className="credit-role">{credit.role}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
