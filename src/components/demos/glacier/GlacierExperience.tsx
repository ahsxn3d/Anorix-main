'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { GlacierAudioEngine } from './glacierAudio';
import { MONOLITHS, STATIONS, type MonolithSpec, type ShaderControls } from './glacierData';
import { GlacierScene, type HoveredTag, type TelemetryData } from './GlacierScene';
import './glacier.css';

function buildInitialControls(): Record<MonolithSpec['id'], ShaderControls> {
  return {
    cryo: { ...MONOLITHS[0].defaults },
    shader: { ...MONOLITHS[1].defaults },
    archive: { ...MONOLITHS[2].defaults },
  };
}

export const GlacierExperience: React.FC = () => {
  const scrollProgressRef = useRef<number>(0);
  const audioRef = useRef<GlacierAudioEngine | null>(null);
  const prevStationRef = useRef<number>(0);

  const [soundOn, setSoundOn] = useState(false);
  const [globalWireframe, setGlobalWireframe] = useState(false);
  const [selectedId, setSelectedId] = useState<MonolithSpec['id'] | null>(null);
  const [hoveredTag, setHoveredTag] = useState<HoveredTag | null>(null);
  const [controlsById, setControlsById] = useState<Record<MonolithSpec['id'], ShaderControls>>(buildInitialControls);
  const [telemetry, setTelemetry] = useState<TelemetryData>({
    x: 0,
    y: 3.1,
    z: 10.8,
    fps: 60,
    progress: 0,
  });

  // Full-viewport takeover attribute ONLY while mounted on /demos/glacier
  useEffect(() => {
    document.documentElement.setAttribute('data-glacier-demo', '1');
    audioRef.current = new GlacierAudioEngine();

    const updateScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      scrollProgressRef.current = p;
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });

    return () => {
      document.documentElement.removeAttribute('data-glacier-demo');
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  // ESC returns to camera spline path
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedId) {
        setSelectedId(null);
        audioRef.current?.playReturn();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId]);

  const activeStationIndex = useMemo(() => {
    const p = telemetry.progress;
    if (p < 0.2) return 0;
    if (p < 0.52) return 1;
    if (p < 0.82) return 2;
    return 3;
  }, [telemetry.progress]);

  useEffect(() => {
    if (activeStationIndex !== prevStationRef.current) {
      prevStationRef.current = activeStationIndex;
      audioRef.current?.playStation();
    }
  }, [activeStationIndex]);

  const activeStation = STATIONS[activeStationIndex];

  const liveAltitude = useMemo(() => {
    const alt = Math.round(2400 - telemetry.progress * 1980);
    return alt.toLocaleString('en-US') + 'M';
  }, [telemetry.progress]);

  const selectedMonolith = useMemo(
    () => (selectedId ? MONOLITHS.find((m) => m.id === selectedId) ?? null : null),
    [selectedId]
  );

  const handleToggleSound = useCallback(() => {
    if (!audioRef.current) return;
    const next = audioRef.current.toggle();
    setSoundOn(next);
  }, []);

  const handleSelectMonolith = useCallback((id: MonolithSpec['id'] | null) => {
    setSelectedId(id);
    if (id) {
      audioRef.current?.playInspect();
    } else {
      audioRef.current?.playReturn();
    }
  }, []);

  const handleHoverSound = useCallback(() => {
    audioRef.current?.playHover();
  }, []);

  const handleJumpStation = useCallback((progress: number) => {
    setSelectedId(null);
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: Math.round(progress * maxScroll), behavior: 'smooth' });
    audioRef.current?.playStation();
  }, []);

  const updateSelectedControl = useCallback(
    <K extends keyof ShaderControls>(key: K, value: ShaderControls[K]) => {
      if (!selectedId) return;
      setControlsById((prev) => ({
        ...prev,
        [selectedId]: {
          ...prev[selectedId],
          [key]: value,
        },
      }));
    },
    [selectedId]
  );

  const activeControls = selectedId ? controlsById[selectedId] : null;

  return (
    <main className="glc-scroll-track" aria-label="GLACIER 001 Interactive 3D Experience">
      <GlacierScene
        scrollProgressRef={scrollProgressRef}
        selectedId={selectedId}
        onSelectMonolith={handleSelectMonolith}
        onHoverChange={setHoveredTag}
        onHoverSound={handleHoverSound}
        globalWireframe={globalWireframe}
        controlsById={controlsById}
        onTelemetry={setTelemetry}
      />

      <div className="glc-grain" aria-hidden="true" />

      <div className="glc-frame">
        {/* Corner technical ticks */}
        <span className="glc-tick glc-tick--tl" aria-hidden="true">+</span>
        <span className="glc-tick glc-tick--tr" aria-hidden="true">+</span>
        <span className="glc-tick glc-tick--bl" aria-hidden="true">+</span>
        <span className="glc-tick glc-tick--br" aria-hidden="true">+</span>

        {/* TOP HUD */}
        <header className="glc-hud-top">
          <div className="glc-brand-cluster">
            <div className="glc-brand-row">
              <span className="glc-brand-title">GLACIER // 001</span>
              <span className="glc-brand-sep">&middot;</span>
              <span className="glc-brand-sub">ANORIX 3D DEMO</span>
            </div>
            <div>
              <Link href="/" className="glc-btn">
                [ &larr; ANORIX ]
              </Link>
            </div>
          </div>

          <div className="glc-top-right">
            <div className="glc-controls-row">
              <button
                type="button"
                className={soundOn ? 'glc-btn is-active' : 'glc-btn'}
                onClick={handleToggleSound}
              >
                SOUND [ {soundOn ? 'ON' : 'OFF'} ]
              </button>
              <button
                type="button"
                className={globalWireframe ? 'glc-btn is-active' : 'glc-btn'}
                onClick={() => setGlobalWireframe((w) => !w)}
              >
                WIREFRAME [ {globalWireframe ? 'ON' : 'OFF'} ]
              </button>
            </div>

            <div className="glc-telemetry" aria-label="Camera coordinates and framerate">
              <span>X <strong>{telemetry.x.toFixed(1)}</strong></span>
              <span>Y <strong>{telemetry.y.toFixed(1)}</strong></span>
              <span>Z <strong>{telemetry.z.toFixed(1)}</strong></span>
              <span>FPS <strong>{telemetry.fps}</strong></span>
            </div>
          </div>
        </header>

        {/* LEFT ALTITUDE & STATION RAIL */}
        <nav className="glc-rail" aria-label="Glacier Stations">
          <div className="glc-alt-readout">
            ALTITUDE
            <span>ALT {liveAltitude}</span>
          </div>
          <div className="glc-station-list">
            {STATIONS.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                className={idx === activeStationIndex ? 'glc-station-btn is-current' : 'glc-station-btn'}
                onClick={() => handleJumpStation(st.progress)}
              >
                <span>{st.index}</span>
                <span>{st.shortLabel}</span>
              </button>
            ))}
          </div>
        </nav>

        {/* 3D-PROJECTED HOVER RETICLE */}
        {hoveredTag && !selectedId && (
          <div
            className="glc-hover-tag"
            style={{ left: hoveredTag.x + 'px', top: hoveredTag.y + 'px' }}
          >
            [ + INSPECT {hoveredTag.code} ]
          </div>
        )}

        {/* ARTIFACT TELEMETRY & LIVE SHADER INSPECTOR DRAWER */}
        {selectedMonolith && activeControls && (
          <aside className="glc-inspector" aria-label="Artifact Telemetry and Live Shader Inspector">
            <div>
              <div className="glc-inspector-head">
                <div className="glc-inspector-kicker">ARTIFACT // {selectedMonolith.code}</div>
                <h2 className="glc-inspector-title">{selectedMonolith.title}</h2>
                <div className="glc-inspector-kicker">{selectedMonolith.subtitle}</div>
                <p className="glc-inspector-desc">{selectedMonolith.description}</p>
              </div>

              <div className="glc-spec-grid">
                {selectedMonolith.specs.map((s) => (
                  <div key={s.label} className="glc-spec-cell">
                    <div className="glc-spec-label">{s.label}</div>
                    <div className="glc-spec-val">{s.value}</div>
                  </div>
                ))}
              </div>

              <div className="glc-sliders">
                <label className="glc-slider-row">
                  <span className="glc-slider-header">
                    <span>FROST DENSITY</span>
                    <span>{activeControls.frostDensity.toFixed(2)}</span>
                  </span>
                  <input
                    className="glc-range"
                    type="range"
                    min={0.05}
                    max={1.0}
                    step={0.01}
                    value={activeControls.frostDensity}
                    onChange={(e) => updateSelectedControl('frostDensity', parseFloat(e.target.value))}
                  />
                </label>

                <label className="glc-slider-row">
                  <span className="glc-slider-header">
                    <span>IOR / RIM GLOW</span>
                    <span>{activeControls.iorRim.toFixed(2)}</span>
                  </span>
                  <input
                    className="glc-range"
                    type="range"
                    min={0.4}
                    max={2.4}
                    step={0.02}
                    value={activeControls.iorRim}
                    onChange={(e) => updateSelectedControl('iorRim', parseFloat(e.target.value))}
                  />
                </label>

                <label className="glc-slider-row">
                  <span className="glc-slider-header">
                    <span>ROTATION SPEED</span>
                    <span>{activeControls.rotationSpeed.toFixed(2)}x</span>
                  </span>
                  <input
                    className="glc-range"
                    type="range"
                    min={0.0}
                    max={2.5}
                    step={0.05}
                    value={activeControls.rotationSpeed}
                    onChange={(e) => updateSelectedControl('rotationSpeed', parseFloat(e.target.value))}
                  />
                </label>

                <div className="glc-inspector-toggle">
                  <span className="glc-slider-header">ARTIFACT WIREFRAME</span>
                  <button
                    type="button"
                    className={activeControls.wireframe ? 'glc-btn glc-btn--dark is-active' : 'glc-btn glc-btn--dark'}
                    onClick={() => updateSelectedControl('wireframe', !activeControls.wireframe)}
                  >
                    {activeControls.wireframe ? '[ ON ]' : '[ OFF ]'}
                  </button>
                </div>
              </div>
            </div>

            <div className="glc-inspector-foot">
              <div className="glc-orbit-hint">DRAG VIEWPORT TO ORBIT ARTIFACT</div>
              <button
                type="button"
                className="glc-btn glc-btn--dark"
                onClick={() => handleSelectMonolith(null)}
              >
                [ ESC / RETURN TO PATH ]
              </button>
            </div>
          </aside>
        )}

        {/* BOTTOM HUD */}
        <footer className="glc-hud-bottom">
          <div className="glc-station-card">
            <div className="glc-station-meta">
              <span>SECTOR {activeStation.index} / 04</span>
              <span>&middot;</span>
              <span>ALT {activeStation.altitudeLabel}</span>
            </div>
            <h1 className="glc-station-title">{activeStation.title}</h1>
            <p className="glc-station-caption">{activeStation.caption}</p>
            {activeStation.monolithId && !selectedId && (
              <div className="glc-station-action">
                <button
                  type="button"
                  className="glc-btn"
                  data-inspect-trigger={activeStation.monolithId}
                  onClick={() => handleSelectMonolith(activeStation.monolithId ?? null)}
                >
                  [ + INSPECT {activeStation.title} ]
                </button>
              </div>
            )}
          </div>

          <div className="glc-bottom-right">
            <div className="glc-prompt">
              {selectedId
                ? 'DRAG TO ORBIT · ESC TO RETURN'
                : 'SCROLL TO FLY · CLICK MONOLITH TO INSPECT'}
            </div>
            <div className="glc-progress-bar" aria-hidden="true">
              <div
                className="glc-progress-fill"
                style={{ width: Math.round(telemetry.progress * 100) + '%' }}
              />
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
};
