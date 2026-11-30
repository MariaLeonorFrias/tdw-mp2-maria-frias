import { Marker, InfoWindow } from '@react-google-maps/api';
import { useEffect, useState } from 'react';

function MarcosVET({ clinicas }) {
    const [iconeUrl, setIconeUrl] = useState(null);
    const [selectedClinicaId, setSelectedClinicaId] = useState(null);

    useEffect(() => {
        const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44">
        <rect width="44" height="44" fill="transparent"/>
        <circle cx="22" cy="22" r="20" style="fill:#16a34a;stroke:white;stroke-width:3"/>
        <path d="M 18.5 10 h 7 v 24 h -7 z M 10 18.5 h 24 v 7 h -24 z" fill="white"/>
    </svg>
`;
        const blob = new Blob([svg], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        setIconeUrl(url);

        return () => {
            if (url) URL.revokeObjectURL(url);
        };
    }, []);

    if (!clinicas || clinicas.length === 0) return null;
    if (!iconeUrl) return null;

    const handleMarkerClick = (clinica) => {
        setSelectedClinicaId(clinica.id);
    };

    const handleCloseClick = () => {
        setSelectedClinicaId(null);
    };

    return (
        <>
            {clinicas.map((clinica) => {
                const position = {
                    lat: parseFloat(clinica.latitude),
                    lng: parseFloat(clinica.longitude)
                };

                const isSelected = selectedClinicaId === clinica.id;

                return (
                    <Marker
                        key={clinica.id}
                        position={position}
                        title={clinica.nome}
                        icon={{
                            url: iconeUrl,
                            scaledSize: new window.google.maps.Size(44, 44),
                            anchor: new window.google.maps.Point(22, 22)
                        }}
                        onClick={() => handleMarkerClick(clinica)}
                    >
                        {isSelected && (
                            <InfoWindow
                                position={position}
                                onCloseClick={handleCloseClick}
                                options={{
                                    pixelOffset: new window.google.maps.Size(0, -40) // sobe um pouco acima do marker
                                }}
                            >
                                {/* MINI CARD BEM PEQUENO */}
                                <div
                                    style={{
                                        minWidth: '140px',
                                        maxWidth: '180px',
                                        padding: '6px 8px',
                                        borderRadius: '8px',
                                        border: '1px solid #16a34a',
                                        fontSize: '12px',
                                        lineHeight: 1.4
                                    }}
                                >
                                    <div
                                        style={{
                                            fontWeight: 700,
                                            marginBottom: '5px',
                                            color: '#16a34a',
                                        }}
                                    >
                                        {clinica.nome}
                                    </div>
                                    <div style={{ color: '#4b5563' }}>
                                        Lat: {clinica.latitude}
                                        <br />
                                        Lng: {clinica.longitude}
                                    </div>
                                </div>
                            </InfoWindow>
                        )}
                    </Marker>
                );
            })}
        </>
    );
}

export default MarcosVET;
