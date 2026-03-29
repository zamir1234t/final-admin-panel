import './work.scss'
import { getWorkHurs } from './api/api'
import { v4 as uuidv4 } from 'uuid';
import {  useEffect, useRef, useState } from 'react';

type WorkData = {
  id: string | number;
  name: string;
  createdAt: string;
  updatedAt: string;
  uuid: string
}

function Work() {

  const resp = getWorkHurs();
  const apiinitial: WorkData[] = (resp?.data ?? []) as WorkData[];

  // это для того чтобы при открытии страницы всегда быть наверху
  window.scrollTo(0, 0)

  const getInitial = (): WorkData[] => {
    try {
      const rew = localStorage.getItem("work")
      if (rew) {
        const parsed = JSON.parse(rew)
        if (Array.isArray(parsed)) return parsed as WorkData[]
      }
    } catch (error) {
      console.error("Error parsing work data from localStorage:", error)
      console.log("Falling back to API data for work schedule.", error);

    }

    const fallback = apiinitial.map((c: WorkData) => ({
      ...c,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      uuid: uuidv4(),
    }))
    return fallback
  }

  const [work, setWork] = useState<WorkData[]>(getInitial)
  const [editingId, setEditingId] = useState<string | number | null>(null)
  const [from, setFrom] = useState({ name: "", createdAt: "", updatedAt: "" })
  const [saveId, setSaveId] = useState<string | number | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  // состояние для добавления
  const [isAdding, setIsAdding] = useState(false);
  const [newWorkName, setNewWorkName] = useState("");

  // помечаем что были локальные изменения
  const localChangesRef = useRef(false)
  const prevRef = useRef(JSON.stringify(apiinitial))

  // созроняем в localstorage
  useEffect(() => {
    localStorage.setItem("work", JSON.stringify(work))
  }, [work])

  // проверка API с защитой от перезаписи локальных изменений
  useEffect(() => {
    const check = () => {
      try{
        if(localChangesRef.current) return

        const d = getWorkHurs()
        const newData = (d?.data ?? []) as WorkData[]
        const serialized = JSON.stringify(newData)

        if(serialized !== prevRef.current){
          const locaRaw = localStorage.getItem('work')
          
          if(!locaRaw || locaRaw === serialized){
             setWork(Array.isArray(newData) ? [...newData] : []);
          }else{
            setWork((prev: typeof work) => {
              const updated = prev.map((c) => {
                const apiWork = newData.find((nc) => nc.id === c.id)
                return apiWork ? {...apiWork, updatedAt: new Date().toISOString(), uuid: uuidv4()} : c
              })
              return updated
            })
          }
        }
      }catch(e){
        console.error("Error checking local changes:", e)
      }
    }
    const intervalId = setInterval(check, 1000)
    return () => clearInterval(intervalId)
  }, [])

  // автодобавление времени работы только при первой загрузки и только если пусто
  useEffect(() => {
    if(work.length > 100) return

    const timer = setTimeout(() => {
      setWork((prev) => {
        if (prev.length > 0) return prev

        const additions = Array.from({ length: 100}, (_, index) => ({
          id: index + 1,
          name: `Work ${index + 1}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          uuid: uuidv4(),
        }))
        localChangesRef.current = true
        return additions
      })
    }, 0)
    return () => clearTimeout(timer)
  }, [work])
  // тут мы начинаем редактирование
  const StartEdit = (c: WorkData) => {
    setEditingId(c.id)
    setFrom({ name: c.name, createdAt: c.createdAt, updatedAt: c.updatedAt})
  }

  // тут мы отказывамеся от редактирования 
  const CanelEdit = () => {
    setEditingId(null)
    setFrom({ name: "", createdAt: "", updatedAt: ""})
  }

  // тут мы сохраняем изменения
   const saveEdit = () => {
    setWork((prev) =>
      prev.map((item) =>
        item.id === editingId
          ? { ...item, name: from.name, createdAt: from.createdAt, updatedAt: new Date().toISOString() }
          : item
      )
    );
    localChangesRef.current = true;
    setSaveId(editingId);
    setTimeout(() => {
      setSaveId(null);
      setToast(null);
    }, 2500);
    CanelEdit();
  };

  // тут мы удаляем запись
  const DeleteData = (id: string | number) => {
    setWork((prev) => prev.filter((item) => item.id !== id))
    localChangesRef.current = true
    
    if (editingId === id) {
      setEditingId(null)
      setFrom({ name: "", createdAt: "", updatedAt: "" })
    }

    if (editingId === id) {
      setSaveId(null)
    }

    setTimeout(() => setToast(null), 2500)
  }

  // тут мы добавляем запись
  const addWork = () => {
    if (!newWorkName.trim()) return

    const newWork: WorkData ={
      id: Date.now(),
      name: newWorkName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      uuid: uuidv4(),
    }
    setWork((prev) => [...prev, newWork])
    localChangesRef.current = true
    setNewWorkName('')
    setIsAdding(false)
    setTimeout(() => setToast(null), 2500)
  }
  return (
    <div className="work">
      <div className="add-wrappers-work">
        {!isAdding ? (
          <button onClick={() => setIsAdding(true)}>Добавить работу</button>
        ) : (
          <div className="add-forms-work">
            <input
              type="text"
              value={newWorkName}
              onChange={(e) => setNewWorkName(e.target.value)}
              placeholder="добавьте новую работу"
              autoFocus
              required
            />
            <button onClick={addWork}>Создать</button>
            <button onClick={() => { setIsAdding(false); setNewWorkName(""); }}>Отмена</button>
          </div>
        )}
      </div>

      {work.length === 0 ? (
        <div>Нет данных</div>
      ) : (
        <>
          <ul>
            {work.map((c) => (
              <li key={c.id} className={`work-item ${saveId === c.id ? "saved" : ""}`}>
                {editingId === c.id ? (
                  <div className="editors">
                    <input
                      value={from.name}
                      onChange={(e) => setFrom((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Название"
                    />
                    <input
                      value={from.createdAt}
                      onChange={(e) => setFrom((f) => ({ ...f, createdAt: e.target.value }))}
                      placeholder="Создано"
                    />
                    <input
                      value={from.updatedAt}
                      onChange={(e) => setFrom((f) => ({ ...f, updatedAt: e.target.value }))}
                      placeholder="Обновлено"
                    />
                    <button onClick={saveEdit}>Сохранить</button>
                    <button onClick={CanelEdit}>Отмена</button>
                    <button onClick={() => DeleteData(c.id)}>Удалить</button>
                  </div>
                ) : (
                  <div className="views-work">
                    <div className="work-infos">
                      <h3>{c.name}</h3>
                      <p className="datess">Создано: {new Date(c.createdAt).toLocaleString()}</p>
                      <p className="datess">Обновлено: {new Date(c.updatedAt).toLocaleString()}</p>
                    </div>
                    <div className="actionsi">
                      <button className="edit-btns" onClick={() => StartEdit(c)}>Редактировать</button>
                    </div>
                    <div className="metas">
                      {saveId === c.id && <span className="badges">Сохранено</span>}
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
  )
}

export default Work