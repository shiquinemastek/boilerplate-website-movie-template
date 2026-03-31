import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./Header.css";
import heroSlides from "../../data/heroSlides.json";
import topTenTitles from "../../data/topTenTitles.json";
import mediaLibrary from "../../data/mediaLibrary.json";
import { findLibraryItemByTitle, getTitlePath } from "../../utils/embed.js";

const menuSections = [
  {
    title: "Content",
    items: [
      { label: "Movies", href: "/movies", accentClass: "red" },
      { label: "TV Shows", href: "/tv", accentClass: "red" },
      { label: "Anime", href: "/anime", accentClass: "red" },
    ],
  },
  {
    title: "Browse",
    items: [
      { label: "Featured", href: "#", accentClass: "blue", external: true },
      { label: "Genres", href: "#", accentClass: "purple", external: true },
      { label: "Top Rated", href: "#", accentClass: "yellow", external: true },
    ],
  },
];

function Header() {
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountMode, setAccountMode] = useState("signin");

  const searchIndex = useMemo(() => {
    const combined = [
      ...heroSlides.map((item) => {
        const linkedItem = findLibraryItemByTitle(mediaLibrary, item.title);

        return {
          id: `hero-${item.id}`,
          title: item.title,
          subtitle: item.subtitle,
          meta: `${item.genre} | ${item.year}`,
          tags: [item.genre, item.category, item.tag].filter(Boolean),
          section: "Hero",
          path: linkedItem ? getTitlePath(linkedItem) : "",
        };
      }),
      ...topTenTitles.map((item) => {
        const linkedItem = findLibraryItemByTitle(mediaLibrary, item.title);

        return {
          id: `top-${item.rank}`,
          title: item.title,
          subtitle: item.genre,
          meta: `${item.genre} | ${item.year}`,
          tags: [item.genre, `Top ${item.rank}`].filter(Boolean),
          section: "Top 10",
          path: linkedItem ? getTitlePath(linkedItem) : "",
        };
      }),
      ...mediaLibrary.map((item) => ({
        id: `media-${item.id}`,
        title: item.title,
        subtitle: item.type,
        meta: `${item.type} | ${item.year}`,
        tags: item.genres,
        section: item.featured ? "Featured" : "Library",
        path: getTitlePath(item),
      })),
    ];

    const uniqueItems = new Map();

    combined.forEach((item) => {
      const key = item.title.toLowerCase();
      if (!uniqueItems.has(key)) {
        uniqueItems.set(key, item);
      }
    });

    return Array.from(uniqueItems.values());
  }, []);

  const trimmedQuery = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!trimmedQuery) {
      return [];
    }

    return searchIndex
      .filter((item) => {
        const haystack = [item.title, item.subtitle, item.meta, ...item.tags, item.section]
          .join(" ")
          .toLowerCase();

        return haystack.includes(trimmedQuery);
      })
      .slice(0, 6);
  }, [searchIndex, trimmedQuery]);

  const closePanels = () => {
    setMenuOpen(false);
    setAccountOpen(false);
  };

  const openMenu = () => {
    setAccountOpen(false);
    setMenuOpen(true);
  };

  const openAccount = () => {
    setMenuOpen(false);
    setAccountOpen(true);
  };

  const closeSearch = () => {
    setQuery("");
    closePanels();
  };

  const accountDrawerClass = accountOpen
    ? "header-drawer header-account-drawer is-open"
    : "header-drawer header-account-drawer";

  const menuDrawerClass = menuOpen ? "header-drawer is-open" : "header-drawer";
  const overlayClass = menuOpen || accountOpen ? "header-menu-overlay is-open" : "header-menu-overlay";

  return (
    <>
      <header className="header-container">
        <div className="header-left">
          <Link to="/" className="header-home-link">
            <img className="header-logo" src="/img/logo.png" alt="Site logo" />
          </Link>
          <div className="header-brand-copy">
            <Link to="/" className="header-brand-title header-home-link">SUNARI</Link>
            <span className="header-brand-subtitle">Movies and Series</span>
          </div>
        </div>

        <div className="header-center">
          <div className="header-search-shell">
            <div className="header-search-icon" aria-hidden="true">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </div>

            <input
              className="header-search-bar"
              type="text"
              placeholder="Search titles, genres, or sections..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />

            {query ? (
              <button
                type="button"
                className="header-clear-btn"
                aria-label="Clear search"
                onClick={() => setQuery("")}
              >
                x
              </button>
            ) : null}

            {trimmedQuery ? (
              <div className="header-search-results">
                {results.length ? (
                  results.map((item) => (
                    item.path ? (
                      <Link
                        to={item.path}
                        key={item.id}
                        className="header-search-result"
                        onClick={closeSearch}
                      >
                        <span className="header-result-title">{item.title}</span>
                        <span className="header-result-meta">{item.section} | {item.meta}</span>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        key={item.id}
                        className="header-search-result"
                        onClick={() => setQuery(item.title)}
                      >
                        <span className="header-result-title">{item.title}</span>
                        <span className="header-result-meta">{item.section} | {item.meta}</span>
                      </button>
                    )
                  ))
                ) : (
                  <div className="header-search-empty">No matches found for "{query}".</div>
                )}
              </div>
            ) : null}
          </div>
        </div>

        <div className="header-right">
          <button
            type="button"
            className="header-icon user"
            aria-label="User profile"
            onClick={openAccount}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Z" />
              <path d="M12 14c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
            </svg>
          </button>

          <button
            type="button"
            className="header-icon menu"
            aria-label="Menu"
            onClick={openMenu}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </header>

      <div className={overlayClass} onClick={closePanels} />

      <aside className={menuDrawerClass}>
        <div className="header-drawer-top">
          <h2 className="header-drawer-title">Menu</h2>
          <button
            type="button"
            className="header-drawer-close"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          >
            x
          </button>
        </div>

        {menuSections.map((section) => (
          <div className="header-drawer-section" key={section.title}>
            <h3 className="header-drawer-heading">{section.title}</h3>
            <div className="header-drawer-grid">
              {section.items.map((item) => (
                item.external ? (
                  <a className="header-menu-card" href={item.href} key={item.label}>
                    <span className={`header-menu-icon ${item.accentClass}`}>+</span>
                    <span className="header-menu-label">{item.label}</span>
                  </a>
                ) : (
                  <Link
                    className="header-menu-card"
                    to={item.href}
                    key={item.label}
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className={`header-menu-icon ${item.accentClass}`}>+</span>
                    <span className="header-menu-label">{item.label}</span>
                  </Link>
                )
              ))}
            </div>
          </div>
        ))}

        <div className="header-drawer-section">
          <h3 className="header-drawer-heading">Personal</h3>
          <div className="header-drawer-grid header-drawer-grid-wide">
            <a className="header-menu-panel" href="#">History</a>
            <a className="header-menu-panel" href="#">Watchlist</a>
          </div>
        </div>
      </aside>

      <aside className={accountDrawerClass}>
        <div className="header-drawer-top">
          <h2 className="header-drawer-title">Account</h2>
          <button
            type="button"
            className="header-drawer-close"
            aria-label="Close account panel"
            onClick={() => setAccountOpen(false)}
          >
            x
          </button>
        </div>

        <div className="header-account-body">
          <div className="header-account-toggle">
            <button
              type="button"
              className={accountMode === "signin" ? "header-account-tab active" : "header-account-tab"}
              onClick={() => setAccountMode("signin")}
            >
              Sign In
            </button>
            <button
              type="button"
              className={accountMode === "signup" ? "header-account-tab active" : "header-account-tab"}
              onClick={() => setAccountMode("signup")}
            >
              Create Account
            </button>
          </div>

          <div className="header-account-copy">
            <h3>{accountMode === "signin" ? "Welcome back" : "Create your account"}</h3>
            <p>
              {accountMode === "signin"
                ? "Sign in to continue watching, manage your list, and pick up where you left off."
                : "Join now to build a watchlist, save your history, and unlock a personal experience."}
            </p>
          </div>

          <form className="header-account-form">
            {accountMode === "signup" ? (
              <label className="header-account-field">
                <span>Full Name</span>
                <input type="text" placeholder="Enter your full name" />
              </label>
            ) : null}

            <label className="header-account-field">
              <span>Email</span>
              <input type="email" placeholder="Enter your email" />
            </label>

            <label className="header-account-field">
              <span>Password</span>
              <input type="password" placeholder="Enter your password" />
            </label>

            {accountMode === "signup" ? (
              <label className="header-account-field">
                <span>Confirm Password</span>
                <input type="password" placeholder="Confirm your password" />
              </label>
            ) : null}

            <button type="button" className="header-account-submit">
              {accountMode === "signin" ? "Sign In" : "Create Account"}
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}

export default Header;
