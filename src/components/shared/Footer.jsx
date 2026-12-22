// "Back to top" targets <main id="main">, which every page has (the event
// pages have no #home), and moves keyboard focus there too.
export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-content">
        <p>&copy; {new Date().getFullYear()} Maahir Ahmed</p>
        <a href="#main">Back to top</a>
      </div>
    </footer>
  );
}
