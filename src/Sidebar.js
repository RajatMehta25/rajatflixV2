import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, Film, MonitorPlay } from "lucide-react";

const Sidebar = ({ children }) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleCategoryClick = (path) => {
    if (path) navigate(path);
  };

  return (
    <div className="sidebar">
      <div className={`sidebar__rail ${open ? "is-open" : ""}`}>
        <div className="sidebar__toggle" onClick={() => setOpen((prev) => !prev)} role="button" tabIndex={0} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setOpen((prev) => !prev)}>
          <Menu />
        </div>
        <ul className="sidebar__list">
          <li className="sidebar__item" onClick={() => handleCategoryClick("/movies")}>
            <Film />
            <span style={{ display: open ? "inline" : "none" }}>Movies</span>
          </li>
          <li className="sidebar__item">
            <MonitorPlay />
            <span style={{ display: open ? "inline" : "none" }}>TV Shows</span>
          </li>
        </ul>
      </div>
      <div className="sidebar__content">{children}</div>
    </div>
  );
};

export default Sidebar;
