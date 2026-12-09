import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Users, Mail, Phone, ArrowLeft } from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

function AdminUsers() {
  const { user: currentUser } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/admin/users");
      setUsers(response.data.users || response.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRoleChange = async (userId, nextRole) => {
    try {
      setUpdatingId(userId);
      const response = await api.patch(`/admin/users/${userId}/role`, {
        role: nextRole,
      });
      const updated = response.data.user;
      setUsers((previous) =>
        previous.map((item) =>
          item._id === userId ? { ...item, role: updated.role } : item
        )
      );
      toast.success(`Updated user role to ${updated.role}.`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Unable to update user role.");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      user.email?.toLowerCase().includes(search.toLowerCase()) ||
      user.phone?.includes(search);

    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="admin-users container">
      <div className="admin-users-header">
        <div>
          <Link to="/admin/dashboard" className="back-link">
            <ArrowLeft size={16} /> Back to Admin Dashboard
          </Link>
          <h1>User Management</h1>
          <p>View and manage registered RentNest accounts and roles.</p>
        </div>
        <div className="admin-users-count">
          <Users size={20} />
          <span>{users.length} Accounts</span>
        </div>
      </div>

      <div className="admin-users-filters">
        <div className="admin-users-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="all">All Roles</option>
          <option value="user">Users</option>
          <option value="owner">Owners</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {loading ? (
        <p>Loading users...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : filteredUsers.length === 0 ? (
        <p>No matching accounts found.</p>
      ) : (
        <div className="admin-users-table-wrapper">
          <table className="admin-users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Registered</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => {
                const isSelf =
                  user._id === currentUser?._id || user._id === currentUser?.id;

                return (
                  <tr key={user._id}>
                    <td>{user.fullName || "N/A"}</td>
                    <td>
                      <span className="inline-icon-text">
                        <Mail size={15} />
                        {user.email}
                      </span>
                    </td>
                    <td>
                      <span className="inline-icon-text">
                        <Phone size={15} />
                        {user.phone || "Not set"}
                      </span>
                    </td>
                    <td>
                      <select
                        className={`role-select role-badge ${user.role}`}
                        value={user.role}
                        disabled={isSelf || updatingId === user._id}
                        title={
                          isSelf
                            ? "You cannot change your own role"
                            : "Change account role"
                        }
                        onChange={(e) =>
                          handleRoleChange(user._id, e.target.value)
                        }
                      >
                        <option value="user">user</option>
                        <option value="owner">owner</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td>
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString("en-IN")
                        : "N/A"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
