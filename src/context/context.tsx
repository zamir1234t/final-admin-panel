// context/context.tsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import Theme from '../setting/constomizationTheme/theme'; 



interface ThemeContextType {
  theme: string;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState<string>(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === Theme.dark || savedTheme === Theme.light && savedTheme !== Theme.system ) {
      return savedTheme;
    }
    return Theme.light;
  });

  useEffect(() => {
    document.body.className = currentTheme;
    localStorage.setItem('theme', currentTheme);
  }, [currentTheme]);

  const toggleTheme = () => {
    const newTheme = currentTheme === Theme.light ? Theme.dark : Theme.light;
    setCurrentTheme(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme: currentTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};