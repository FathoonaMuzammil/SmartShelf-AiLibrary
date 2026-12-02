import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, MapPin } from "lucide-react";

import DashboardLayout from "../../components/dashboard/DashboardLayout";
import EmptyState from "../../components/common/EmptyState";
import LoadingSpinner from "../../components/common/LoadingSpinner";

import {
  cancelReservation,
  getMyReservations,
} from "../../services/studentService";

import "./MyReservationsPage.css";

const STATUS_LABELS = {
  pending: "Pending",
  waiting: "Waiting list",
  ready_for_pickup: "Ready for pickup",
  completed: "Completed / Borrowed",
  expired: "Expired",
  cancelled: "Cancelled",
};

const ACTIVE = ["pending", "waiting", "ready_for_pickup"];
const STEPS = ["Pending", "Ready for pickup", "Borrowed"];

const getStepIndex = (status) => {
  if (status === "ready_for_pickup") return 1;
  if (status === "completed") return 2;
  return 0;
};

const formatDate = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDay = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getCoverUrl = (item) => {
  if (item.cover_image_url) return item.cover_image_url;
  if (item.isbn) {
    return `https://covers.openlibrary.org/b/isbn/${item.isbn}-L.jpg`;
  }
  return "";
};

function MyReservationsPage() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const loadReservations = () => {
    setLoading(true);
    setError("");

    getMyReservations()
      .then((data) => setReservations(data.reservations))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadReservations();
  }, []);

  const handleCancel = async (reservationId) => {
    if (!window.confirm("Cancel this reservation?")) return;

    setCancellingId(reservationId);
    setError("");

    try {
      await cancelReservation(reservationId);
      loadReservations();
    } catch (err) {
      setError(err.message);
    } finally {
      setCancellingId(null);
    }
  };

  const activeReservations = reservations.filter((item) =>
    ACTIVE.includes(item.status),
  );

  const pastReservations = reservations.filter(
    (item) => !ACTIVE.includes(item.status),
  );

  const renderProgress = (item) => {
    if (item.status === "cancelled" || item.status === "expired") {
      return (
        <p className="rv-closed">
          This reservation was {item.status}. Reserve the book again if you
          still need it.
        </p>
      );
    }

    const current = getStepIndex(item.status);

    return (
      <ol className="rv-track" aria-label="Reservation progress">
        {STEPS.map((label, index) => (
          <li
            key={label}
            className={`rv-step ${index <= current ? "done" : ""} ${
              index === current ? "current" : ""
            }`}
          >
            <span className="rv-dot">{index < current ? "✓" : index + 1}</span>
            <span className="rv-step-label">{label}</span>
          </li>
        ))}
      </ol>
    );
  };

  const renderDetails = (item) => {
    const deadlinePassed =
      item.status === "ready_for_pickup" &&
      item.pickup_deadline &&
      new Date(item.pickup_deadline) < new Date();

    return (
      <div className="rv-details">
        <p>
          <strong>Reserved on:</strong> {formatDate(item.reserved_at)}
        </p>
        <p>
          <strong>Reservation no.:</strong> #{item.reservation_id}
        </p>

        {item.status === "pending" && (
          <p className="reservation-note">
            Waiting for the librarian to allocate a copy.
          </p>
        )}

        {item.status === "waiting" && (
          <p className="reservation-note">
            All copies are borrowed. Your position in the waiting list:{" "}
            {item.queue_position}
          </p>
        )}

        {item.accession_number && (
          <p>
            <strong>Allocated copy:</strong> {item.accession_number}
            {item.shelf_location && (
              <span>
                {" "}
                · <MapPin size={13} /> {item.shelf_location}
              </span>
            )}
          </p>
        )}

        {item.status === "ready_for_pickup" && (
          <div className="rv-pickup">
            <p>
              <strong>Ready for pickup</strong>
              {item.ready_at ? ` since ${formatDate(item.ready_at)}` : ""}.
            </p>
            {item.pickup_deadline && (
              <p>
                <strong>Collect before:</strong>{" "}
                {formatDate(item.pickup_deadline)}
              </p>
            )}
            {deadlinePassed && (
              <p className="reservation-error">
                The pickup deadline has passed. Please contact the library.
              </p>
            )}
            <p className="reservation-muted">
              Visit the library and show your student ID or reservation number.
              The librarian will confirm your pickup.
            </p>
          </div>
        )}

        {item.status === "completed" && item.borrowed_at && (
          <div className="rv-pickup">
            <p>
              <strong>Borrowed on:</strong> {formatDay(item.borrowed_at)}
            </p>
            <p>
              <strong>Due date:</strong> {formatDay(item.due_date)}
            </p>
            {item.returned_at ? (
              <p>
                <strong>Returned on:</strong> {formatDay(item.returned_at)}
              </p>
            ) : (
              <p className="reservation-muted">
                See <Link to="/student/borrowings">My Borrowings</Link> to
                renew or track this book.
              </p>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderCard = (item) => (
    <article className="rv-card" key={item.reservation_id}>
      <div className="rv-cover">
        <span>{item.title}</span>
        <img
          src={getCoverUrl(item)}
          alt={`${item.title} cover`}
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      </div>

      <div className="rv-body">
        <div className="rv-top">
          <div>
            <Link to={`/student/books/${item.book_id}`}>
              <h3>{item.title}</h3>
            </Link>
            <p className="reservation-muted">{item.authors}</p>
          </div>

          <span className={`reservation-status status-${item.status}`}>
            {STATUS_LABELS[item.status] || item.status}
          </span>
        </div>

        {renderProgress(item)}
        {renderDetails(item)}

        {ACTIVE.includes(item.status) && (
          <button
            type="button"
            className="reservation-cancel"
            onClick={() => handleCancel(item.reservation_id)}
            disabled={cancellingId === item.reservation_id}
          >
            {cancellingId === item.reservation_id
              ? "Cancelling..."
              : "Cancel reservation"}
          </button>
        )}
      </div>
    </article>
  );

  return (
    <DashboardLayout
      role="student"
      title="Reservations"
      activeItem="Reservations"
    >
      <section className="reservation-heading">
        <h1>My Reservations</h1>
        <p>Track each reservation from request to pickup.</p>
      </section>

      {error && <p className="reservation-error">{error}</p>}

      {loading ? (
        <LoadingSpinner message="Loading reservations..." />
      ) : reservations.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No reservations yet"
          message="Find a book in Discover Books and reserve it."
        />
      ) : (
        <>
          <h2 className="reservation-group">Active</h2>

          {activeReservations.length === 0 ? (
            <p className="reservation-muted">No active reservations.</p>
          ) : (
            <div className="reservation-list">
              {activeReservations.map(renderCard)}
            </div>
          )}

          {pastReservations.length > 0 && (
            <>
              <h2 className="reservation-group">History</h2>
              <div className="reservation-list">
                {pastReservations.map(renderCard)}
              </div>
            </>
          )}
        </>
      )}
    </DashboardLayout>
  );
}

export default MyReservationsPage;