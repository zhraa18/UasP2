import { createContext, useState, ReactNode } from 'react';

type ThemeType = 'light' | 'dark';

type ThemeContextType = {
  theme: ThemeType;
  toggleTheme: () => void;
  colors: {
    background: string;
    card: string;
    text: string;
    textSecondary: string;
    primary: string;
    border: string;
  };
};

export const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  toggleTheme: () => {},
  colors: {
    background: '#FFFFFF',
    card: '#F9FAFB',
    text: '#1F2937',
    textSecondary: '#6B7280',
    primary: '#F97316',
    border: '#E5E7EB',
  },
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeType>('light');

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const colors = theme === 'light'
    ? {
        background: '#FFFFFF',
        card: '#F9FAFB',
        text: '#1F2937',
        textSecondary: '#6B7280',
        primary: '#F97316',
        border: '#E5E7EB',
      }
    : {
        background: '#1F2937',
        card: '#374151',
        text: '#FFFFFF',
        textSecondary: '#D1D5DB',
        primary: '#FB923C',
        border: '#4B5563',
      };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
}