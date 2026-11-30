import { Marker } from '@react-google-maps/api';
import { useEffect, useState } from 'react';

function MarcoHome({ location }) {
    const [iconeUrl, setIconeUrl] = useState(null);

    useEffect(() => {
        if (!location) return;

            const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="54" height="62" viewBox="0 0 44 52">
        <!-- Sombra oval por trás -->
        <ellipse cx="22" cy="44" rx="14" ry="4" fill="rgba(0,0,0,0.25)"/>
    
        <!-- Fundo transparente -->
        <rect width="44" height="44" fill="transparent"/>
    
        <!-- Círculo rosa forte -->
        <circle cx="22" cy="22" r="20" style="fill:#e11d48;stroke:white;stroke-width:3"/>
    
        <!-- Casa branca estilizada -->
        <!-- Corpo da casa -->
        <rect x="14" y="20" width="16" height="12" rx="2" fill="white"/>
        <!-- Telhado -->
        <polygon points="22,12 12,20 32,20" fill="#fbcfe8" stroke="#ffffff" stroke-width="1.5"/>
        <!-- Porta -->
        <rect x="20" y="24" width="4" height="8" rx="1" fill="#ec4899"/>
        <!-- Janela -->
        <rect x="16" y="22" width="3.5" height="3.5" rx="0.8" fill="#ec4899"/>
    </svg>
    `;


        const blob = new Blob([svg], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        setIconeUrl(url);

        return () => {
            if (url) URL.revokeObjectURL(url);
        };
    }, [location]);

    if (!location || !iconeUrl) return null;

    return (
        <Marker
            position={location}
            title="🏠 A tua casa"
            icon={{
                url: iconeUrl,
                scaledSize: new window.google.maps.Size(52, 56),
                anchor: new window.google.maps.Point(26, 52),

            }}
            zIndex={1000}
        />
    );
}

export default MarcoHome;
