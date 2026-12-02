import { useState } from "react";
import { Link } from "react-router-dom";
import "../App.css";

// Temporary sample data for frontend development

 const books = [
  {
    id: 1,
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "Programming",
    coverUrl: "https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg",
  },
  {
    id: 2,
    title: "The Pragmatic Programmer",
    author: "Andrew Hunt",
    category: "Programming",
    coverUrl: "https://covers.openlibrary.org/b/isbn/9780135957059-L.jpg",
  },
  {
    id: 3,
    title: "Atomic Habits",
    author: "James Clear",
    category: "Personal Growth",
    coverUrl: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
  },
  {
    id: 4,
    title: "Introduction to Algorithms",
    author: "Thomas H. Cormen",
    category: "Technology",
    coverUrl: "https://covers.openlibrary.org/b/isbn/9780262046305-L.jpg",
  },
];

function HomePage() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", "Programming", "Technology", "Personal Growth"];

  const filteredBooks = books.filter((book) => {
    const matchesSearch =
      book.title.toLowerCase().includes(search.toLowerCase()) ||
      book.author.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" || book.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="app homepage">

      {/* Navigation */}
      <header className="navbar">
        <Link to="/" className="brand">
          <img
            src="/images/SmartShelflogo2.jpeg"
            alt="SmartShelf Logo"
            className="brand-logo"
          />
          <span>SmartShelf</span>
        </Link>

        <nav className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/explore">Explore Books</Link>
          <Link to="/about">About</Link>
        </nav>

        <div className="nav-actions">
          <Link to="/login" className="login-link">
            Login
          </Link>

          <Link to="/register" className="signup-button">
            Get Started <span>→</span>
          </Link>
        </div>
      </header>

      <main>

        {/* Hero Section */}
        <section className="hero-section home-hero" id="home">

          <div className="hero-content">
            <span className="eyebrow">
              YOUR UNIVERSITY LIBRARY, REIMAGINED
            </span>

            <h1>
              A world of knowledge,
              <span> just a page away.</span>
            </h1>

            <p>
              Discover books, explore new subjects, and find the knowledge
              you need. SmartShelf makes your university library experience
              smarter and easier.
            </p>

            <div className="hero-buttons">
              <Link to="/explore" className="primary-button">
                Explore Books <span>→</span>
              </Link>

              <a href="#about" className="secondary-button">
                Discover SmartShelf
              </a>
            </div>

            <div className="hero-note">
              <span>✦</span> Discover. Learn. Borrow.
            </div>
          </div>

          <div className="hero-visual home-hero-visual">
            <div className="decorative-circle"></div>

            <div className="hero-floating-card hero-card-back">
              <span>READ</span>
            </div>

            <div className="book-card hero-main-card">
              <div className="book-placeholder">
                <span>KNOWLEDGE</span>
                <strong>BEGINS HERE.</strong>
              </div>

              <div className="book-caption">
  
            <span>Your next discovery awaits.</span>
                <strong>Explore something new.</strong>
              </div>
            </div>

            <div className="hero-floating-card hero-card-front">
              <span>✦</span>
              <div>
                <strong>Explore</strong>
                <small>Discover new ideas</small>
              </div>
            </div>
          </div>

        </section>

       
       

        {/* Discovery Highlights */}
        <section className="home-highlights">
          <div className="highlight-item">
            <span className="highlight-icon">⌕</span>
            <div>
              <h3>Discover Books</h3>
              <p>Find resources for your learning journey.</p>
            </div>
          </div>

          <div className="highlight-item">
            <span className="highlight-icon">✦</span>
            <div>
              <h3>Smart Recommendations</h3>
              <p>Explore books related to your interests.</p>
            </div>
          </div>

          <div className="highlight-item">
            <span className="highlight-icon">▤</span>
            <div>
              <h3>Library Made Easier</h3>
              <p>Discover and access library resources.</p>
            </div>
          </div>
        </section>

        {/* Book Discovery Section */}
        <section className="explore-section home-explore" id="explore">

          <span className="eyebrow">EXPLORE THE COLLECTION</span>

          <h2>Find your next favourite book</h2>

          <p>
            From technology to personal development, discover books
            that inspire you to learn more.
          </p>

          <div className="book-search">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search by book title or author..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="category-filters">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  selectedCategory === category
                    ? "category-button active"
                    : "category-button"
                }
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="books-grid">
            {filteredBooks.length > 0 ? (
              filteredBooks.map((book) => (
                <article className="featured-book" key={book.id}>
                  <div className="book-cover">
                <img
                 src={book.coverUrl}
                 alt={book.title}
                 onError={(e) => {
                  e.target.style.display = "none";
                 }}
                 />
                 </div>

                  <div className="book-info">
                    <span className="book-category">
                      {book.category}
                    </span>

                    <h3>{book.title}</h3>

                    <p>{book.author}</p>

                    <span className="view-book-details">
                      Explore book <span>→</span>
                    </span>
                  </div>
                </article>
              ))
            ) : (
              <p className="no-books">
                No books found. Try another search.
              </p>
            )}
          </div>

          <Link to="/explore" className="home-view-all">
            View All Books <span>→</span>
          </Link>

        </section>

        {/* About Section */}
        <section className="about-section home-about" id="about">

          <span className="eyebrow">ABOUT OUR PLATFORM</span>

          <h2>More than a library catalogue</h2>

          <p>
            SmartShelf is an AI-powered library discovery and recommendation
            system designed to make finding knowledge easier. Explore
            resources, discover relevant books, and make your university
            library experience more convenient.
          </p>

          <Link to="/explore" className="primary-button">
            Start Exploring <span>→</span>
          </Link>

        </section>

      </main>

      {/* Footer */}
      <footer className="home-footer">
        <div className="footer-content">

          <div className="footer-brand">
            <Link to="/" className="brand">
              <img
                src="/images/SmartShelflogo2.jpeg"
                alt="SmartShelf Logo"
                className="brand-logo"
              />
              <span>SmartShelf</span>
            </Link>

            <p>
              Discover. Learn. Borrow.
              <br />
              Your intelligent library companion.
            </p>
          </div>

          <div className="footer-links">
            <h3>Explore</h3>
            <Link to="/">Home</Link>
            <Link to="/explore">Explore Books</Link>
            <Link to="/about">About</Link>
          </div>

          <div className="footer-links">
            <h3>Your Account</h3>
            <Link to="/login">Login</Link>
            <Link to="/register">Get Started</Link>
          </div>

        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} SmartShelf. All rights reserved.
          </p>
          <span>University Library Discovery System</span>
        </div>
      </footer>

    </div>
  );
}

export default HomePage;