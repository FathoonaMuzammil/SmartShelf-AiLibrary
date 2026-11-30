import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  RefreshCw,
  Plus,
  X,
  CheckCircle2,
  AlertTriangle,
  UserRound,
  ShieldCheck,
  UserCheck,
  UserX,
  Filter,
} from "lucide-react";

import DashboardLayout from "../../components/dashboard/DashboardLayout.jsx";
import { getValidSession } from "../../services/authUtils.js";

import {
  getUsers,
  createStaffAccount,
  updateUserStatus,
} from "../../services/userManagementService.js";

import "./LibrarianUsersPage.css";

const initialForm = {
  full_name: "",
  email: "",
  password: "",
  role: "lecturer",
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const LibrarianUsersPage = () => {
  const session = getValidSession();
  const currentRole = session?.user?.role?.toLowerCase() || "librarian";
  const isAdmin = currentRole === "admin";

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  // =====================================
  // FETCH USERS
  // =====================================

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getUsers();

      setUsers(Array.isArray(response.users) ? response.users : []);
    } catch (err) {
      setError(err.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        user.full_name?.toLowerCase().includes(searchText) ||
        user.email?.toLowerCase().includes(searchText);

      const matchesRole =
        !roleFilter || user.role?.toLowerCase() === roleFilter;

      const matchesStatus =
        !statusFilter ||
        (statusFilter === "active" && Boolean(user.is_active)) ||
        (statusFilter === "inactive" && !Boolean(user.is_active));

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  // =====================================
  // CREATE STAFF ACCOUNT
  // =====================================

  const handleCreateAccount = async (e) => {
    e.preventDefault();

    setError("");
    setNotice("");

    if (
      !formData.full_name.trim() ||
      !formData.email.trim() ||
      !formData.password
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (formData.password.length < 12) {
      setError("Password must contain at least 12 characters.");
      return;
    }

    if (
      !isAdmin &&
      formData.role !== "lecturer"
    ) {
      setError("Librarians can only create lecturer accounts.");
      return;
    }

    try {
      setSaving(true);

      await createStaffAccount({
        ...formData,
        full_name: formData.full_name.trim(),
        email: formData.email.trim(),
      });

      setNotice("Staff account created successfully.");
      setFormData(initialForm);
      setShowModal(false);

      await fetchUsers();
    } catch (err) {
      setError(err.message || "Failed to create staff account.");
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // ACTIVATE / DEACTIVATE USER
  // =====================================

  const handleStatusChange = async (user) => {
    const currentlyActive = Boolean(user.is_active);
    const newStatus = !currentlyActive;

    const action = newStatus ? "activate" : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${user.full_name}'s account?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(user.user_id);
      setError("");
      setNotice("");

      await updateUserStatus(user.user_id, newStatus);

      setNotice(`User account ${action}d successfully.`);

      await fetchUsers();
    } catch (err) {
      setError(err.message || `Failed to ${action} account.`);
    } finally {
      setActionLoading(null);
    }
  };

  // =====================================
  // CLOSE MODAL
  // =====================================

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setFormData(initialForm);
  };

  // =====================================
  // RENDER
  // =====================================

  return (
    <DashboardLayout
      role="librarian"
      title="User Management"
      activeItem="User Management"
    >
      <div className="um-page">

        {/* PAGE HEADER */}

        <section className="um-header">
          <div>
            <span className="um-eyebrow">LIBRARY ADMINISTRATION</span>

            <h1>User Management</h1>

            <p>
              View registered users and manage their account access.
            </p>
          </div>

          <button
            type="button"
            className="um-primary-button"
            onClick={() => setShowModal(true)}
          >
            <Plus size={18} />
            Create Staff Account
          </button>
        </section>

        {/* NOTIFICATIONS */}

        {notice && (
          <div className="um-notice">
            <CheckCircle2 size={19} />
            <span>{notice}</span>

            <button onClick={() => setNotice("")}>
              <X size={17} />
            </button>
          </div>
        )}

        {error && (
          <div className="um-error">
            <AlertTriangle size={19} />
            <span>{error}</span>

            <button onClick={() => setError("")}>
              <X size={17} />
            </button>
          </div>
        )}

        {/* SUMMARY CARDS */}

        <section className="um-stats">

          <div className="um-stat-card">
            <div className="um-stat-icon">
              <Users size={22} />
            </div>

            <div>
              <p>Total Users</p>
              <h2>{users.length}</h2>
            </div>
          </div>

          <div className="um-stat-card">
            <div className="um-stat-icon um-active-icon">
              <UserCheck size={22} />
            </div>

            <div>
              <p>Active Accounts</p>
              <h2>
                {users.filter((user) => Boolean(user.is_active)).length}
              </h2>
            </div>
          </div>

          <div className="um-stat-card">
            <div className="um-stat-icon um-inactive-icon">
              <UserX size={22} />
            </div>

            <div>
              <p>Inactive Accounts</p>
              <h2>
                {users.filter((user) => !Boolean(user.is_active)).length}
              </h2>
            </div>
          </div>

        </section>

        {/* SEARCH AND FILTERS */}

        <section className="um-filter-section">

          <div className="um-search-box">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button onClick={() => setSearch("")}>
                <X size={17} />
              </button>
            )}
          </div>

          <div className="um-filter-control">
            <Filter size={17} />

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="">All Roles</option>
              <option value="student">Student</option>
              <option value="lecturer">Lecturer</option>
              <option value="librarian">Librarian</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className="um-filter-control">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <button
            type="button"
            className="um-refresh-button"
            onClick={fetchUsers}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={loading ? "um-spinning" : ""}
            />
            Refresh
          </button>

        </section>

        {/* USERS TABLE */}

        <section className="um-table-section">

          <div className="um-table-header">
            <div>
              <h2>Registered Users</h2>
              <p>{filteredUsers.length} users found</p>
            </div>
          </div>

          {loading ? (
            <div className="um-state">
              <RefreshCw size={30} className="um-spinning" />
              <h3>Loading users...</h3>
              <p>Please wait while we retrieve user information.</p>
            </div>
          ) : error && users.length === 0 ? (
            <div className="um-state">
              <AlertTriangle size={32} />
              <h3>Unable to load users</h3>
              <p>Please check your connection and try again.</p>

              <button onClick={fetchUsers}>
                Try Again
              </button>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="um-state">
              <UserRound size={34} />
              <h3>No users found</h3>
              <p>Try changing your search or filter options.</p>
            </div>
          ) : (
            <div className="um-table-wrapper">

              <table className="um-table">

                <thead>
                  <tr>
                    <th>USER DETAILS</th>
                    <th>ROLE</th>
                    <th>STUDENT ID</th>
                    <th>REGISTERED DATE</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => {
                    const active = Boolean(user.is_active);

                    const canManage =
                      isAdmin ||
                      ["student", "lecturer"].includes(
                        user.role?.toLowerCase()
                      );

                    const isSelf =
                      Number(user.user_id) === Number(session?.user?.user_id);

                    return (
                      <tr key={user.user_id}>

                        <td>
                          <div className="um-user-info">
                            <div className="um-avatar">
                              <UserRound size={20} />
                            </div>

                            <div>
                              <h3>{user.full_name}</h3>
                              <p>{user.email}</p>
                            </div>
                          </div>
                        </td>

                        <td>
                          <span className={`um-role ${user.role?.toLowerCase()}`}>
                            {user.role}
                          </span>
                        </td>

                        <td>{user.student_id || "—"}</td>

                        <td>{formatDate(user.created_at)}</td>

                        <td>
                          <span
                            className={`um-status ${
                              active ? "active" : "inactive"
                            }`}
                          >
                            {active ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td>
                          {canManage && !isSelf ? (
                            <button
                              type="button"
                              className={`um-action-button ${
                                active ? "deactivate" : "activate"
                              }`}
                              onClick={() => handleStatusChange(user)}
                              disabled={actionLoading === user.user_id}
                            >
                              {actionLoading === user.user_id ? (
                                <RefreshCw
                                  size={15}
                                  className="um-spinning"
                                />
                              ) : active ? (
                                <UserX size={15} />
                              ) : (
                                <UserCheck size={15} />
                              )}

                              {active ? "Deactivate" : "Activate"}
                            </button>
                          ) : (
                            <span className="um-no-action">—</span>
                          )}
                        </td>

                      </tr>
                    );
                  })}
                </tbody>

              </table>
            </div>
          )}

        </section>

        {/* CREATE STAFF MODAL */}

        {showModal && (
          <div className="um-modal-overlay" onClick={closeModal}>

            <div
              className="um-modal"
              onClick={(e) => e.stopPropagation()}
            >

              <div className="um-modal-header">
                <div>
                  <div className="um-modal-icon">
                    <ShieldCheck size={23} />
                  </div>

                  <h2>Create Staff Account</h2>

                  <p>Create a new staff account for SmartShelf.</p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  aria-label="Close modal"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleCreateAccount}>

                <div className="um-form-group">
                  <label>Full Name</label>

                  <input
                    type="text"
                    value={formData.full_name}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        full_name: e.target.value,
                      })
                    }
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="um-form-group">
                  <label>Email Address</label>

                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        email: e.target.value,
                      })
                    }
                    placeholder="Enter email address"
                    required
                  />
                </div>

                <div className="um-form-group">
                  <label>Password</label>

                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        password: e.target.value,
                      })
                    }
                    placeholder="Minimum 12 characters"
                    minLength={12}
                    required
                  />

                  <small>Password must contain at least 12 characters.</small>
                </div>

                <div className="um-form-group">
                  <label>Staff Role</label>

                  <select
                    value={formData.role}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        role: e.target.value,
                      })
                    }
                  >
                    <option value="lecturer">Lecturer</option>

                    {isAdmin && (
                      <>
                        <option value="librarian">Librarian</option>
                        <option value="admin">Admin</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="um-modal-actions">

                  <button
                    type="button"
                    className="um-cancel-button"
                    onClick={closeModal}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="um-submit-button"
                    disabled={saving}
                  >
                    {saving ? "Creating..." : "Create Account"}
                  </button>

                </div>

              </form>

            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default LibrarianUsersPage;