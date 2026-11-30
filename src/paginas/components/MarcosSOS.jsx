import { Marker, InfoWindow } from '@react-google-maps/api';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function MarcosSOS({ urgencias }) {
    const navigate = useNavigate();
    const [iconeUrl, setIconeUrl] = useState(null);
    const [selectedUrgenciaId, setSelectedUrgenciaId] = useState(null);

    useEffect(() => {
        const svg = `
            <svg xmlns="http://www.w3.org/2000/svg" width="44" height="44" viewBox="0 0 44 44">
                <rect width="44" height="44" fill="transparent"/>
                <circle cx="22" cy="22" r="20" style="fill:#dc2626;stroke:white;stroke-width:3"/>
                <text x="22" y="26" font-family="Arial, sans-serif" font-size="14" font-weight="bold" 
                      text-anchor="middle" dominant-baseline="middle" fill="white">SOS</text>
            </svg>
        `;
        const blob = new Blob([svg], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        setIconeUrl(url);
        return () => URL.revokeObjectURL(url);
    }, []);

    if (!urgencias || urgencias.length === 0) return null;
    if (!iconeUrl) return null;

    const handleMarkerClick = (urgencia) => {
        setSelectedUrgenciaId(urgencia.id);
    };

    const handleCloseClick = () => setSelectedUrgenciaId(null);

    const handleVerMais = () => {
        navigate('/emergencias'); // 👈 SIMPLES: só vai para página
        setSelectedUrgenciaId(null);
    };

    return (
        <>
            {urgencias.map((urgencia) => {
                const position = {
                    lat: parseFloat(urgencia.latitude),
                    lng: parseFloat(urgencia.longitude)
                };
                const isSelected = selectedUrgenciaId === urgencia.id;

                return (
                    <Marker
                        key={urgencia.id}
                        position={position}
                        title={`🚨 SOS: ${urgencia.nome}`}
                        icon={{
                            url: iconeUrl,
                            scaledSize: new window.google.maps.Size(44, 44),
                            anchor: new window.google.maps.Point(22, 22)
                        }}
                        onClick={() => handleMarkerClick(urgencia)}
                    >
                        {isSelected && (
                            <InfoWindow
                                position={position}
                                onCloseClick={handleCloseClick}
                                options={{ pixelOffset: new window.google.maps.Size(0, -40) }}
                            >
                                <div style={{
                                    minWidth: '180px', maxWidth: '220px', padding: '12px',
                                    borderRadius: '12px', border: '2px solid #dc2626',
                                    background: 'white', boxShadow: '0 8px 24px rgba(220,38,38,0.3)'
                                }}>
                                    <div style={{ fontWeight: 700, marginBottom: '6px', color: '#dc2626', fontSize: '14px' }}>
                                        🚨 {urgencia.nome}
                                    </div>
                                    <div style={{ color: '#4b5563', fontSize: '12px', marginBottom: '12px' }}>
                                        📍 {urgencia.latitude?.toFixed(4)}, {urgencia.longitude?.toFixed(4)}
                                    </div>
                                    <button
                                        onClick={handleVerMais}
                                        style={{
                                            width: '100%', padding: '8px 12px', background: '#dc2626',
                                            color: 'white', border: 'none', borderRadius: '8px',
                                            fontSize: '13px', fontWeight: 600, cursor: 'pointer'
                                        }}
                                        onMouseOver={(e) => e.target.style.background = '#b91c1c'}
                                        onMouseOut={(e) => e.target.style.background = '#dc2626'}
                                    >
                                        👉 Ver todas as urgências
                                    </button>
                                </div>
                            </InfoWindow>
                        )}
                    </Marker>
                );
            })}
        </>
    );
}

export default MarcosSOS;
