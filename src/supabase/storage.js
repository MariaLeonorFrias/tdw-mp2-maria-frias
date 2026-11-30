const PROJECT_URL = 'https://rygqelgzkmtjvtccafvq.supabase.co';
const BUCKET = 'InfoVet_images';

export const getAssetUrl = (path) => {
    return `${PROJECT_URL}/storage/v1/object/public/${BUCKET}/${path}`;
};
