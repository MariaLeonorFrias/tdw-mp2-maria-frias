import supabase from './supabaseClient'


export async function getClinicasPorBounds(bounds) {
    try {
        console.log('📍 A buscar clínicas com bounds:', bounds);

        const { data, error } = await supabase
            .from('clinicas_veterinarias')
            .select('*')
            .gte('latitude', bounds.south)   // latitude maior ou igual ao sul
            .lte('latitude', bounds.north)   // latitude menor ou igual ao norte
            .gte('longitude', bounds.west)   // longitude maior ou igual ao oeste
            .lte('longitude', bounds.east)   // longitude menor ou igual ao este

        if (error) {
            console.error('❌ Erro ao buscar clínicas:', error)
            return []
        }

        console.log(`✅ ${data.length} clínicas encontradas na área visível`)
        return data
    } catch (error) {
        console.error('❌ Erro na requisição:', error)
        return []
    }
}
