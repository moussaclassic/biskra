import "./_group.css";

export function Current() {
  return (
    <footer className="mc-footer" id="contact">
      <div className="mc-footer-main">
        <a href="#" aria-label="Moussa Classic home">
          <img src="/__mockup/images/moussa-logo.png" alt="Moussa Classic" className="mc-logo" />
        </a>
        <nav aria-label="Footer navigation">
          <a href="#">About</a>
          <a href="#">Collections</a>
          <a href="#">Lookbook</a>
          <a href="#">Contact</a>
        </nav>
        <div className="mc-social" aria-label="Social media">
          <a href="https://www.facebook.com/profile.php?id=61554821681231" target="_blank" rel="noopener noreferrer" aria-label="Facebook">fb</a>
          <a href="https://www.instagram.com/moussa.classic/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">ig</a>
          <a href="https://www.tiktok.com/@moussa.classic" target="_blank" rel="noopener noreferrer" aria-label="TikTok">tk</a>
        </div>
      </div>
      <div className="mc-footer-bottom">
        <span>© 2026 Moussa Classic. All rights reserved.</span>
        <em>Timeless style. Forever.</em>
        <span>Privacy policy &nbsp; | &nbsp; Terms of service</span>
      </div>
    </footer>
  );
}
