import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen } from "lucide-react";

import DashboardLayout from "../../components/dashboard/DashboardLayout";
import EmptyState from "../../components/common/EmptyState";
import LoadingSpinner from "../../components/common/LoadingSpinner";

import { getMyBorrowings } from "../../services/studentService";

import "./MyBorrowingsPage.css";

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatus = (item) => {
  if (item.status === "lost") return "Lost";
  if (item.status === "returned" || item.returned_at) return "Returned";

  return item.status;
};

function ReadingHistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyBorrowings()
      .then((data) => {
        const completedRecords = data.borrowings.filter(
          (item) => !item.is_active
        );

        setHistory(completedRecords);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout
      role="student"
      title="Reading History"
      activeItem="Reading History"
    >
      <section className="borrow-heading">
        <h1>Reading History</h1>
        <p>
          View the books you previously borrowed from the library.
        </p>
      </section>

      {error && <p className="borrow-error">{error}</p>}

      {loading ? (
        <LoadingSpinner message="Loading reading history..." />
      ) : history.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No reading history yet"
          message="Your completed borrowing records will appear here."
        />
      ) : (
        <>
          <div className="borrow-summary">
            <div className="borrow-summary-card">
              <strong>{history.length}</strong>
              <span>Completed borrowing records</span>
            </div>
          </div>

          <h2 className="borrow-group">Previously borrowed books</h2>

          <div className="borrow-table-wrapper">
            <table className="borrow-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>Borrowed</th>
                  <th>Due</th>
                  <th>Returned</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {history.map((item) => (
                  <tr key={item.borrowing_id}>
                    <td>
                      <Link to={`/student/books/${item.book_id}`}>
                        {item.title}
                      </Link>
                    </td>
                    <td>{formatDate(item.borrowed_at)}</td>
                    <td>{formatDate(item.due_date)}</td>
                    <td>{formatDate(item.returned_at)}</td>
                    <td>{getStatus(item)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}

export default ReadingHistoryPage;
