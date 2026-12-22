import Link from 'next/link';

// The 404 and error screens. Framework chrome rather than site content, so
// the copy lives here, not in /admin.
export default function StatusPage({ code, title, children, action }) {
  return (
    <main id="main" className="status-page" tabIndex={-1}>
      <div className="container status-content">
        <p className="status-code">{code}</p>
        <h1 className="status-title">{title}</h1>
        <div className="status-body">{children}</div>
        <div className="status-actions">
          {action}
          <Link href="/" className="btn btn-secondary">Go to the home page</Link>
        </div>
      </div>
    </main>
  );
}
