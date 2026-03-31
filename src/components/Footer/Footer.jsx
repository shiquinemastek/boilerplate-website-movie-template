import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-block">
          <h2 className="footer-company">Your Company Name</h2>
          <p className="footer-text">Streaming entertainment for movies and series.</p>
        </div>

        <div className="footer-block">
          <h3 className="footer-heading">Contact</h3>
          <p className="footer-text">Email: contact@yourcompany.com</p>
        </div>

        <div className="footer-block footer-block-wide">
          <h3 className="footer-heading">Notice</h3>
          <p className="footer-text">
            We are a streaming business and no videos are stored on the server.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
