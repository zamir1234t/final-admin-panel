import React from 'react';
import MenuItem from './MenuItem';
import { House, Flag, Building2, CalendarClock, Utensils, MapPinned, Logs, Pizza  } from 'lucide-react';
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
];

const SidebarMenu: React.FC<SidebarMenuProps> = ({ open, activeIndex, onItemClick }) => {
  const [showSnow, setShowSnow] = useLocalStorage<boolean>('showShow', true)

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
          onClick={onItemClick}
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
