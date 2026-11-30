import  supabase  from './supabaseClient'; // ajusta o caminho

export const getUrgenciasPorBounds = async (areaBounds) => {
    const { data, error } = await supabase
        .from('urgencias')
        .select('*')
        .gte('latitude', areaBounds.south)
        .lte('latitude', areaBounds.north)
        .gte('longitude', areaBounds.west)
        .lte('longitude', areaBounds.east);

    if (error) {
        console.error('Erro ao buscar urgências:', error);
        return [];
    }
    return data || [];
};
