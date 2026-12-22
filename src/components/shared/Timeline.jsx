export default function Timeline({ id, title, entries = [] }) {
  return (
    <section id={id}>
      <div className="container">
        <h2 className="section-title">{title}</h2>
        <ol className="timeline">
          {entries.map(entry => (
            <li key={entry.id} className="timeline-item">
              <p className="timeline-period">
                {entry.period.includes('Present') && (
                  <>
                    <span className="tally" aria-hidden="true" />
                    <span className="visually-hidden">Current: </span>
                  </>
                )}
                {entry.period}
              </p>
              <div>
                <h3 className="timeline-role">{entry.role}</h3>
                <p className="timeline-org">{entry.org}</p>
                {entry.description && <p className="timeline-description">{entry.description}</p>}
                {entry.tags.length > 0 && <p className="tag-list">{entry.tags.join(', ')}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
