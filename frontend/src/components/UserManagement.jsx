import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Search,
  User,
  Mail,
  Calendar,
  Users,
} from "lucide-react";
import { userAPI } from "../services/api";
import toast from "react-hot-toast";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await userAPI.getAllUsers();
      setUsers(response.users || []);
    } catch (error) {
      console.error(error);
      toast.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      await userAPI.createUser(formData);
      toast.success("User created");
      setShowCreateForm(false);
      setFormData({ name: "", email: "", password: "" });
      fetchUsers();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.error || "Failed to create user");
    }
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    try {
      const params = editingUser.id
        ? { id: editingUser.id }
        : { email: editingUser.email };
      await userAPI.updateUser(params, formData);
      toast.success("User updated");
      setEditingUser(null);
      setFormData({ name: "", email: "", password: "" });
      fetchUsers();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.error || "Failed to update user");
    }
  };

  const handleDeleteUser = async (user) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      const params = user.id ? { id: user.id } : { email: user.email };
      await userAPI.deleteUser(params);
      toast.success("User deleted");
      fetchUsers();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.error || "Failed to delete user");
    }
  };

  const startEdit = (user) => {
    setEditingUser(user);
    setFormData({ name: user.name, email: user.email, password: "" });
    setShowCreateForm(false);
  };

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-60">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* HEADER */}
      <div className="text-center">
        <h1 className="text-5xl font-extrabold bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent mb-3">
          User Management
        </h1>
        <p className="text-lg text-gray-400">
          Manage system users with advanced controls
        </p>
      </div>

      {/* SEARCH BAR + CREATE BUTTON */}
      <div className="card p-6 flex flex-col sm:flex-row justify-between items-center gap-6">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="form-input pl-10 w-full rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <button
          onClick={() => {
            setShowCreateForm(true);
            setEditingUser(null);
            setFormData({ name: "", email: "", password: "" });
          }}
          className="btn btn-primary flex items-center rounded-xl px-5 py-2 shadow-md hover:shadow-lg"
        >
          <Plus className="h-5 w-5 mr-2" /> Add User
        </button>
      </div>

      {/* CREATE / EDIT FORM */}
      {(showCreateForm || editingUser) && (
        <div className="card animate-fadeInUp shadow-lg overflow-hidden">
          <div className="p-8">
            <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
              {editingUser ? "Edit User" : "Create New User"}
            </h2>

            <form
              onSubmit={editingUser ? handleUpdateUser : handleCreateUser}
              className="space-y-8"
            >
              <div className="grid sm:grid-cols-2 gap-8">
                {/* NAME */}
                <div className="space-y-2">
                  <label className="form-label flex items-center gap-2 text-gray-700 font-medium">
                    <User className="h-4 w-4 text-blue-500" />
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="form-input rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Type full name"
                  />
                </div>

                {/* EMAIL */}
                <div className="space-y-2">
                  <label className="form-label flex items-center gap-2 text-gray-700 font-medium">
                    <Mail className="h-4 w-4 text-blue-500" />
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="form-input rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter a valid email"
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="space-y-2">
                <label className="form-label text-gray-700 font-medium">
                  Password
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="form-input rounded-xl border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder={
                    editingUser
                      ? "Leave blank to keep current password"
                      : "Minimum 8 characters"
                  }
                />
              </div>

              {/* ACTION BUTTONS */}
              <div className="flex justify-end gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm(false);
                    setEditingUser(null);
                    setFormData({ name: "", email: "", password: "" });
                  }}
                  className="btn btn-secondary rounded-xl px-6 py-2 flex items-center gap-2"
                >
                  👋 Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary rounded-xl px-6 py-2 shadow-md hover:shadow-lg flex items-center gap-2"
                >
                  👉 {editingUser ? "Update User" : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* USERS LIST */}
      <div className="card p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold">Users</h2>
          <span className="text-sm text-gray-500">
            {filteredUsers.length} of {users.length}
          </span>
        </div>

        {filteredUsers.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredUsers.map((user, i) => (
              <div
                key={user.id}
                className="bg-white p-6 rounded-2xl border border-gray-200 hover:shadow-lg transition-all animate-fadeInUp"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white shadow">
                      <User className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {user.name}
                      </h3>
                      <p className="text-sm text-gray-500">ID: {user.id}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => startEdit(user)}
                      className="icon-btn text-blue-600 hover:bg-blue-50"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteUser(user)}
                      className="icon-btn text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center p-2 bg-gray-50 rounded-lg">
                    <Mail className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-900">{user.email}</span>
                  </div>
                  <div className="flex items-center p-2 bg-gray-50 rounded-lg">
                    <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-900">
                      Joined{" "}
                      {new Date(user.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            <Users className="mx-auto h-10 w-10 mb-4" />
            {searchTerm ? "No users found" : "No users yet"}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagement;
