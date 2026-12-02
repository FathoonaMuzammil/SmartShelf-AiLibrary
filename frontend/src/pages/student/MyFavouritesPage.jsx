import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Heart } from "lucide-react";

import DashboardLayout from "../../components/dashboard/DashboardLayout";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import LoadingSpinner from "../../components/common/LoadingSpinner";

import { getFavourites, removeFavourite } from "../../services/studentService";

import "./MyFavouritesPage.css";

const getCoverUrl = (book) => {
  if (book.cover_image_url) return book.cover_image_url;
  if (book.isbn) {
    return `https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg?default=false`;
  }
  return "";
};

function BookCover({ book }) {
  const [failed, setFailed] = useState(false);
  const url = getCoverUrl(book);

  return (
    <div className="fav-cover">
      {url && !failed ? (
        <img
          src={url}
          alt={`${book.title} cover`}
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="fav-cover-placeholder">
          <BookOpen size={32} aria-hidden="true" />
          <span>{book.title}</span>
        </div>
      )}
    </div>
  );
}

function MyFavouritesPage() {
  const [favourites, setFavourites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    getFavourites()
      .then((data) => {
        if (!cancelled) setFavourites(data.favourites);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleRemove = async (bookId) => {
    setRemovingId(bookId);
    setError("");

    try {
      await removeFavourite(bookId);
      setFavourites((current) =>
        current.filter((item) => item.book_id !== bookId)
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <DashboardLayout
      role="student"
      title="My Favourites"
      activeItem="My Favourites"
    >
      {loading && <LoadingSpinner message="Loading your favourites..." />}

      {!loading && error && <p className="fav-error">{error}</p>}

      {!loading && favourites.length === 0 && !error && (
        <>
          <EmptyState
            icon={Heart}
            title="No favourite books yet"
            message="Tap the heart on a book's page to save it here."
          />
          <p className="fav-link-row">
            <Link to="/student/discover">Discover books</Link>
          </p>
        </>
      )}

      {!loading && favourites.length > 0 && (
        <>
          <p className="fav-count">
            {favourites.length} saved {favourites.length === 1 ? "book" : "books"}
          </p>

          <div className="fav-grid">
            {favourites.map((book) => (
              <article className="fav-card" key={book.favourite_id}>
                <BookCover book={book} />

                <h3>{book.title}</h3>
                <p className="fav-authors">{book.authors}</p>

                <StatusBadge
                  status={
                    Number(book.available_copies) > 0
                      ? "Available"
                      : "Unavailable"
                  }
                />

                <div className="fav-actions">
                  <Link to={`/student/books/${book.book_id}`}>View details</Link>
                  <button
                    type="button"
                    onClick={() => handleRemove(book.book_id)}
                    disabled={removingId === book.book_id}
                  >
                    {removingId === book.book_id ? "Removing..." : "Remove"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}

export default MyFavouritesPage;