import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { SceneCanvas } from './scene/SceneCanvas';
import { CameraPreset } from './scene/CameraPresetController';
import { TopNav } from './components/TopNav';
import { ControlPanel } from './components/ControlPanel';
import { MetricsCards } from './components/MetricsCards';
import { ScientificCharts } from './components/ScientificCharts';
import { StatusStrip } from './components/StatusStrip';
import { ExportModal } from './components/ExportModal';
import { HelpModal } from './components/HelpModal';
import {
  RadarConfig,
  TargetDefinition,
  TestGridConfig,
  ScenarioSnapshot,
  SweepPoint,
  DEFAULT_TEST_GRID,
  calculatePeakGainDbi,
  calculateMaxDetectionRange,
  evaluateTarget,
  evaluateTestGrid,
  runBeamwidthSweep,
  targetSphericalToWorld,
  generateRandomTargetAhead,
} from './engine';
import { useTheme } from './theme/ThemeContext';
import { ChevronUp, ChevronDown, BarChart2 } from 'lucide-react';

export const DEFAULT_RADAR_CONFIG: RadarConfig = {
  frequencyGHz: 77,
  transmitPowerDbm: 20, // 100 mW
  receiverSensitivityDbm: -110,
  horizontalHpbwDeg: 90, // Initial wide-beam default
  verticalHpbwDeg: 20, // Fixed illustrative vertical HPBW
  aggregateLossesDb: 3,
  antennaEfficiency: 0.65,
};

export const createTarget = (
  id: string,
  name: string,
  kind: TargetDefinition['kind'],
  rangeM: number,
  azimuthDeg: number,
  heightM: number,
  rcsM2: number,
  trainZ: number = 0
): TargetDefinition => {
  const world = targetSphericalToWorld(rangeM, azimuthDeg, heightM, trainZ);
  return {
    id,
    name,
    kind,
    rangeM,
    azimuthDeg,
    heightM,
    rcsM2,
    worldX: world.x,
    worldY: world.y,
    worldZ: world.z,
  };
};

export const DEFAULT_TARGETS: TargetDefinition[] = [
  createTarget('t-boresight', 'Boresight Obstacle', 'large', 35, 0, 0.5, 2.5),
  createTarget('t-right-edge', 'Starboard Corridor', 'small', 30, 35, 0.5, 1.2),
  createTarget('t-left-edge', 'Port Corridor', 'small', 25, -35, 0.5, 1.0),
  createTarget('t-outside-fov', 'Trackside Clearance Target', 'small', 20, 58, 0.5, 3.0),
  createTarget('t-far-low-rcs', 'Far Low-RCS Debris', 'low_rcs', 140, 5, 0.5, 0.05),
];

export default function App() {
  const { theme } = useTheme();
  // Scenario State
  const [radar, setRadar] = useState<RadarConfig>(DEFAULT_RADAR_CONFIG);
  const [targets, setTargets] = useState<TargetDefinition[]>(DEFAULT_TARGETS);
  const [testGrid, setTestGrid] = useState<TestGridConfig>(DEFAULT_TEST_GRID);
  const [displayRangeM, setDisplayRangeM] = useState<number>(150);

  // Train playback state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [trainSpeedMps, setTrainSpeedMps] = useState<number>(15); // ~54 km/h
  const [trainZ, setTrainZ] = useState<number>(0);
  const [autoSpawnTargets, setAutoSpawnTargets] = useState<boolean>(true);
  const lastSpawnZ = React.useRef<number>(0);
  const targetCounter = React.useRef<number>(1);

  // Camera & Selection
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('three-quarter');
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);

  // Visual toggles
  const [showRadiationPattern, setShowRadiationPattern] = useState(true);
  const [showDetectionRegion, setShowDetectionRegion] = useState(true);
  const [showBlindZones, setShowBlindZones] = useState(true);
  const [showCenterline, setShowCenterline] = useState(true);
  const [showBoundaries, setShowBoundaries] = useState(true);
  const [showAntennaAxes, setShowAntennaAxes] = useState(false);

  // Baseline state (Narrow-beam baseline e.g. 30°)
  const [baselineRadar, setBaselineRadar] = useState<RadarConfig | null>(() => ({
    ...DEFAULT_RADAR_CONFIG,
    horizontalHpbwDeg: 30, // 30° narrow-beam reference baseline
    angularFovHorizDeg: 30,
  }));

  // Results & Charts UI State
  const [showChartsPanel, setShowChartsPanel] = useState(true);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isSweeping, setIsSweeping] = useState(false);

  // -------------------------------------------------------------------------
  // DETERMINISTIC RF ENGINE CALCULATIONS
  // -------------------------------------------------------------------------

  // 1. Peak Gain & Boresight Detection Range
  const peakGainDbi = useMemo(() => {
    return calculatePeakGainDbi(
      radar.horizontalHpbwDeg,
      radar.verticalHpbwDeg,
      radar.antennaEfficiency
    );
  }, [radar.horizontalHpbwDeg, radar.verticalHpbwDeg, radar.antennaEfficiency]);

  const baselinePeakGainDbi = useMemo(() => {
    if (!baselineRadar) return null;
    return calculatePeakGainDbi(
      baselineRadar.horizontalHpbwDeg,
      baselineRadar.verticalHpbwDeg,
      baselineRadar.antennaEfficiency
    );
  }, [baselineRadar]);

  const boresightDetectionRangeM = useMemo(() => {
    return calculateMaxDetectionRange(
      radar,
      0,
      0,
      testGrid.referenceRcsM2
    );
  }, [radar, testGrid.referenceRcsM2]);

  // 2. Target Evaluations
  const targetEvaluations = useMemo(() => {
    return targets.map((t) =>
      evaluateTarget(t, radar, { x: 0, y: 0, z: trainZ })
    );
  }, [targets, radar, trainZ]);

  // 3. Ground-plane Blind-Zone Grid
  const { cells: gridCells, metrics: blindZoneMetrics } = useMemo(() => {
    return evaluateTestGrid(radar, testGrid);
  }, [radar, testGrid]);

  const baselineBlindZoneMetrics = useMemo(() => {
    if (!baselineRadar) return null;
    return evaluateTestGrid(baselineRadar, testGrid).metrics;
  }, [baselineRadar, testGrid]);

  // 4. Beamwidth Parameter Sweep Results
  const [sweepResults, setSweepResults] = useState<SweepPoint[]>(() => {
    return runBeamwidthSweep(DEFAULT_RADAR_CONFIG, DEFAULT_TARGETS, DEFAULT_TEST_GRID);
  });

  const handleRunSweep = useCallback(() => {
    setIsSweeping(true);
    setTimeout(() => {
      const results = runBeamwidthSweep(radar, targets, testGrid);
      setSweepResults(results);
      setIsSweeping(false);
    }, 50);
  }, [radar, targets, testGrid]);

  // Target operations
  const handleUpdateTarget = useCallback(
    (updated: TargetDefinition) => {
      const world = targetSphericalToWorld(
        updated.rangeM,
        updated.azimuthDeg,
        updated.heightM,
        trainZ
      );
      const withWorld: TargetDefinition = {
        ...updated,
        worldX: world.x,
        worldY: world.y,
        worldZ: world.z,
      };
      setTargets((prev) => prev.map((t) => (t.id === withWorld.id ? withWorld : t)));
    },
    [trainZ]
  );

  const handleAddTarget = useCallback(() => {
    const newId = `t-${Date.now()}`;
    const newTarget = createTarget(
      newId,
      `Target ${targets.length + 1}`,
      'small',
      40,
      15,
      0.5,
      1.0,
      trainZ
    );
    setTargets((prev) => [...prev, newTarget]);
    setSelectedTargetId(newId);
  }, [targets.length, trainZ]);

  const handleDeleteTarget = useCallback((id: string) => {
    setTargets((prev) => prev.filter((t) => t.id !== id));
    setSelectedTargetId(null);
  }, []);

  const handleResetTargets = useCallback(() => {
    setTargets(DEFAULT_TARGETS);
    setSelectedTargetId(null);
  }, []);

  // Train kinematics & procedural obstacle generator
  const handleTrainPositionUpdate = useCallback(
    (newZ: number) => {
      setTrainZ(newZ);

      // Generate random targets at random azimuths as the train moves forward
      if (autoSpawnTargets && newZ - lastSpawnZ.current >= 28) {
        lastSpawnZ.current = newZ;
        const spawned = generateRandomTargetAhead(newZ, targetCounter.current++);

        setTargets((prev) => {
          // Remove targets that the train has passed by more than 35m behind
          const active = prev.filter((t) => (t.worldZ ?? 0) >= newZ - 35);
          return [...active, spawned];
        });
      }
    },
    [autoSpawnTargets]
  );

  const handleResetTrain = useCallback(() => {
    setIsPlaying(false);
    setTrainZ(0);
    lastSpawnZ.current = 0;
    targetCounter.current = 1;
    setTargets(DEFAULT_TARGETS);
  }, []);

  // Baseline operations
  const handleSaveBaseline = useCallback(() => {
    setBaselineRadar({ ...radar });
  }, [radar]);

  const handleClearBaseline = useCallback(() => {
    setBaselineRadar(null);
  }, []);

  // Scenario operations
  const handleResetScenario = useCallback(() => {
    setRadar(DEFAULT_RADAR_CONFIG);
    setTargets(DEFAULT_TARGETS);
    setTestGrid(DEFAULT_TEST_GRID);
    setDisplayRangeM(150);
    setTrainZ(0);
    setIsPlaying(false);
    setSelectedTargetId(null);
    lastSpawnZ.current = 0;
    targetCounter.current = 1;
    setBaselineRadar({
      ...DEFAULT_RADAR_CONFIG,
      horizontalHpbwDeg: 30,
      angularFovHorizDeg: 30,
    });
  }, []);

  const handleImportScenario = useCallback((scenario: ScenarioSnapshot) => {
    setRadar(scenario.radar);
    setTargets(scenario.targets);
    if (scenario.testGrid) setTestGrid(scenario.testGrid);
    if (scenario.displayRangeM) setDisplayRangeM(scenario.displayRangeM);
    if (scenario.trainSpeedMps !== undefined) setTrainSpeedMps(scenario.trainSpeedMps);
    if (scenario.trainPositionM !== undefined) setTrainZ(scenario.trainPositionM);
    if (scenario.baseline) setBaselineRadar(scenario.baseline.radar);
    setSelectedTargetId(null);
  }, []);

  return (
    <div
      className="flex flex-col h-screen w-screen overflow-hidden transition-colors"
      style={{
        backgroundColor: 'var(--bg-workspace)',
        color: 'var(--text-primary)',
      }}
    >
      {/* 1. TOP NAVIGATION */}
      <TopNav
        cameraPreset={cameraPreset}
        onSelectCameraPreset={setCameraPreset}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
        onResetScenario={handleResetScenario}
      />

      {/* 2. MAIN WORKSPACE (3D VIEWPORT 65-70% + CONTROL PANEL 30-35%) */}
      <div className="flex flex-1 min-h-0 relative overflow-hidden">
        {/* 3D Viewport (Dominant Visual Focus, ~68% width) */}
        <div className="flex-1 h-full relative overflow-hidden">
          <SceneCanvas
            radar={radar}
            targetEvaluations={targetEvaluations}
            selectedTargetId={selectedTargetId}
            onSelectTarget={setSelectedTargetId}
            gridCells={gridCells}
            testGridConfig={testGrid}
            displayRangeM={displayRangeM}
            boresightDetectionRangeM={boresightDetectionRangeM}
            isPlaying={isPlaying}
            trainSpeedMps={trainSpeedMps}
            trainZ={trainZ}
            onTrainPositionUpdate={handleTrainPositionUpdate}
            cameraPreset={cameraPreset}
            showRadiationPattern={showRadiationPattern}
            showDetectionRegion={showDetectionRegion}
            showBlindZones={showBlindZones}
            showCenterline={showCenterline}
            showBoundaries={showBoundaries}
            showAntennaAxes={showAntennaAxes}
          />

          {/* Quick HUD Overlay over 3D Viewport */}
          <div className="absolute top-3 left-3 pointer-events-none flex flex-col gap-1.5 z-10 font-mono text-[11px]">
            <div
              className="backdrop-blur-sm px-2.5 py-1 rounded-sm border border-l-2 shadow-sm flex items-center gap-2"
              style={{
                backgroundColor: 'var(--bg-panel)',
                borderColor: 'var(--border-subtle)',
                borderLeftColor: theme.accent,
                color: theme.accentText,
              }}
            >
              <span className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Beamwidth
              </span>
              <span className="font-semibold">{radar.horizontalHpbwDeg}° HPBW</span>
              {baselineRadar && (
                <span className="text-amber-400 text-[10px]">
                  (Base {baselineRadar.horizontalHpbwDeg}°)
                </span>
              )}
            </div>
            <div
              className="backdrop-blur-sm px-2.5 py-1 rounded-sm border border-l-2 border-l-rose-500 shadow-sm flex items-center gap-2"
              style={{
                backgroundColor: 'var(--bg-panel)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <span className="text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Corridor Blind Zone
              </span>
              <span className="text-rose-400 font-bold">
                {blindZoneMetrics.blindZonePercent}%
              </span>
            </div>
          </div>
        </div>

        {/* Control Panel (30-35% width beside viewport) */}
        <div className="w-80 md:w-96 h-full flex-shrink-0 z-10 shadow-2xl">
          <ControlPanel
            radar={radar}
            onChangeRadar={setRadar}
            displayRangeM={displayRangeM}
            onChangeDisplayRange={setDisplayRangeM}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying((p) => !p)}
            onResetTrain={handleResetTrain}
            trainSpeedMps={trainSpeedMps}
            onChangeSpeed={setTrainSpeedMps}
            autoSpawnTargets={autoSpawnTargets}
            onToggleAutoSpawn={setAutoSpawnTargets}
            showRadiationPattern={showRadiationPattern}
            onToggleRadiation={setShowRadiationPattern}
            showBlindZones={showBlindZones}
            onToggleBlindZones={setShowBlindZones}
            showCenterline={showCenterline}
            onToggleCenterline={setShowCenterline}
            showBoundaries={showBoundaries}
            onToggleBoundaries={setShowBoundaries}
            showAntennaAxes={showAntennaAxes}
            onToggleAntennaAxes={setShowAntennaAxes}
            targets={targets}
            targetEvaluations={targetEvaluations}
            selectedTargetId={selectedTargetId}
            onSelectTarget={setSelectedTargetId}
            onUpdateTarget={handleUpdateTarget}
            onAddTarget={handleAddTarget}
            onDeleteTarget={handleDeleteTarget}
            onResetTargets={handleResetTargets}
            baselineRadar={baselineRadar}
            onSaveBaseline={handleSaveBaseline}
            onClearBaseline={handleClearBaseline}
            onResetScenario={handleResetScenario}
          />
        </div>
      </div>

      {/* 3. COLLAPSIBLE RESULTS & SCIENTIFIC ANALYSIS PANEL */}
      <div
        className="flex-shrink-0 border-t select-none z-20 transition-colors"
        style={{
          backgroundColor: 'var(--bg-panel)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {/* Toggle Collapse Bar */}
        <div
          onClick={() => setShowChartsPanel((s) => !s)}
          className="h-7 px-4 cursor-pointer flex items-center justify-between text-xs border-b transition-colors"
          style={{
            backgroundColor: 'var(--bg-panel-header)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          <div className="flex items-center gap-2 font-mono text-[11px]">
            <BarChart2 className="w-3.5 h-3.5" style={{ color: theme.accent }} />
            <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              SCIENTIFIC ANALYSIS & PERFORMANCE CHARTS
            </span>
            <span style={{ color: 'var(--text-muted)' }}>
              (Polar Pattern, Gain vs. Angle, Range vs. Angle, 1/R⁴ Roll-off, Sweeps)
            </span>
          </div>
          <div className="flex items-center gap-1 text-[11px]" style={{ color: theme.accent }}>
            <span>{showChartsPanel ? 'Collapse' : 'Expand'}</span>
            {showChartsPanel ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </div>
        </div>

        {/* Live Metrics Cards (Always visible) */}
        <MetricsCards
          hpbwDeg={radar.horizontalHpbwDeg}
          angularFovDeg={radar.angularFovHorizDeg ?? radar.horizontalHpbwDeg}
          peakGainDbi={peakGainDbi}
          boresightDetectionRangeM={boresightDetectionRangeM}
          blindZoneMetrics={blindZoneMetrics}
          targetEvaluations={targetEvaluations}
          baselineMetrics={baselineBlindZoneMetrics}
          baselinePeakGainDbi={baselinePeakGainDbi}
        />

        {/* Detailed Scientific Charts (Expandable) */}
        {showChartsPanel && (
          <div
            className="h-64 p-3 border-t transition-colors"
            style={{
              backgroundColor: 'var(--bg-panel)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <ScientificCharts
              radar={radar}
              baselineRadar={baselineRadar}
              sweepResults={sweepResults}
              gridConfig={testGrid}
              onRunSweep={handleRunSweep}
              isSweeping={isSweeping}
            />
          </div>
        )}
      </div>

      {/* 4. STATUS STRIP (BOTTOM EDGE) */}
      <StatusStrip
        isPlaying={isPlaying}
        trainZ={trainZ}
        trainSpeedMps={trainSpeedMps}
      />

      {/* 5. MODALS */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        radar={radar}
        targets={targets}
        targetEvaluations={targetEvaluations}
        blindZoneMetrics={blindZoneMetrics}
        sweepResults={sweepResults}
        gridConfig={testGrid}
        trainSpeedMps={trainSpeedMps}
        trainZ={trainZ}
        displayRangeM={displayRangeM}
        baselineRadar={baselineRadar}
        onImportScenario={handleImportScenario}
      />

      <HelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />
    </div>
  );
}
