import { Marker } from '@react-google-maps/api';

function MarcoUser({ location }) {
    if (!location) return null;

    return (
        <Marker
            position={location}
            title="Estou aqui"

        />
    );
}

export default MarcoUser;
