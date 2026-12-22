import { useState, useCallback, useRef } from 'react';
import { cipherData, curlTarget, decodeData, parseCommand } from '../lib/ctf-commands';

// No flag values live here any more. The server decides what is correct; this
// hook only knows which challenge ids have been solved.
const INITIAL_LINES = [
  "Welcome to Maahir's Cybersecurity Challenge!",
  "Type 'help' for available commands.",
  '',
];

export function useCTF(showNotification) {
  const [solved, setSolved] = useState([]);
  const [stages, setStages] = useState([]);
  const [total, setTotal] = useState(0);
  const [terminalVisible, setTerminalVisible] = useState(false);
  const [progressVisible, setProgressVisible] = useState(false);
  const [terminalLines, setTerminalLines] = useState(INITIAL_LINES);
  // A ref, not state: the notification and activation are side effects, and
  // React may run a state updater twice in development.
  const logoClicks = useRef(0);
  const celebrated = useRef(false);

  const addLines = useCallback((lines) => {
    setTerminalLines(prev => [...prev, ...(Array.isArray(lines) ? lines : [lines])]);
  }, []);

  const applyState = useCallback((state) => {
    if (!state) return;
    setSolved(state.solved ?? []);
    setStages(state.stages ?? []);
    setTotal(state.total ?? 0);
    if (state.total && state.solved?.length === state.total && !celebrated.current) {
      celebrated.current = true;
      setTimeout(() => showNotification('CTF COMPLETED! You found every flag!', 'success'), 800);
    }
  }, [showNotification]);

  const activateCTF = useCallback(async () => {
    setTerminalVisible(true);
    setProgressVisible(true);

    let state = null;
    try {
      const response = await fetch('/api/ctf', { cache: 'no-store' });
      state = await response.json();
      applyState(state);
    } catch {
      // the terminal still works without the server, just without scoring
    }

    const done = state?.solved?.length ?? 0;
    // Built up rather than filtered: filter(Boolean) also deleted the blank
    // spacer lines, running the whole banner together.
    addLines([
      'CTF Challenge Activated!',
      `Find ${state?.total ? `all ${state.total}` : 'the'} hidden flags. The server checks them, so reading`,
      'the JavaScript bundle will not hand you the answers any more.',
      '',
      ...(done > 0 ? [`Progress restored: ${done}/${state.total} already solved.`, ''] : []),
      'How to submit flags:',
      '   flag CTF{YourFlagHere}',
      '',
      'Not every flag is in here: some are in the page, some are on the server.',
      'Keep dev tools open and "curl" close. Type "hint" for your next clue...',
      '',
    ]);
  }, [addLines, applyState]);

  // Five clicks open the terminal. Clicks while it is open are ignored, so the
  // banner is never printed twice into one open terminal.
  const handleLogoClick = useCallback(() => {
    if (terminalVisible) return;
    logoClicks.current += 1;
    if (logoClicks.current === 5) {
      logoClicks.current = 0;
      showNotification('CTF CHALLENGE UNLOCKED! Cybersecurity mode activated', 'success');
      setTimeout(activateCTF, 1500);
    } else {
      showNotification(`${logoClicks.current}/5 - Keep clicking the logo...`, 'info');
    }
  }, [activateCTF, showNotification, terminalVisible]);

  const processCommand = useCallback(async (command) => {
    const trimmed = command.trim();
    if (!trimmed) return;

    const output = [`guest@maahir:~$ ${trimmed}`];
    // Split on any run of spaces, so "cat  secret.txt" still finds the file
    const { cmd, rest, args } = parseCommand(trimmed);

    switch (cmd) {
      case 'help':
        output.push(
          '  - help - Show available commands',
          '  - ls - List files',
          '  - cat <file> - View file contents',
          "  - curl [-I] <path> - Request one of this site's endpoints",
          '  - decode <type> <data> - Decode Base64/Binary',
          '  - cipher caesar <shift> <text> - Caesar cipher',
          '  - flag <flag> - Submit discovered flags',
          '  - hint - Get your next clue',
          '  - status - Show progress',
          '  - clear - Clear terminal',
          '  - exit - Close terminal',
          '',
          'Up and down arrows recall earlier commands.',
          'Tip: files and scoring are both served by the backend. Two flags are',
          'not in this terminal at all; your browser dev tools hold those.',
        );
        break;

      case 'ls': {
        try {
          const response = await fetch('/api/ctf/fs', { cache: 'no-store' });
          const { files = [] } = await response.json();
          output.push(...files.map(name => `-rw-r--r-- 1 guest guest  ${name}`));
        } catch {
          output.push('ls: could not reach the server');
        }
        break;
      }

      case 'cat': {
        if (!args[0]) {
          output.push('usage: cat <file>');
          break;
        }
        try {
          const response = await fetch(`/api/ctf/fs?file=${encodeURIComponent(args[0])}`, { cache: 'no-store' });
          const body = await response.json();
          output.push(...(body.lines ?? [body.error ?? `cat: ${args[0]}: could not be read`]));
        } catch {
          output.push('cat: could not reach the server');
        }
        break;
      }

      case 'curl': {
        const target = curlTarget(args, window.location.origin);
        if (target.error) {
          output.push(...target.error);
          break;
        }
        try {
          const response = await fetch(target.path, { cache: 'no-store' });
          output.push(`HTTP ${response.status}`);
          response.headers.forEach((value, key) => output.push(`${key}: ${value}`));
          if (!target.head) {
            output.push('');
            const text = await response.text();
            output.push(...text.split('\n'));
          }
        } catch {
          output.push(`curl: could not reach ${target.path}`);
        }
        break;
      }

      case 'decode':
        output.push(...decodeData(rest));
        break;

      case 'cipher':
        output.push(...cipherData(rest));
        break;

      case 'flag': {
        const candidate = rest.trim();
        if (!candidate) {
          output.push('usage: flag CTF{YourFlagHere}');
          break;
        }
        try {
          const response = await fetch('/api/ctf', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ flag: candidate }),
          });
          if (response.status === 429) {
            output.push('Too many attempts. Wait a moment and try again.');
            break;
          }
          const body = await response.json();
          applyState(body);
          if (!body.correct) {
            output.push('Incorrect flag.', `You entered: "${candidate}"`);
          } else if (body.already) {
            output.push('Flag already submitted!');
          } else {
            output.push(`Correct! Progress: ${body.solved.length}/${body.total}`);
            if (body.solved.length === body.total) {
              output.push('', 'You found every flag. Nicely done.');
            } else if (body.hint) {
              output.push(`Next: ${body.hint}`);
            }
          }
        } catch {
          output.push('Could not reach the scoring server.');
        }
        break;
      }

      case 'hint': {
        try {
          const response = await fetch('/api/ctf', { cache: 'no-store' });
          const body = await response.json();
          applyState(body);
          output.push(body.hint ?? 'No more hints. You have found them all.');
        } catch {
          output.push('Could not reach the server for a hint.');
        }
        break;
      }

      case 'status':
        output.push(`Solved ${solved.length}/${total || '?'}`);
        stages.forEach(stage => output.push(`  [${stage.solved ? 'x' : ' '}] ${stage.label}`));
        break;

      case 'clear':
        setTerminalLines(['Terminal cleared.']);
        return;

      case 'exit':
        setTerminalVisible(false);
        setProgressVisible(false);
        return;

      default:
        output.push(`Command not found: ${cmd}`, 'Type "help" for available commands.');
    }

    addLines(output);
  }, [addLines, applyState, solved, stages, total]);

  const closeTerminal = useCallback(() => {
    setTerminalVisible(false);
    setProgressVisible(false);
  }, []);

  return {
    solved,
    stages,
    total,
    terminalVisible,
    progressVisible,
    terminalLines,
    handleLogoClick,
    processCommand,
    closeTerminal,
  };
}
