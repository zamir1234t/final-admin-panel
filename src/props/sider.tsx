import React, { useState, useEffect } from 'react';
import MenuItem from './MenuItem';
import { House, Flag, Building2, CalendarClock, Utensils, MapPinned, Logs, Pizza,  CircleOff   } from 'lucide-react';
import FooterMenu from '../setting/FooterMenu';
import Snowfall from 'react-snowfall';
import  useLocalStorage from './hook/hook'

interface SidebarMenuProps {
  open: boolean;
  activeIndex: number;
  onItemClick: (index: number) => void;
}

const menuItems = [
  { to: "/", icon: House, label: "главная" },
  { to: "/test", icon: Flag, label: "страны" },
  { to: "/city", icon: Building2, label: "города" },
  { to: "/work", icon: CalendarClock, label: "время" },
  { to: '/resto', icon: Utensils, label: "ресторан" },
  { to: "/map", icon: MapPinned, label: "карта" },
  { to: "/category", icon: Logs, label: "категории" },
  { to: "/Products", icon: Pizza , label: "продукты" },
  { to: "/stoplist", icon: CircleOff , label: "стоплист" },
];



const SidebarMenu: React.FC<SidebarMenuProps> = ({ open, activeIndex, onItemClick }) => {
  const [showSnow, setShowSnow] = useLocalStorage<boolean>('showShow', true)
    const [isClosing, setIsClosing] = useState(false);

  const handleItemClick = (index: number) => {
    if (window.innerWidth < 768) {
      // Начинаем процесс закрытия
      setIsClosing(true);
      
      // Закрываем меню
      document.body.classList.remove('dashBoard-all-slider-open');
      document.querySelector('.dashBoard-all-slider')?.classList.remove('open');
      
      // Ждем завершения анимации
      setTimeout(() => {
        setIsClosing(false);
        onItemClick(index);
      }, 300);
    } else {
      onItemClick(index);
    }
  };
    useEffect(() => {
    if (!open && isClosing) {
      // Принудительно сбрасываем позицию после закрытия
      setTimeout(() => {
        const menuItems = document.querySelectorAll('.menu-item, .icon-wrapper');
        menuItems.forEach(item => {
          item.classList.remove('active', 'open');
          item.removeAttribute('style');
        });
      }, 350);
    }
  }, [open, isClosing]);


  const stopSnowfall = () => {
    setShowSnow(false);
  };

  const startSnowfall = () => {
    setShowSnow(true);
  };

  return (
    <div className="panel-content m-2">
      {menuItems.map((item, index) => (
        <MenuItem
          key={item.to}
          to={item.to}
          index={index}
          activeIndex={activeIndex}
          icon={item.icon}
          label={item.label}
          open={open}
          onClick={handleItemClick}
          
        />
      ))}

      {showSnow && <Snowfall />}

      <FooterMenu 
        open={open} 
        onStopSnow={stopSnowfall}
        onStartSnow={startSnowfall} 
      />
    </div>
  );
};

export default SidebarMenu;
