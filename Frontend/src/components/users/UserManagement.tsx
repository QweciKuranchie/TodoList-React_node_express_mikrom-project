import { useEffect, useState } from "react";
import { configuration } from "../../constantes/configuration";
import { authFetch } from "../../helpers/api.helper";
import "./UserManagement.css";

function UserManagement({ currentUserId }) {
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState("");
  const [userQuery, setUserQuery] = useState("");

  const [createForm, setCreateForm] = useState({
    email: "",
    password: "",
    role: "USER",
  });
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");

  const [editingUserId, setEditingUserId] = useState(null);
  const [editForm, setEditForm] = useState({
    email: "",
    name: "",
    role: "USER",
  });

  const fetchUsers = async () => {
    setUsersLoading(true);
    setUsersError("");

    try {
      const res = await authFetch(`${configuration.API_BASE_URL}/user`, {
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to fetch users");
      }
      const list = Array.isArray(data) ? data : [];
      setUsers(list);
      return list;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to fetch users";
      setUsersError(message);
      return [];
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter((user) => {
    const query = userQuery.trim().toLowerCase();
    if (!query) return true;
    const values = [
      user?.email,
      user?.name,
      user?.role,
      user?.id?.toString?.(),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return values.includes(query);
  });

  const handleCreateChange = (e) => {
    const { name, value } = e.target;
    setCreateForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreateError("");
    setCreateSuccess("");

    if (!createForm.email.trim()) {
      setCreateError("Email is required.");
      return;
    }
    if (!createForm.password || createForm.password.length < 6) {
      setCreateError("Password must be at least 6 characters.");
      return;
    }

    try {
      const res = await fetch(`${configuration.API_BASE_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: createForm.email.trim(),
          password: createForm.password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to create user");
      }

      let list = await fetchUsers();

      if (createForm.role === "ADMIN") {
        const created = list.find(
          (item) => item.email === createForm.email.trim()
        );
        if (created) {
          await handleUpdateUser(created.id, { role: "ADMIN" });
          list = await fetchUsers();
        }
      }

      setCreateSuccess("User created successfully.");
      setCreateForm({ email: "", password: "", role: "USER" });
      setUsers(list);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to create user";
      setCreateError(message);
    }
  };

  const handleEditClick = (user) => {
    setEditingUserId(user.id);
    setEditForm({
      email: user.email || "",
      name: user.name || "",
      role: user.role || "USER",
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdateUser = async (userId, updatesOverride) => {
    const payload = updatesOverride || editForm;

    const res = await authFetch(`${configuration.API_BASE_URL}/user/${userId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error || data?.message || "Failed to update user");
    }
    return data;
  };

  const handleSaveEdit = async (userId) => {
    try {
      const updated = await handleUpdateUser(userId);
      if (updated) {
        setUsers((prev) =>
          prev.map((item) => (item.id === userId ? updated : item))
        );
      }
      setEditingUserId(null);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update user";
      setUsersError(message);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Delete this user and their tasks?")) return;

    try {
      const res = await authFetch(`${configuration.API_BASE_URL}/user/${userId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to delete user");
      }
      setUsers((prev) => prev.filter((item) => item.id !== userId));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to delete user";
      setUsersError(message);
    }
  };

  return (
    <section className="user-management">
      <div className="user-management-header">
        <div>
          <h2>Users</h2>
          <p>Search, edit, delete, and add users.</p>
        </div>
        <button className="refresh-button" onClick={fetchUsers}>
          Refresh
        </button>
      </div>

      <div className="user-management-grid">
        <div className="user-card">
          <h3>Add User</h3>
          <form onSubmit={handleCreateUser} className="user-form">
            <label>
              Email
              <input
                type="email"
                name="email"
                value={createForm.email}
                onChange={handleCreateChange}
                placeholder="user@example.com"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                name="password"
                value={createForm.password}
                onChange={handleCreateChange}
                minLength={6}
                required
              />
            </label>
            <label>
              Role
              <select
                name="role"
                value={createForm.role}
                onChange={handleCreateChange}
              >
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </label>
            {createError && <div className="form-error">{createError}</div>}
            {createSuccess && (
              <div className="form-success">{createSuccess}</div>
            )}
            <button type="submit" className="primary-button">
              Create User
            </button>
          </form>
        </div>

        <div className="user-card">
          <div className="user-card-header">
            <h3>All Users</h3>
            <input
              type="search"
              placeholder="Search users..."
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
            />
          </div>

          {usersLoading ? (
            <div className="list-status">Loading users...</div>
          ) : usersError ? (
            <div className="list-status error">{usersError}</div>
          ) : filteredUsers.length === 0 ? (
            <div className="list-status">No users found.</div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Email</th>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((item) => (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>
                        {editingUserId === item.id ? (
                          <input
                            type="email"
                            name="email"
                            value={editForm.email}
                            onChange={handleEditChange}
                          />
                        ) : (
                          item.email
                        )}
                      </td>
                      <td>
                        {editingUserId === item.id ? (
                          <input
                            type="text"
                            name="name"
                            value={editForm.name}
                            onChange={handleEditChange}
                            placeholder="-"
                          />
                        ) : (
                          item.name || "-"
                        )}
                      </td>
                      <td>
                        {editingUserId === item.id ? (
                          <select
                            name="role"
                            value={editForm.role}
                            onChange={handleEditChange}
                          >
                            <option value="USER">USER</option>
                            <option value="ADMIN">ADMIN</option>
                          </select>
                        ) : (
                          item.role || "USER"
                        )}
                      </td>
                      <td>
                        {editingUserId === item.id ? (
                          <div className="row-actions">
                            <button
                              type="button"
                              className="primary-button"
                              onClick={() => handleSaveEdit(item.id)}
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              className="secondary-button"
                              onClick={() => setEditingUserId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="row-actions">
                            <button
                              type="button"
                              className="secondary-button"
                              onClick={() => handleEditClick(item)}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              className="danger-button"
                              disabled={item.id === currentUserId}
                              onClick={() => handleDeleteUser(item.id)}
                              title={
                                item.id === currentUserId
                                  ? "You cannot delete your own account"
                                  : "Delete user"
                              }
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default UserManagement;
