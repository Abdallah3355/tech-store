import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [searchTerm, setSearchTerm] = useState("");

  // ✅ ADD TOKEN FUNCTION
  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  };

  // ✅ FETCH USERS WITH TOKEN
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("http://localhost:5000/api/users", {
        headers: getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok) {
        const msg = data.message || "Failed to load users";
        setError(msg);
        toast.error(msg);
        return;
      }

      setUsers(data.users || []);
    } catch (err) {
      const msg = "Unable to connect to the server.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ✅ UPDATE ROLE WITH TOKEN
  const handleRoleChange = async (userId, newRole) => {
    try {
      setMessage("");
      setMessageType("");

      const response = await fetch(
        `http://localhost:5000/api/users/${userId}/role`,
        {
          method: "PUT",
          headers: getAuthHeaders(),
          body: JSON.stringify({ role: newRole }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        const msg = data.message || "Failed to update role";
        setMessage(msg);
        setMessageType("danger");
        toast.error(msg);
        return;
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId ? { ...u, role: newRole } : u
        )
      );

      setMessage("Role updated successfully.");
      setMessageType("success");
      toast.success("Role updated successfully.");
    } catch (err) {
      const msg = "Server error.";
      setMessage(msg);
      setMessageType("danger");
      toast.error(msg);
    }
  };

  const filteredUsers = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return users.filter((u) =>
      (u.full_name || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q) ||
      (u.phone || "").toLowerCase().includes(q)
    );
  }, [users, searchTerm]);

  const totalUsers = users.length;
  const adminCount = users.filter((u) => u.role === "admin").length;
  const customerCount = users.filter((u) => u.role === "customer").length;

  const formatDate = (d) => (d ? new Date(d).toLocaleDateString() : "-");

  const getRoleBadge = (role) => {
    if (role === "admin") return "bg-danger";
    if (role === "customer") return "bg-primary";
    return "bg-secondary";
  };

  return (
    <div className="container py-5 dark-page">
      <div className="mb-4">
        <h2 className="fw-bold">Manage Users</h2>
        <p className="dark-muted mb-0">View and manage user roles</p>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {message && <div className={`alert alert-${messageType}`}>{message}</div>}

      <div className="row g-4 mb-4">
        <div className="col-md-4">
          <div className="card dark-card admin-hover-card p-4">
            <p className="dark-muted small">Total Users</p>
            <h3>{totalUsers}</h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card dark-card admin-hover-card p-4">
            <p className="dark-muted small">Admins</p>
            <h3 className="text-danger">{adminCount}</h3>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card dark-card admin-hover-card p-4">
            <p className="dark-muted small">Customers</p>
            <h3 className="text-primary">{customerCount}</h3>
          </div>
        </div>
      </div>

      <div className="card dark-card admin-hover-card">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between mb-4 flex-column flex-md-row gap-3">
            <h4 className="mb-0">Users List</h4>

            <input
              className="form-control dark-input"
              placeholder="Search..."
              style={{ maxWidth: "300px" }}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="text-center">Loading...</div>
          ) : (
            <div className="table-responsive">
              <table className="table dark-table align-middle admin-table-row-hover">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Address</th>
                    <th>Role</th>
                    <th>Change</th>
                    <th>Joined</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((u) => (
                      <tr key={u.id}>
                        <td className="fw-semibold">{u.full_name}</td>
                        <td>{u.email}</td>
                        <td>{u.phone || "-"}</td>
                        <td className="dark-muted">{u.address || "-"}</td>

                        <td>
                          <span className={`badge ${getRoleBadge(u.role)}`}>
                            {u.role}
                          </span>
                        </td>

                        <td>
                          <select
                            className="form-select form-select-sm dark-select admin-action-btn"
                            value={u.role}
                            onChange={(e) =>
                              handleRoleChange(u.id, e.target.value)
                            }
                          >
                            <option value="customer">customer</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>

                        <td>{formatDate(u.created_at)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="text-center dark-muted">
                        No users found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ManageUsers;