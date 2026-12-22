// Stages come from the server so the labels can never drift from the flags.
export default function CTFProgress({ stages = [], solved = [], total = 0 }) {
  return (
    <aside className="ctf-progress" aria-label="CTF progress">
      <div className="progress-header">CTF Progress</div>
      <ol className="progress-stages">
        {stages.map((stage, i) => (
          <li key={stage.id} className={`stage${stage.solved ? ' completed' : ''}`}>
            {`Stage ${i + 1}: ${stage.label}`}
            {stage.solved && <span className="visually-hidden"> (solved)</span>}
          </li>
        ))}
      </ol>
      <div className="flags-collected" role="status">
        <span>Flags: </span>
        <span>{solved.length}</span>/{total || '?'}
      </div>
    </aside>
  );
}
