import { ImageResponse } from 'next/og';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ size: string }> }
) {
  const { size } = await params;
  const dimension = size === '512' ? 512 : 180;
  const radius = Math.round(dimension * 0.22);
  const fontSize = Math.round(dimension * 0.58);

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: `${radius}px`,
        background: 'linear-gradient(135deg, #41D1FF 0%, #BD34FE 100%)',
      }}
    >
      <div style={{ fontSize: `${fontSize}px`, lineHeight: 1 }}>⚡</div>
    </div>,
    { width: dimension, height: dimension }
  );
}
