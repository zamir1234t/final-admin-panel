// App.tsx
import { useState, useCallback, useRef, useEffect } from "react";
import "./App.css";
import { PanelBottomClose } from 'lucide-react';
import { Outlet, useLocation } from 'react-router-dom';
import Sider from './props/sider';
import { useTheme } from './context/context'; 
import MineContent from './res/MineContent';

function App() {
  const [open, setOpen] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(250);
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const { theme } = useTheme(); 
  
  const [activeIndex, setActiveIndex] = useState<number>(() => {
    const savedIndex = localStorage.getItem("activeButtonIndex");
    if (savedIndex !== null) {
      const index = parseInt(savedIndex, 10);
      return isNaN(index) ? 0 : index;
    }
    return 0;
  });

  // Определение активного индекса на основе пути
const getActiveIndexFromPath = useCallback((pathname: string): number => {
    if (pathname === '/') return 0;
    if (pathname === '/test' || pathname.includes('/test')) return 1;
    if (pathname === '/city' || pathname.includes('/city')) return 2;
    if (pathname === '/work' || pathname.includes('/work')) return 3;
    if (pathname === '/resto' || pathname.includes('/resto')) return 4;
    if (pathname === '/map' || pathname.includes('/map')) return 5;
    if(pathname === '/category' || pathname.includes('/category')) return 6;
    if (pathname === '/Products' || pathname.includes('/Products')) return 7;
    if (pathname === '/stoplist' || pathname.includes('/stoplist')) return 8;
    return 0;
  }, []) 

  // Обновляем активный индекс при изменении URL
  useEffect(() => {
    const desiredIndex = getActiveIndexFromPath(location.pathname);
    
    if (activeIndex !== desiredIndex) {
      const timeoutId = setTimeout(() => {
        setActiveIndex(desiredIndex);
        localStorage.setItem("activeButtonIndex", String(desiredIndex));
      }, 0);
      
      return () => clearTimeout(timeoutId);
    } else {
      localStorage.setItem("activeButtonIndex", String(desiredIndex));
    }
  }, [location.pathname, activeIndex, getActiveIndexFromPath]);

  const handleItemClick = useCallback((index: number) => {
    setActiveIndex(index);
    localStorage.setItem("activeButtonIndex", index.toString());
  }, []);

  const startResizing = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  const stopResizing = useCallback(() => {
    setIsResizing(false);
  }, []);
// тут мы изменяем ширину сайдбара при перетаскивании мышью
  const resize = useCallback((e: MouseEvent) => {
    if (isResizing && sidebarRef.current) {
      const newWidth = e.clientX;
      if (newWidth >= 85 && newWidth <= 500) {
        setSidebarWidth(newWidth);
        setOpen(newWidth >= 150);
      }
    }
  }, [isResizing])

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', resize);
      window.addEventListener('mouseup', stopResizing);
    } else {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    }

    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizing, resize, stopResizing]);

  const handleToggleClick = useCallback(() => {
    if (open) {
      setOpen(false);
      setSidebarWidth(85);
    } else {
      setOpen(true);
      setSidebarWidth(250);
    }
  }, [open]);

const renderContent = () => {
    if (location.pathname === '/') {
      return <MineContent />; 
    }else {
      return <Outlet />
    }
  };


useEffect(() => {
  const desiredIndex = getActiveIndexFromPath(location.pathname);
  
  if (activeIndex !== desiredIndex) {
    const timeoutId = setTimeout(() => {
      setActiveIndex(desiredIndex);
      localStorage.setItem("activeButtonIndex", String(desiredIndex));
      
    if (window.innerWidth < 768) {
      setOpen(false);
      setSidebarWidth(85);
    }
      // если хочешь чтобы меню закрывалось при смене страницы или того меняя router свой просто убери if (window.innerWidth < 768) {
      //   setOpen(false}  setSidebarWidth(85); вот и все  //
    }, 0);
    
    return () => clearTimeout(timeoutId);
  } else {
    localStorage.setItem("activeButtonIndex", String(desiredIndex));
  }
}, [location.pathname, activeIndex, getActiveIndexFromPath]);

  
  return (
    <div className={`App ${theme}`} > 
      <div 
        ref={sidebarRef}
        className={`dashBoard-all-slider ${open ? "open" : "closed"} ${isResizing ? "resizing" : ""} ${theme}`} 
        style={{
          width: `${sidebarWidth}px`,
          minWidth: open ? '50px' : '60px',
          transition: isResizing ? 'none' : 'width 0.3s, min-width 0.3s',
          height: '100%',
          flexShrink: 0,
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div className="dashBoard-slider m-3" style={{ height: '100%' }}>
          <div className="shiders d-flex">
            <button
              className="flore d-flex m-2 center border-0"
              onClick={handleToggleClick}
              style={{ minWidth: '40px' }}
            >
              <PanelBottomClose
                className={`flesh icon ${open ? "icon-open" : "icon-closed"}`}
              />
            </button>
            {open && <p className="m-2 text-center">Админ панель</p>}
          </div>
          
          <Sider
            open={open} 
            activeIndex={activeIndex} 
            onItemClick={handleItemClick} 
          />
        </div>
        
        <div 
          className="resize-handle"
          onMouseDown={startResizing}
          aria-label="Изменение ширины меню"
        />
        
      </div>
      <div className="dash">
      {renderContent()}
      </div>
    </div>
  );
}

export default App;