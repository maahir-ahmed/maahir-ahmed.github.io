import { useRef, useEffect, useState } from 'react';

const HISTORY_LIMIT = 50;

export default function CTFTerminal({ lines, onCommand, onClose }) {
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const outputRef = useRef(null);
  const inputRef = useRef(null);
  // Earlier commands for the up and down arrows; `cursor` = history.length
  // means "a fresh line", which remembers what was being typed.
  const history = useRef([]);
  const cursor = useRef(0);
  const draft = useRef('');

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [lines]);

  // Focus the prompt on open, and hand focus back on close (usually the logo
  // that opened it) so keyboard users are not dropped at the top of the page.
  useEffect(() => {
    const opener = document.activeElement;
    inputRef.current?.focus();
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);

  const recall = (step) => {
    const list = history.current;
    const next = Math.min(list.length, Math.max(0, cursor.current + step));
    if (next === cursor.current) return;
    if (cursor.current === list.length) draft.current = input;
    cursor.current = next;
    setInput(next === list.length ? draft.current : list[next]);
  };

  const handleKeyDown = async (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      recall(e.key === 'ArrowUp' ? -1 : 1);
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    // One command at a time, so slow server replies can't print out of order
    if (e.key !== 'Enter' || busy) return;
    const command = input;
    if (command.trim() && history.current.at(-1) !== command.trim()) {
      history.current = [...history.current, command.trim()].slice(-HISTORY_LIMIT);
    }
    cursor.current = history.current.length;
    draft.current = '';
    setInput('');
    setBusy(true);
    try {
      await onCommand(command);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="ctf-terminal"
      role="dialog"
      aria-label="CTF terminal"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="terminal-header">
        <span className="terminal-title">CTF Terminal</span>
        <button type="button" className="terminal-close" onClick={onClose} aria-label="Close terminal">
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <div className="terminal-content">
        <div className="terminal-output" ref={outputRef} role="log" aria-live="polite">
          {lines.map((line, i) => (
            <div key={i} className="terminal-line">{line || ' '}</div>
          ))}
        </div>
        <div className="terminal-input-line">
          <span className="terminal-prompt" aria-hidden="true">guest@maahir:~$ </span>
          <input
            ref={inputRef}
            type="text"
            className="terminal-input"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Terminal command"
            aria-busy={busy}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck="false"
          />
        </div>
      </div>
    </div>
  );
}
