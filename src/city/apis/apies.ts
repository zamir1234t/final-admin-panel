import data from './json/city.json'

type cityData = { data?: unknown; meta?: unknown } & { data : unknown[]; meta: Record<string, unknown> }
export const getcity = () => {
    const files = data as cityData

    if(!files || typeof files !== 'object') {
        return { data: [] as unknown[], meta: { returned: 0, total: 0 } }
    }
    
    try{
        if (files.data && Array.isArray(files.data)) {
            return {
                ...files as Record<string, unknown>,
                data: files.data as unknown[],
                meta: files.meta as Record<string, unknown>
            }
        } else {
            return { data: files.data as unknown[] || {}, meta: files.meta as Record<string, unknown> }
        }
    } catch(e) {
       return { e: e, data: [] as unknown[], meta: { e,  undefined } 
        } 
       
    }
}

