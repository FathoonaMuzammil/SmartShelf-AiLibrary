import { useState } from "react";
import { Link } from "react-router-dom";
import {
  HelpCircle,
  Search,
  GraduationCap,
  MessageCircle,
  BookOpen,
  Headphones,
  User,
  ChevronDown,
} from "lucide-react";

import DashboardLayout from "../components/dashboard/DashboardLayout";
import { getValidSession } from "../services/authUtils";
import "./HelpSupportPage.css";

const faqData = [
  {
    category: "General",
    questions: [
      {
        question: "What is SmartShelf?",
        answer:
          "SmartShelf is an AI-powered library discovery and recommendation system. It helps users discover books, access library services and explore learning resources.",
      },
      {
        question: "How can I access my account?",
        answer:
          "Log in using your registered university account details. You can access your dashboard, profile and available services according to your assigned role.",
      },
      {
        question: "What should I do if I cannot log in?",
        answer:
          "Check that your login details are correct. If the problem continues, contact the university library support desk through its official support channels.",
      },
    ],
  },
  {
    category: "Books and Library",
    questions: [
      {
        question: "How can I find a book?",
        answer:
          "Open the book discovery or browsing section. You can explore the catalogue and use the available search options to find books.",
      },
      {
        question: "How can I check book availability?",
        answer:
          "Open the relevant book details page to view its available information and borrowing or reservation options.",
      },
      {
        question: "What should I do if a book is unavailable?",
        answer:
          "Check the book details again later or contact the library support desk for assistance.",
      },
    ],
  },
  {
    category: "Student Portal",
    questions: [
      {
        question: "How can I view my borrowed books?",
        answer:
          "Open My Borrowings from the Student Dashboard sidebar to view your borrowing information and relevant due dates.",
      },
      {
        question: "How can I view my reservations?",
        answer:
          "Open Reservations from your Student Dashboard to view your reservation information and status.",
      },
      {
        question: "What is the AI Assistant?",
        answer:
          "The AI Assistant helps students explore learning-related questions and discover useful information through the SmartShelf platform.",
      },
    ],
  },
  {
    category: "Lecturer Portal",
    questions: [
      {
        question: "How can I recommend a book to students?",
        answer:
          "Open Create Recommendation from the Lecturer Dashboard. Select the relevant book and provide the required recommendation information.",
      },
      {
        question: "Where can I view student feedback?",
        answer:
          "Open Student Feedback from the Lecturer Dashboard to view available student ratings and feedback.",
      },
      {
        question: "How can I manage my recommendations?",
        answer:
          "Open My Recommendations to view and manage the recommendations you have created.",
      },
    ],
  },
  {
    category: "Librarian Portal",
    questions: [
      {
        question: "How can I manage library books?",
        answer:
          "Open Manage Books from the Librarian Dashboard to access the available book management features.",
      },
      {
        question: "Where can I manage borrowing records?",
        answer:
          "Open Borrowings from the Librarian Dashboard to view and manage borrowing records.",
      },
      {
        question: "Where can I view library reports?",
        answer:
          "Open Reports from the Librarian Dashboard to access the available library reporting features.",
      },
    ],
  },
];

function HelpSupportPage() {
  const session = getValidSession();
  const storedUser = session?.user;

  const storedRole = storedUser?.role?.toLowerCase() || "student";
  const role = storedRole === "admin" ? "librarian" : storedRole;
  const roleName = role.charAt(0).toUpperCase() + role.slice(1);

  const [searchTerm, setSearchTerm] = useState("");

  const filteredFaqs = faqData
    .map((section) => ({
      ...section,
      questions: section.questions.filter(
        (item) =>
          item.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.answer.toLowerCase().includes(searchTerm.toLowerCase()) ||
          section.category.toLowerCase().includes(searchTerm.toLowerCase()),
      ),
    }))
    .filter((section) => section.questions.length > 0);

  const dashboardPath =
    role === "lecturer"
      ? "/lecturer/dashboard"
      : role === "librarian"
        ? "/librarian/dashboard"
        : "/student/dashboard";

  const booksPath =
    role === "lecturer"
      ? "/lecturer/books"
      : role === "librarian"
        ? "/librarian/books"
        : "/student/discover";

  const quickLinks = [
    {
      title: "Find Books",
      description: "Explore the library catalogue and discover books.",
      icon: Search,
      path: booksPath,
    },
    {
      title: "My Dashboard",
      description: "Return to your personal dashboard.",
      icon: User,
      path: dashboardPath,
    },
  ];

  return (
    <DashboardLayout
      role={role}
      title="Help & Support"
      activeItem="Help & Support"
    >
      <div className="help-page">
        <section className="help-hero">
          <div className="help-hero-content">
            <span className="help-eyebrow">
              <HelpCircle size={15} />
              SMARTSHELF SUPPORT CENTRE
            </span>

            <h1>How can we help you?</h1>

            <p>
              Find answers to common questions and learn how to use SmartShelf
              library services.
            </p>

            <div className="help-search">
              <Search size={20} />
              <input
                type="search"
                placeholder="Search for help and answers..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                aria-label="Search frequently asked questions"
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <div className="help-hero-icon">
            <Headphones size={76} strokeWidth={1.3} />
          </div>
        </section>

        <section className="help-welcome">
          <div className="help-welcome-icon">
            <GraduationCap size={24} />
          </div>

          <div>
            <h2>Welcome to SmartShelf Support!</h2>
            <p>
              You are viewing the Help & Support centre as a{" "}
              <strong>{roleName}</strong>. Find guidance for your portal below.
            </p>
          </div>
        </section>

        <section className="help-section">
          <div className="help-section-heading">
            <h2>Quick Help</h2>
            <p>Quick access to useful sections of SmartShelf.</p>
          </div>

          <div className="help-quick-grid">
            {quickLinks.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  to={item.path}
                  className="help-quick-card"
                  key={item.title}
                >
                  <span className="help-quick-icon">
                    <Icon size={23} />
                  </span>

                  <span className="help-quick-text">
                    <strong>{item.title}</strong>
                    <small>{item.description}</small>
                  </span>

                  <ChevronDown className="help-quick-arrow" size={19} />
                </Link>
              );
            })}
          </div>
        </section>

        <section className="help-section">
          <div className="help-section-heading">
            <h2>Frequently Asked Questions</h2>
            <p>
              Find answers about books, accounts and SmartShelf portal
              features.
            </p>
          </div>

          {filteredFaqs.length === 0 ? (
            <div className="help-no-results">
              <Search size={30} />
              <h3>No matching questions found</h3>
              <p>Try another search term to find the information you need.</p>
            </div>
          ) : (
            <div className="help-faq-list">
              {filteredFaqs.map((section) => (
                <div className="help-faq-category" key={section.category}>
                  <h3>{section.category}</h3>

                  {section.questions.map((item) => (
                    <details className="help-faq-item" key={item.question}>
                      <summary>
                        <span>{item.question}</span>
                      </summary>

                      <p>{item.answer}</p>
                    </details>
                  ))}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="help-contact">
          <div className="help-contact-icon">
            <MessageCircle size={30} />
          </div>

          <div className="help-contact-content">
            <span className="help-eyebrow">NEED MORE ASSISTANCE?</span>
            <h2>We're here to help!</h2>

            <p>
              For assistance with SmartShelf and library services, contact the
              Faculty of Technology Library at{" "}
              <a href="mailto:library.fot@sjp.ac.lk">library.fot@sjp.ac.lk</a>.
            </p>

            <p className="help-contact-note">
              Faculty of Technology Library, Dampe�Pitipana Road, Homagama.
              Visit the{" "}
              <a
                href="https://tech.sjp.ac.lk/technology-library/"
                target="_blank"
                rel="noreferrer"
              >
                official Technology Faculty Library website
              </a>{" "}
              for more information.
            </p>
          </div>

          <div className="help-contact-decoration">
            <BookOpen size={65} strokeWidth={1.2} />
          </div>
        </section>

        <footer className="help-footer">
          <div>
            <strong>SmartShelf Help & Support</strong>
            <p>Discover. Learn. Borrow.</p>
          </div>

          <span>
            Helping the university community make the most of its library.
          </span>
        </footer>
      </div>
    </DashboardLayout>
  );
}

export default HelpSupportPage;



