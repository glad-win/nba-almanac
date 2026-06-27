import { createContext, useContext, useState, useEffect } from 'react';

const DARK_CHART = {
  grid: '#222',
  axis: '#555',
  tooltipBg: '#1a1a1a',
  tooltipBorder: '#2a2a2a',
  tooltipLabel: '#888',
  cursor: '#333',
  dotStroke: '#141414',
};

const LIGHT_CHART = {
  grid: '#e5e5e5',
  axis: '#999',
  tooltipBg: '#ffffff',
  tooltipBorder: '#e0e0e0',
  tooltipLabel: '#666',
  cursor: '#ddd',
  dotStroke: '#ffffff',
};

const ThemeContext = createContext({
  theme: 'dark',
  toggleTheme: () => {},
  chartColors: DARK_CHART,
});

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('nba-theme') || 'dark');

  // Apply theme class on initial mount
  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  }, []);

  function toggleTheme() {
    const root = document.documentElement;
    const newTheme = theme === 'dark' ? 'light' : 'dark';

    // Freeze all transitions before any change
    root.classList.add('no-transition');

    // Apply the class change synchronously right now
    if (newTheme === 'light') root.classList.add('light');
    else root.classList.remove('light');

    localStorage.setItem('nba-theme', newTheme);
    setTheme(newTheme);

    // Re-enable transitions after the browser has painted the new state
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('no-transition')));
  }

  return (
    <ThemeContext.Provider value={{
      theme,
      toggleTheme,
      chartColors: theme === 'dark' ? DARK_CHART : LIGHT_CHART,
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
