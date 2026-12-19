
import React from "react";
import "./UserCard.css";

function UserCard({ user, onToggle, onDelete }) {
  return (
    <div className={`user-card ${user.active ? "active-card" : ""}`}>
      <div className="user-card-top">
        <div className="avatar">
          {user.name.charAt(0).toUpperCase()}
        </div>

        <span className={`status ${user.active ? "active" : "inactive"}`}>
          {user.active ? "● Active" : "● Inactive"}
        </span>
      </div>

      <div className="user-details">
        <h3>{user.name}</h3>
        <p>{user.email}</p>
        <span className="user-role">{user.role}</span>
      </div>

      <div className="user-actions">
        <button
          className={`toggle-btn ${user.active ? "deactivate-btn" : "activate-btn"}`}
          onClick={() => onToggle(user.id)}
        >
          {user.active ? "Deactivate" : "Activate"}
        </button>

        <button
          className="delete-btn"
          onClick={() => onDelete(user.id)}
          aria-label={`Delete ${user.name}`}
          title="Delete user"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default UserCard;
