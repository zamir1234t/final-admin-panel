import data from './json/country.json';
export const getCountries = () => {
 if (!data || typeof data !== 'object') return null;
 return { ...data, data: Array.isArray(data.data) ? data.data : [], meta: data.meta || { returned: 0, total: 0 }}
}


