import { ImageResponse } from 'next/og';

export const alt = 'UK AI Policy Tracker';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// The picture shown when a link to the site is shared.
export default function Image() {
    return new ImageResponse(
        (
            <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 90, background: '#0F172A', color: 'white', borderTop: '14px solid #C8102E' }}>
                <div style={{ fontSize: 76, fontWeight: 700 }}>UK AI Policy Tracker</div>
                <div style={{ fontSize: 36, marginTop: 28, color: '#cbd5e1' }}>AI law, regulation, consultations and guidance from UK government and regulators</div>
            </div>
        ),
        size,
    );
}
