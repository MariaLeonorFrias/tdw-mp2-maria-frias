// supabase/emergenciasService.js
import supabase  from './supabaseClient';

// Ajusta o nome da tabela e colunas ao teu schema
export async function getUrgencias() {
    const { data, error } = await supabase
        .from('urgencias_vet') // nome da tua tabela
        .select('*')
        .order('prioridade', { ascending: false }); // opcional

    if (error) {
        console.error('Erro a buscar urgências:', error);
        return [];
    }

    return data || [];
}
