import  { useState, useEffect } from 'react';
import './countries.scss';
import { getCountries } from './api/api';

function Countries() {
  const resp = getCountries();
  const apiInitial = resp?.data ?? [];

  const getInitial = () => {
    try{
      const saved = localStorage.getItem('countries');
      return saved ? JSON.parse(saved): apiInitial
    } catch (e){
      console.error(e)
    }
    return apiInitial
  }
  
  const [countries, setCountries] = useState(getInitial);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [form, setForm] = useState({ name: '', createdAt: '', updatedAt: '' });

  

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
        item.id === editingId ? { ...item, name: form.name, createdAt: form.createdAt, updatedAt: form.updatedAt } : item
      )
    );
    cancelEdit();
  };

 useEffect(() => {
  localStorage.setItem('countries', JSON.stringify(countries));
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
                  {/* <span className="name">{c.name}</span> */}
                  <button onClick={() => startEdit(c)}>Редактировать</button>
                  <div className="meta">
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Countries;
