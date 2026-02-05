import { useState, useEffect, useRef } from 'react';
import './countries.scss';
import { getCountries } from './api/api';


function Countries() {
  const resp = getCountries();
  const apiInitial = resp?.data ?? [];

  const getInitial = () => {
    try {
      const raw = localStorage.getItem('countries');
      if (typeof raw === 'string' && raw.length) {
        return JSON.parse(raw);
      } else {
       return apiInitial ? [...apiInitial] : [];
      }
    } catch (e) {
      console.error(e);
    }
    // если произошла ошибка — возвращаем apiInitial
    // return apiInitial ? [...apiInitial] : [];
    return apiInitial ? [...apiInitial.map(c => ({ c, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }))] : [];
  };

  const [countries, setCountries] = useState(getInitial);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [form, setForm] = useState({ name: '', createdAt: '', updatedAt: '' });

  const startEdit = (c: typeof countries[0]) => {
    setEditingId(c.id);
    setForm({ name: c.name, createdAt: c.createdAt, updatedAt: c.updatedAt });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ name: '', createdAt: '', updatedAt: '' })
  }

  const saveEdit = () => {
    setCountries((prev: typeof countries) =>
      prev.map((item: typeof countries[0]) =>
        item.id === editingId ? { ...item, name: form.name, createdAt: form.createdAt, updatedAt: form.updatedAt } : item
      )
    );
    cancelEdit();
  };

  // Сохраняем в localStorage при изменениях
  useEffect(() => {
    localStorage.setItem('countries', JSON.stringify(countries));
  }, [countries]);

  // Polling: каждые 2 секунды читаем getCountries и обновляем, если есть изменения
  const prevRef = useRef<string>(JSON.stringify(apiInitial || []));
  useEffect(() => {
    const check = () => {
      try {
        const r = getCountries();
        const newData = r?.data ?? [];
        const serialized = JSON.stringify(newData);
        if (serialized !== prevRef.current) {
          prevRef.current = serialized;
          const localRaw = localStorage.getItem('countries');
          // Если локального сохранения нет или оно совпадает с API — обновляем из API
          if (!localRaw || localRaw === serialized) {
            setCountries(Array.isArray(newData) ? [...newData] : []);
          } else {
            setCountries((prev: typeof countries) => {
              const setNew = new Set(Array.isArray(newData) ?? [] ? newData.map((c: typeof countries[0]) => c.id) : []);
              return prev.map((c: typeof countries[0]) =>
                setNew.has(c.id)
                  ? (newData.find((nc: typeof countries[0]) => nc.id === c.id) || c)
                  : c
              );
            })
          }
        }
      } catch (e) {
        console.error(e);
      }
    }

    check();
    const id = setInterval(check, 2000);
    return () => clearInterval(id);
  }, []);
  // цикл до 100 стран while
 useEffect(() =>  {
   while (countries.length < 100) {
    countries.push({ id: countries.length + 1, name: `Страна ${countries.length + 1}`, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    break
  }
 }, [countries])

  return (
    <div className="countries">
      {countries.length === 0 ? (
        <div>Нет данных</div>
      ) : (
        <ul>
          {countries.map((c: typeof countries[0]) => (
            <li key={c.id} className="country-item">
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
                </div>
              ) : (
                <div className="view">
                  <button onClick={() => startEdit(c)}>Редактировать</button>
                  <div className="meta"></div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
     <div className="line-all">
      <div className="country">
     
      </div>
     </div>
    </div>
  );
}

export default Countries;