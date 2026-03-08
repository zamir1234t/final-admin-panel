import  { useState, useEffect, useRef } from 'react';
import './countries.scss';
import { v4 as uuidv4 } from 'uuid';
import { getCountries } from './api/api';

function Countries() {
  const resp = getCountries();
  const apiInitial = resp?.data ?? [];
  
  type Country = {
    id: string | number;
  name: string;
  createdAt: string;
  updatedAt: string;
  }

  const getInitial = (): Country[] => {
    const raw = localStorage.getItem('countries');
    try {
      if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as Country[];
    } 
    }catch (e) {
      console.error(e);
    }
    
    const fallback = (apiInitial ?? []).map(c => ({
      ...c as Country,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    return fallback;
  };

  const [countries, setCountries] = useState(getInitial);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [form, setForm] = useState({ name: '', createdAt: '', updatedAt: '' });
  const [savedId, setSavedId] = useState<string | number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Состояния для добавления
  const [isAdding, setIsAdding] = useState(false);
  const [newCountryName, setNewCountryName] = useState('');

  // Помечае что были локальные изменения
  const localChangesRef = useRef(false);



  const startEdit = (c: typeof countries[0]) => {
    setEditingId(c.id);
    setForm({ name: c.name, createdAt: c.createdAt, updatedAt: c.updatedAt });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ name: '', createdAt: '', updatedAt: '' });
  };

  const saveEdit = () => {
    setCountries((prev: typeof countries) =>
      prev.map((item: typeof countries[0]) =>
        item.id === editingId ? { ...item, name: form.name, createdAt: form.createdAt, updatedAt: new Date().toISOString() } : item
      )
    );
    localChangesRef.current = true;
      setSavedId(editingId as string | number);

    setTimeout(() => {
      setSavedId(null);
      setToast(null)
    }, 2500);
    cancelEdit()
  };

  const clearCountry = (id: string | number) => {
    setCountries((prev: typeof countries) => prev.filter((c: typeof countries[0]) => c.id !== id));

    // Помечаем, что были локальные изменения
    localChangesRef.current = true;
    
    // Если удаляем страну, которая сейчас редактируется
    if (editingId === id) {
      setEditingId(null);
      setForm({ name: '', createdAt: '', updatedAt: '' });
    }
    
    // Если удаляем страну, которая была последней сохранённой
    if (savedId === id) {
   
        setSavedId(null);

    }
    
    setTimeout(() => setToast(null), 2500);
  };

  const addCountry = () => {
    if (!newCountryName.trim()) return;
    
    const newCountry = {
      id: Date.now(),
      name: newCountryName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      uuid: uuidv4()
    };

    setCountries((prev: typeof countries) => [newCountry, ...prev]);
    localChangesRef.current = true;
    setNewCountryName('');
    setIsAdding(false);
    // setToast('Страна добавлена');
    setTimeout(() => setToast(null), 2500);
  };

  // Сохранение в localStorage
  useEffect(() => {
    localStorage.setItem('countries', JSON.stringify(countries));
  }, [countries]);

  // Проверка API с защитой от перезаписи локальных изменений
  const prevRef = useRef(JSON.stringify(apiInitial || []));
  
  useEffect(() => {
    const check = () => {
      try {
        // Если были локальные изменения, пропускаем обновление из API
        if (localChangesRef.current) {
          return;
        }

        const r = getCountries();
        const newData = (r?.data ?? []) as typeof countries;
        const serialized = JSON.stringify(newData);
        
        if (serialized !== prevRef.current) {
          prevRef.current = serialized;
          const localRaw = localStorage.getItem('countries');
          
          if (!localRaw || localRaw === serialized) {
            setCountries(Array.isArray(newData) ? [...newData] : []);
          } else {
            // Обновляем только существующие, не удаляем локальные добавления
            setCountries((prev: typeof countries) => {
              // Обновляем существующие из API, сохраняем локальные добавления
              const updated = prev.map((c: typeof countries[0]) => {
                const apiCountry = newData.find((nc: typeof countries[0]) => nc.id === c.id);
                return apiCountry ? { ...apiCountry, updatedAt: new Date().toISOString() } : c;
              });
              
              return updated;
            });
          }
        }
      } catch (e) {
        console.error(e);
      }
    };

    check();
    const id = setInterval(check, 2000);
    return () => clearInterval(id);
  }, []);

  // Автодобавление стран только при первой загрузке и только если пусто
  useEffect(() => {
    if (countries.length > 100) return; 
    
    const timer = setTimeout(() => {
      setCountries((prevCountries: Country[]) => {
        if (prevCountries.length > 0 ) return prevCountries; 
        
        const additions = Array.from({ length: 100 }, (_, i) => ({
          id: i + 1,
          name: `Country ${i + 1}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          uuid: uuidv4()
        }));
        
        localChangesRef.current = true;
        return additions;
      });
    }, 0);
    return () => clearTimeout(timer );
  }, [ countries ]); 




  return (
    <div className="countries" >
      <div className="add-wrapper">
        {!isAdding ? (
          <button onClick={() => setIsAdding(true)}>Добавить страну</button>
        ) : (
          <div className="add-form">
            <input 
              type="text" 
              value={newCountryName} 
              onChange={(e) => setNewCountryName(e.target.value)} 
              placeholder="добавьте новую страну"
              autoFocus
              required={true}
            />
            <button onClick={addCountry}>Создать</button>
            <button onClick={() => { setIsAdding(false); setNewCountryName(''); }}>Отмена</button>
          </div>
        )}
      </div>

      {countries.length === 0 ? (
        <div>Нет данных</div>
      ) : (
        <>
          <ul>
            {countries.map((c: typeof countries[0]) => (
              <li key={c.id} className={`country-item ${savedId === c.id ? 'saved' : ''}`}>
                {editingId === c.id ? (
                  <div className="editor">
                    <input
                      value={form.name}
                      onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      placeholder="Название"
                    />
                    <input
                      value={form.createdAt}
                      onChange={e => setForm(f => ({ ...f, createdAt: e.target.value }))}
                      placeholder="Создано"
                    />
                    <input
                      value={form.updatedAt}
                      onChange={e => setForm(f => ({ ...f, updatedAt: e.target.value }))}
                      placeholder="Обновлено"
                    />
                    <button onClick={saveEdit}>Сохранить</button>
                    <button onClick={cancelEdit}>Отмена</button>
                    <button onClick={() => clearCountry(c.id)}>Удалить</button>
                  </div>
                ) : (
                  <div className="view">
                    <div className="country-info">
                      <h3>{c.name}</h3>
                      <p className="dates">Создано: {new Date(c.createdAt).toLocaleString()}</p>
                      <p className="dates">Обновлено: {new Date(c.updatedAt).toLocaleString()}</p>
                    </div>
                    <div className="actions">
                      <button className="edit-btn" onClick={() => startEdit(c)}>Редактировать</button>
                    </div>
                    <div className="meta">
                      {savedId === c.id && <span className="badge">Сохранено</span>}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
          {toast && <div className="toast">{toast}</div>}
        </>
      )}
    </div>
  );
}

export default Countries;