// src/Darkmode.jsx
import './Darkmode.css';

const Darkmode = ({ isDarkMode, setIsDarkMode }) => {
  return (
    <div className="darkmode-wrapper">
      <span className="mode-icon">{isDarkMode ? '🌙' : '☀️'}</span>
      <label className="header-toggle-switch">
        <input 
          type="checkbox" 
          checked={isDarkMode} 
          onChange={() => setIsDarkMode(!isDarkMode)} 
        />
        <span className="header-slider round"></span>
      </label>
    </div>
  );
};

export default Darkmode;