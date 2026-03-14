import "./city.scss";
import { getcity } from "./apis/apies";
import { useState, useEffect, useRef } from "react";
import { v4 as uuidv4 } from 'uuid';


function City() {
  const resps = getcity();
  const apiInitial = resps?.data ?? [];
// это для того чтобы при открытии страницы всегда быть наверху, так как может быть много городов и пользователь может открывать страницу не с самого начала
  window.scrollTo(0, 0)

  const getinitial = () => {
    try {
      const raw = localStorage.getItem("city");
      if (typeof raw === "string" && raw.length) {
        return JSON.parse(raw);
      }
    } catch (e) {
      console.error(e);
    }

    return apiInitial.map(c => ({
      c,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      uuid: uuidv4(),
    }));
  };

  const [city, setCity] = useState(getinitial);
  // помечае что были локальные изменения на всякий случай если нужно будет отследить
  const  localChangesRef = useRef(false)

  
  useEffect(() => {
    localStorage.setItem("city", JSON.stringify(city));
  }, [city]);

  const handleDelete = (id: number) => {
    setCity((prev: typeof city) => prev.filter((item: typeof city[0]) => item.id !== id));
    localChangesRef.current = true;
  };
  

  useEffect(() => {
    if (city.length > 100) return; 
    
    const timer = setTimeout(() => {
      setCity((prevCountries: typeof city[]) => {
        if (prevCountries.length > 0 ) return prevCountries; 
        
        const additions = Array.from({ length: 100 }, (_, i) => ({
          id: i + 1,
          name: `city ${i + 1}`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          uuid: uuidv4()
        }));
        
        localChangesRef.current = true;
        return additions;
      });
    }, 0);
    return () => clearTimeout(timer );
  }, [ city ]);

  return (
    <>
     <div className="local-cointeiners">
      <div className="cointernes">
       <header>
        {city.map((c: typeof city[0])=> (
          <div key={c.id} className="city-item">
           <li>{c.name}</li>
           <li>{c.createdAt}</li>
           <li>{c.updatedAt}</li>
            <button onClick={() => handleDelete(c.id)}>Удалить</button>
          </div>
        ))}
      </header>
     </div>
     </div>
    </>
  );
}

export default City;
