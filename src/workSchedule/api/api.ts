import type React from 'react';
import data from './json/work.json'
type WorkComponentProps = React.ComponentProps<React.ComponentType<unknown>> & { data: unknown;  }
type workData = { data?: unknown; meta?: unknown} & { data: unknown; meta: Record<string, unknown> }
export const getWorkHurs = () => {
    const file = data as workData

    if(!file || typeof file !== 'object'){
        return { data: {} as unknown, meta: {} }
    }

    try {
        if (file.data && Array.isArray(file.data as unknown)) {
            return {
                ...(file as unknown as WorkComponentProps),
                data: file.data as unknown 
            }
        } else {
            return { data: file.data as unknown || {}, meta: file.meta as Record<string, unknown> }
            }
    }catch(e){
       return { e: e, data: [] as unknown[], meta: {error: e,} }
    }
}