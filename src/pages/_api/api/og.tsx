import { ImageResponse } from '@takumi-rs/image-response/wasm'
import wasm from '@takumi-rs/wasm/takumi_wasm_bg.wasm?url'
// @ts-expect-error -- vite arraybuffer import
import hbSetFont from './fonts/HBSet-Light.otf?arraybuffer'
// @ts-expect-error -- vite arraybuffer import
import pilatFont from './fonts/Pilat-Book.otf?arraybuffer'

function getTitleFontSize(title: string): number {
  if (title.length > 34) return 90
  if (title.length > 24) return 105
  return 127
}

export default async function handler(request: Request) {
  const url = new URL(request.url)
  const title = url.searchParams.get('title') || 'Tempo'
  const section = url.searchParams.get('section') || ''
  const subsection = url.searchParams.get('subsection') || ''

  const isSubsection = !!subsection
  const leftLabel = isSubsection ? section : 'TEMPO'
  const rightLabel = isSubsection ? subsection : section

  const fontSize = getTitleFontSize(title)

  const bgUrl = new URL('/og-bg.png', url.origin).href

  const wasmUrl = new URL(wasm, url.origin)
  const module = await fetch(wasmUrl).then((r) => r.arrayBuffer())

  try {
    return new ImageResponse(
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#F3F3F3',
          position: 'relative',
        }}
      >
        {/* Background pattern */}
        {/** biome-ignore lint/a11y/useAltText: og image */}
        <img
          src={bgUrl}
          width={1200}
          height={657}
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
        />

        {/* Pill / tag at top center */}
        {rightLabel && (
          <div
            style={{
              position: 'absolute',
              top: 50,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                borderRadius: 7,
                border: '1px solid rgba(0,0,0,0.2)',
                backgroundColor: '#F3F3F3',
                height: 40,
              }}
            >
              {/* Left label (plain bg) */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 16px',
                  height: 40,
                  fontFamily: 'Pilat',
                  fontSize: 22,
                  fontWeight: 500,
                  letterSpacing: '0.03em',
                  color: '#3D3D3D',
                  lineHeight: 1,
                }}
              >
                {leftLabel}
              </div>
              {/* Right label (darker pill) */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '0 18px',
                  height: 40,
                  backgroundColor: '#E7E7E7',
                  borderRadius: 6,
                  fontFamily: 'Pilat',
                  fontSize: 22,
                  fontWeight: 500,
                  letterSpacing: '0.03em',
                  color: '#3D3D3D',
                  lineHeight: 1,
                }}
              >
                {rightLabel}
              </div>
            </div>
          </div>
        )}

        {/* Title text */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            maxWidth: 1040,
            padding: '0 40px',
            fontFamily: 'HBSet',
            fontSize,
            fontWeight: 300,
            letterSpacing: '-0.04em',
            color: 'black',
            lineHeight: 1.05,
          }}
        >
          {title}
        </div>

        {/* Tempo "T" logo at bottom center */}
        {/** biome-ignore lint/a11y/noSvgWithoutTitle: og image */}
        <svg
          width="28"
          height="34"
          viewBox="0 0 28 34"
          fill="none"
          style={{ position: 'absolute', bottom: 52, left: 586 }}
        >
          <path
            d="M10.179 33.796H0.976L9.506 7.66H-1.403L0.976 0H31.369L28.99 7.66H18.664L10.179 33.796Z"
            fill="black"
          />
        </svg>
      </div>,
      {
        module,
        width: 1200,
        height: 657,
        fonts: [
          { name: 'HBSet', data: hbSetFont, weight: 300, style: 'normal' as const },
          { name: 'Pilat', data: pilatFont, weight: 500, style: 'normal' as const },
        ],
      },
    )
  } catch (error) {
    console.error(error)
    return new Response('Failed to generate OG image', { status: 500 })
  }
}
