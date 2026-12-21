
function Sidebar({ activePage, setActivePage }) {
  const menuItems = [
    { name: "Dashboard", icon: "◫" },
    { name: "Transactions", icon: "↕" },
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-icon">S</span>
        <span>SpendWise</span>
      </div>

      <p className="menu-label">MENU</p>

      <nav>
        {menuItems.map((item) => (
          <button
            key={item.name}
            className={`nav-item ${
              activePage === item.name ? "active" : ""
            }`}
            onClick={() => setActivePage(item.name)}
          >
            <span>{item.icon}</span>
            {item.name}
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="profile-avatar">D</div>
        <div>
          <strong>My Account</strong>
          <small>Personal Finance</small>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
