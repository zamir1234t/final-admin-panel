import "./city.scss";
import { getcity } from "./apis/apies";
import { useState, useEffect, useRef } from "react";
import { v4 as uuidv4 } from 'uuid';


type City = {
  id: string | number;
  name: string;
  createdAt: string;
  updatedAt: string;
  uuid?: string | Range
};

function City() {
  const resps = getcity();
  const apiInitial = resps?.data ?? [];


  // это для того чтобы при открытии страницы всегда быть наверху
  window.scrollTo(0, 0);

  const getInitial = (): City[] => {
    try {
      const raw = localStorage.getItem("city");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed as City[];
      }
    } catch (e) {
      console.error(e);
    }

    const fallback = (apiInitial ?? []).map((c: typeof apiInitial[0]) => ({
      ...c as City,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      uuid: uuidv4(),
    }));
    return fallback;
  };

  const [city, setCity] = useState<City[]>(getInitial);
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [form, setForm] = useState({ name: "", createdAt: "", updatedAt: "" });
  const [savedId, setSavedId] = useState<string | number | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Состояния для добавления
  const [isAdding, setIsAdding] = useState(false);
  const [newCityName, setNewCityName] = useState("");

  // помечаем что были локальные изменения
  const localChangesRef = useRef(false);
  const prevRef = useRef(JSON.stringify(apiInitial || []));

  // Сохранение в localStorage
  useEffect(() => {
    localStorage.setItem("city", JSON.stringify(city));
  }, [city]);

  // Проверка API с защитой от перезаписи локальных изменений
  useEffect(() => {
    const check = () => {
      try {
        if (localChangesRef.current) return;

        const r = getcity();
        const newData = (r?.data ?? []) as City[];
        const serialized = JSON.stringify(newData);

        if (serialized !== prevRef.current) {
          prevRef.current = serialized;
          const localRaw = localStorage.getItem("city");

          if (!localRaw || localRaw === serialized) {
            setCity(Array.isArray(newData) ? [...newData] : []);
          } else {
            setCity((prev) => {
              const updated = prev.map((c) => {
                const apiCity = newData.find((nc) => nc.id === c.id);
                return apiCity ? { ...apiCity, updatedAt: new Date().toISOString() } : c;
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

  // Автодобавление городов только при первой загрузке и только если пусто
  useEffect(() => {
    if (city.length > 100) return;

    const timer = setTimeout(() => {
      setCity((prevCities) => {
        if (prevCities.length > 0) return prevCities;

        const additions = Array.from({ length: 100 }, (_, i) => ({
          id: i + 1,
          name: `City ${i + 1}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          uuid: uuidv4(),
        }));

        localChangesRef.current = true;
        return additions;
      });
    }, 0);
    return () => clearTimeout(timer);
  }, [city]);

  const startEdit = (c: City) => {
    setEditingId(c.id);
    setForm({ name: c.name, createdAt: c.createdAt, updatedAt: c.updatedAt });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ name: "", createdAt: "", updatedAt: "" });
  };

  const saveEdit = () => {
    setCity((prev) =>
      prev.map((item) =>
        item.id === editingId
          ? { ...item, name: form.name, createdAt: form.createdAt, updatedAt: new Date().toISOString() }
          : item
      )
    );
    localChangesRef.current = true;
    setSavedId(editingId);
    setTimeout(() => {
      setSavedId(null);
      setToast(null);
    }, 2500);
    cancelEdit();
  };

  const handleDelete = (id: string | number) => {
    setCity((prev) => prev.filter((c) => c.id !== id));
    localChangesRef.current = true;

    if (editingId === id) {
      setEditingId(null);
      setForm({ name: "", createdAt: "", updatedAt: "" });
    }

    if (savedId === id) {
      setSavedId(null);
    }

    setTimeout(() => setToast(null), 2500);
  };

  const addCity = () => {
    if (!newCityName.trim()) return;

    const newCity: City = {
      id: Date.now(),
      name: newCityName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      uuid: uuidv4(),
    };

    setCity((prev) => [newCity, ...prev]);
    localChangesRef.current = true;
    setNewCityName("");
    setIsAdding(false);
    setTimeout(() => setToast(null), 2500);
  };

  return (
    <div className="city">
      <div className="add-wrappers">
        {!isAdding ? (
          <button onClick={() => setIsAdding(true)}>Добавить город</button>
        ) : (
          <div className="add-forms">
            <input
              type="text"
              value={newCityName}
              onChange={(e) => setNewCityName(e.target.value)}
              placeholder="добавьте новый город"
              autoFocus
              required
            />
            <button onClick={addCity}>Создать</button>
            <button onClick={() => { setIsAdding(false); setNewCityName(""); }}>Отмена</button>
          </div>
        )}
      </div>

      {city.length === 0 ? (
        <div>Нет данных</div>
      ) : (
        <>
          <ul>
            {city.map((c) => (
              <li key={c.id} className={`city-item ${savedId === c.id ? "saved" : ""}`}>
                {editingId === c.id ? (
                  <div className="editors">
                    <input
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Название"
                    />
                    <input
                      value={form.createdAt}
                      onChange={(e) => setForm((f) => ({ ...f, createdAt: e.target.value }))}
                      placeholder="Создано"
                    />
                    <input
                      value={form.updatedAt}
                      onChange={(e) => setForm((f) => ({ ...f, updatedAt: e.target.value }))}
                      placeholder="Обновлено"
                    />
                    <button onClick={saveEdit}>Сохранить</button>
                    <button onClick={cancelEdit}>Отмена</button>
                    <button onClick={() => handleDelete(c.id)}>Удалить</button>
                  </div>
                ) : (
                  <div className="views">
                    <div className="city-infos">
                      <h3>{c.name}</h3>
                      <p className="datess">Создано: {new Date(c.createdAt).toLocaleString()}</p>
                      <p className="datess">Обновлено: {new Date(c.updatedAt).toLocaleString()}</p>
                    </div>
                    <div className="actionsi">
                      <button className="edit-btns" onClick={() => startEdit(c)}>Редактировать</button>
                    </div>
                    <div className="metas">
                      {savedId === c.id && <span className="badges">Сохранено</span>}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
          {toast && <div className="toasts">{toast}</div>}
        </>
      )}
    </div>
  );
}

export default City;