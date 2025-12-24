import { Zap, User, LogIn, Moon, Sun, Cpu, Sparkles } from 'lucide-react';
import { useState, useEffect } from 'react';

interface HeaderProps {
  isLoggedIn?: boolean;
  onLogin?: () => void;
}

const Header = ({ isLoggedIn = false, onLogin }: HeaderProps) => {
  const [isDark, setIsDark] = useState(() => {
    // Check localStorage first
    const stored = localStorage.getItem('theme');
    if (stored) {
      return stored === 'dark';
    }
    // Check system preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [isLoggedInState, setIsLoggedInState] = useState(() => {
    // Check localStorage for login status
    return localStorage.getItem('isLoggedIn') === 'true';
  });

  useEffect(() => {
    // Apply theme to document and body
    const applyTheme = (dark: boolean) => {
      if (dark) {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
        document.body.classList.remove('light');
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.classList.add('light');
        document.body.classList.add('light');
      }
      // Also set data attribute for CSS variables
      document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
      localStorage.setItem('theme', dark ? 'dark' : 'light');
    };

    applyTheme(isDark);
  }, [isDark]);

  const toggleDarkMode = () => {
    setIsDark(!isDark);
  };

  const handleLogin = () => {
    // Simple login simulation - in real app this would authenticate
    setIsLoggedInState(true);
    localStorage.setItem('isLoggedIn', 'true');
    if (onLogin) onLogin();
  };

  const handleLogout = () => {
    setIsLoggedInState(false);
    localStorage.removeItem('isLoggedIn');
  };

  return (
    <>
      <header className="h-16 bg-card border-b border-border flex items-center justify-between px-6 relative overflow-hidden group">
        {/* Background glow effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-accent/5 pointer-events-none"></div>
        
        {/* Animated border glow */}
        <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-50"></div>

        <div className="flex items-center gap-4 relative z-10">
          {/* Logo with animated glow */}
          <div className="flex items-center gap-2">
            <div className="relative">
              {/* Inner icon container */}
              <div className="relative w-10 h-10 rounded-lg bg-gradient-to-br from-primary/30 to-accent/20 flex items-center justify-center border border-primary/50 transition-all duration-300 group-hover:from-primary/50 group-hover:to-accent/30 group-hover:border-primary">
                <Cpu className="w-6 h-6 text-primary" />
              </div>
            </div>
            
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-foreground font-tech tracking-wider">
                  CODE⚙️FORGE
                </span>
              </div>
              <span className="text-xs text-primary font-space tracking-widest opacity-75">
                Stress Testing Lab
              </span>
            </div>
          </div>

          {/* Status indicator */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-success/10 border border-success/30">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse glow-success"></div>
            <span className="text-xs font-space text-success tracking-wider">ONLINE</span>
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-2 relative z-10">
          {/* Dark mode toggle button */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-lg hover:bg-primary/10 transition-all duration-200 text-muted-foreground hover:text-primary group/btn relative"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            <div className="absolute inset-0 rounded-lg bg-primary/0 group-hover/btn:bg-primary/10 transition-all duration-200"></div>
            {isDark ? (
              <Sun className="w-5 h-5 relative z-10 transition-transform group-hover/btn:rotate-90 duration-300" />
            ) : (
              <Moon className="w-5 h-5 relative z-10 transition-transform group-hover/btn:rotate-90 duration-300" />
            )}
          </button>

          {/* Auth buttons */}
          <div className="flex items-center gap-2 ml-2 pl-2 border-l border-border/50">
            {isLoggedInState ? (
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-secondary/50 hover:bg-secondary/80 transition-all duration-200 border border-secondary/70 group/profile"
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <User className="w-3.5 h-3.5 text-background" />
                </div>
                <span className="text-sm font-space text-foreground uppercase tracking-wide">Profile</span>
              </button>
            ) : (
              <button
                onClick={handleLogin}
                className="flex items-center gap-2 px-5 py-1.5 rounded-lg bg-gradient-to-r from-primary to-accent/80 text-primary-foreground hover:from-primary/90 hover:to-accent/90 transition-all duration-200 text-sm font-space font-bold uppercase tracking-widest border border-primary/50 hover:border-primary glow-primary hover:shadow-lg relative overflow-hidden group/login"
              >
                {/* Shimmer effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover/login:translate-x-full transition-transform duration-500"></div>

                <LogIn className="w-4 h-4 relative z-10" />
                <span className="relative z-10">Login</span>
              </button>
            )}
          </div>
        </div>

        {/* Scan line effect on hover */}
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary via-50% to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 animate-scan"></div>
      </header>
    </>
  );
};

export default Header;
