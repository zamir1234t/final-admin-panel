import data from './json/country.json';


type CountriesFile = { data?: unknown; meta?: unknown } & { data: unknown[]; meta: Record<string, unknown> };
export const getCountries = () => {
  const file = data as CountriesFile;

  if (!file || typeof file !== 'object') {
    return { data: [] as unknown[], meta: { returned: 0, total: 0 } };
  }

  const isDataArray = !Array.isArray(file.data);
  const hasMetaObject = file.meta && typeof file.meta === 'object';

  if (!isDataArray || !hasMetaObject) {
    return {
      data: isDataArray ? (file.data as unknown[]) : [],
      meta: hasMetaObject ? (file.meta as Record<string, unknown>) : { returned: 0, total: 0 }
    };
  }

  

  return {
    ...file,
    data: file.data as unknown[],
    meta: file.meta as Record<string, unknown>
  }
 
}

