import React, { useState } from 'react';
import { Settings, Moon, Sun, HelpCircle, X, WifiSync, Power, ChevronRight, } from 'lucide-react';
import { useTheme } from '../context/context';
import { helpContents } from '../setting/helpContent/help';
import './setting.css'

interface FooterMenuProps {
  open: boolean;
  onStopSnow: () => void
  onStartSnow: () => void
}

const FooterMenu: React.FC<FooterMenuProps> = ({ open, onStopSnow, onStartSnow }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const [showWave, setShowWave] = useState(false);

  const doReset = () => {
    const sidebarState = localStorage.getItem('sidebarState');
    if (sidebarState !== null) localStorage.setItem('sidebarState', sidebarState);
    window.location.reload();
     window.localStorage.removeItem('theme');
  }

  const menuItems = [
    {
      icon: HelpCircle,
      label: 'Помощь',
      onClick: () => setShowHelp(true),
      hasArrow: true
    },
    { icon: WifiSync, label: 'Сбросить настройки', onClick: () => setConfirmOpen(true), color: '#ffc107' },
    { icon: X, label: 'Отключить снег', onClick: () => { onStopSnow(); }, },
    { icon: Power, label: 'Включить снег', onClick: () => { onStartSnow(); }, },
    {
      icon: theme === 'light' ? Sun : Moon,
      label: theme === 'light' ? 'Темная тема' : 'Светлая тема',
      onClick: () => {
        setShowWave(true);
        toggleTheme();
        setTimeout(() => setShowWave(false), 1000);
      },
    },
  ];

  const helpContent = helpContents

  return (
    <>
      {showWave && <div className="theme-wave" />}

      <div className={`panel-footer ${theme}`} >
        <div
          onClick={() => setIsDrawerOpen(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: open ? 'flex-start' : 'center',
            cursor: 'pointer',
            padding: '12px',
            borderRadius: '8px',
            width: open ? 'auto' : '40px',
            height: '40px',
            transition: 'background-color 0.2s',
            backgroundColor: open ? 'rgba(0,0,0,0.05)' : '',
          }}
          title={!open ? "Настройки" : undefined}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.05)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = open ? 'rgba(0,0,0,0.05)' : '';
          }}
        >
          <Settings size={20} />
          {open && <span className='setting' style={{ marginLeft: '12px' }}>Настройки</span>}
        </div>
      </div>

      {isDrawerOpen && (
        <>
          <div className='drawer' onClick={() => {
            setIsDrawerOpen(false);
            setShowHelp(false);
          }} />

          <div className='local-drawer'>
            <div className='drawer-header'>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {showHelp && (
                  <button
                    onClick={() => setShowHelp(false)}
                  >
                    <ChevronRight style={{ transform: 'rotate(180deg)', color: 'black' }} size={20} />
                  </button>
                )}
                <h3 style={{ margin: 0, fontSize: '18px', color: '#333' }}>
                  {showHelp ? 'Помощь' : 'Настройки'}
                </h3>
              </div>
              <button onClick={() => {
                setIsDrawerOpen(false);
                setShowHelp(false);
              }}>
                <X size={20} style={{ color: 'black' }} />
              </button>
            </div>

            <div className={`drawer-content ${theme}`}>
              {showHelp ? (
                <div className='drawer-help'>
                  <div className='drawer-help-header' >
                    <HelpCircle size={24} color="#9730ca" />
                    <span style={{ fontWeight: '500', color: '#333' }}>
                      Справочный центр
                    </span>
                  </div>

                  {helpContent.map((item, index) => (
                    <div
                      key={index}
                      style={{
                        marginBottom: '20px',
                        paddingBottom: '20px',
                      }}
                    >
                      <h4 style={{
                        margin: '0 0 8px 0',
                        fontSize: '16px',
                        color: '#333',
                        fontWeight: '500'
                      }}>
                        {item.title}
                      </h4>
                      <p style={{
                        margin: 0,
                        fontSize: '14px',
                        color: '#666',
                        lineHeight: '1.5'
                      }}>
                        {item.content}
                      </p>
                      <code>{item.code}</code>
                    </div>
                  ))}
                </div>
              ) : (
                menuItems.map((item, index) => (
                  <div
                    key={index}
                    onClick={item.onClick}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      padding: '12px 20px',
                      color: item.color || '#333',
                      transition: 'background-color 0.2s',
                      fontSize: '15px',
                      borderLeft: '3px solid transparent'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#f8f9fa';
                      e.currentTarget.style.borderLeftColor = '#9730caff';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent';
                      e.currentTarget.style.borderLeftColor = 'transparent';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', userSelect: 'none' }}>
                      <item.icon size={20} style={{ marginRight: '12px', opacity: 0.8 }} />
                      <span>{item.label}</span>
                    </div>
                    {item.hasArrow && <ChevronRight size={16} opacity={0.5} />}
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {/* Confirm Modal */}
      {confirmOpen && (
        <div className="confirm-backdrop" onClick={() => setConfirmOpen(false)} >
          <div className="confirm-modal" onClick={(e) => e.stopPropagation()} >
            <h3 style={{ margin: 0, marginBottom: 8, color: '#333' }}>Подтвердите сброс</h3>
            <p style={{ margin: 0, marginBottom: 16, color: '#555' }}>
              Вы уверены, что хотите сбросить настройки?
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button onClick={() => setConfirmOpen(false)} className='border border-success text-success rounded' style={{ padding: '8px 12px' }}>Отмена</button>
              <button onClick={() => { doReset(); }} style={{ padding: '8px 12px', background: '#d9534f', color: '#fff', border: 'none', borderRadius: 4 }}>
                Сбросить
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </>
  );
};

export default FooterMenu;
