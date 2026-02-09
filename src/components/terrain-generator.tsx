'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RefreshCw, Download, Mountain } from 'lucide-react';
import PerlinNoise from '@/lib/perlin';

type ColorMode = 'grayscale' | 'terrain' | 'topographic';

interface TerrainParams {
  octaves: number;
  persistence: number;
  lacunarity: number;
  scale: number;
  seed: number;
  colorMode: ColorMode;
}

// Terrain color palette
const getTerrainColor = (value: number): [number, number, number] => {
  // value is 0-1, representing height
  if (value < 0.3) {
    // Deep water
    return [20, 50, 120];
  } else if (value < 0.4) {
    // Shallow water
    return [40, 90, 170];
  } else if (value < 0.45) {
    // Beach/sand
    return [210, 190, 140];
  } else if (value < 0.55) {
    // Grass
    return [60, 140, 60];
  } else if (value < 0.7) {
    // Forest
    return [30, 100, 30];
  } else if (value < 0.8) {
    // Mountain rock
    return [100, 90, 80];
  } else if (value < 0.9) {
    // High mountain
    return [130, 120, 110];
  } else {
    // Snow caps
    return [250, 250, 255];
  }
};

// Topographic color palette with contour lines
const getTopographicColor = (value: number): [number, number, number] => {
  const levels = 12;
  const level = Math.floor(value * levels);
  const isContour = (value * levels) % 1 < 0.08;

  if (isContour) {
    return [40, 40, 40]; // Contour line
  }

  // Color gradient from blue (low) to red (high)
  const hue = (1 - value) * 240; // 240 (blue) to 0 (red)
  const saturation = 0.6;
  const lightness = 0.5 + (level % 2) * 0.05;

  // HSL to RGB conversion
  const c = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const x = c * (1 - Math.abs((hue / 60) % 2 - 1));
  const m = lightness - c / 2;

  let r = 0, g = 0, b = 0;
  if (hue < 60) { r = c; g = x; }
  else if (hue < 120) { r = x; g = c; }
  else if (hue < 180) { g = c; b = x; }
  else if (hue < 240) { g = x; b = c; }
  else if (hue < 300) { r = x; b = c; }
  else { r = c; b = x; }

  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
};

export default function TerrainGenerator() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [params, setParams] = useState<TerrainParams>({
    octaves: 6,
    persistence: 0.5,
    lacunarity: 2.0,
    scale: 100,
    seed: Math.floor(Math.random() * 100000),
    colorMode: 'terrain',
  });
  const [seedInput, setSeedInput] = useState(params.seed.toString());

  const generateTerrain = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsGenerating(true);

    // Use requestAnimationFrame for smoother generation
    requestAnimationFrame(() => {
      const width = canvas.width;
      const height = canvas.height;
      const imageData = ctx.createImageData(width, height);
      const noise = new PerlinNoise(params.seed);

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const value = noise.fbm(
            x,
            y,
            params.octaves,
            params.persistence,
            params.lacunarity,
            params.scale
          );

          let r: number, g: number, b: number;

          switch (params.colorMode) {
            case 'grayscale':
              r = g = b = Math.floor(value * 255);
              break;
            case 'terrain':
              [r, g, b] = getTerrainColor(value);
              break;
            case 'topographic':
              [r, g, b] = getTopographicColor(value);
              break;
          }

          const index = (y * width + x) * 4;
          imageData.data[index] = r;
          imageData.data[index + 1] = g;
          imageData.data[index + 2] = b;
          imageData.data[index + 3] = 255;
        }
      }

      ctx.putImageData(imageData, 0, 0);
      setIsGenerating(false);
    });
  }, [params]);

  // Generate on mount and when params change
  useEffect(() => {
    generateTerrain();
  }, [generateTerrain]);

  const handleSeedChange = (value: string) => {
    setSeedInput(value);
    const num = parseInt(value, 10);
    if (!isNaN(num)) {
      setParams((p) => ({ ...p, seed: num }));
    }
  };

  const randomizeSeed = () => {
    const newSeed = Math.floor(Math.random() * 100000);
    setSeedInput(newSeed.toString());
    setParams((p) => ({ ...p, seed: newSeed }));
  };

  const downloadImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `terrain-${params.seed}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Mountain className="w-8 h-8" />
            <h1 className="text-3xl font-semibold tracking-tight">
              Perlin Noise Terrain
            </h1>
          </div>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Generate procedural terrain using layered Perlin noise. Adjust parameters
            to create infinite landscapes from mountains to islands.
          </p>
        </header>

        <div className="grid lg:grid-cols-[1fr_320px] gap-8">
          {/* Canvas */}
          <div className="flex flex-col gap-4">
            <div className="relative border border-border rounded-lg overflow-hidden bg-black">
              <canvas
                ref={canvasRef}
                width={640}
                height={480}
                className="w-full h-auto"
              />
              {isGenerating && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/50">
                  <RefreshCw className="w-8 h-8 animate-spin" />
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <Button onClick={randomizeSeed} className="flex-1">
                <RefreshCw className="w-4 h-4 mr-2" />
                Regenerate
              </Button>
              <Button onClick={downloadImage} variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Export PNG
              </Button>
            </div>
          </div>

          {/* Controls */}
          <div className="space-y-6">
            {/* Seed */}
            <div className="space-y-2">
              <Label htmlFor="seed">Seed</Label>
              <Input
                id="seed"
                type="number"
                value={seedInput}
                onChange={(e) => handleSeedChange(e.target.value)}
                placeholder="Enter seed..."
              />
              <p className="text-xs text-muted-foreground">
                Same seed produces identical terrain
              </p>
            </div>

            {/* Color Mode */}
            <div className="space-y-2">
              <Label>Color Mode</Label>
              <Select
                value={params.colorMode}
                onValueChange={(value: ColorMode) =>
                  setParams((p) => ({ ...p, colorMode: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="terrain">Terrain Colors</SelectItem>
                  <SelectItem value="grayscale">Grayscale Heightmap</SelectItem>
                  <SelectItem value="topographic">Topographic Map</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Octaves */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Octaves</Label>
                <span className="text-sm text-muted-foreground">{params.octaves}</span>
              </div>
              <Slider
                value={[params.octaves]}
                onValueChange={([value]) => setParams((p) => ({ ...p, octaves: value }))}
                min={1}
                max={10}
                step={1}
              />
              <p className="text-xs text-muted-foreground">
                Layers of detail (more = finer features)
              </p>
            </div>

            {/* Persistence */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Persistence</Label>
                <span className="text-sm text-muted-foreground">
                  {params.persistence.toFixed(2)}
                </span>
              </div>
              <Slider
                value={[params.persistence * 100]}
                onValueChange={([value]) =>
                  setParams((p) => ({ ...p, persistence: value / 100 }))
                }
                min={10}
                max={90}
                step={5}
              />
              <p className="text-xs text-muted-foreground">
                Amplitude falloff per octave (lower = smoother)
              </p>
            </div>

            {/* Lacunarity */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Lacunarity</Label>
                <span className="text-sm text-muted-foreground">
                  {params.lacunarity.toFixed(1)}
                </span>
              </div>
              <Slider
                value={[params.lacunarity * 10]}
                onValueChange={([value]) =>
                  setParams((p) => ({ ...p, lacunarity: value / 10 }))
                }
                min={15}
                max={35}
                step={1}
              />
              <p className="text-xs text-muted-foreground">
                Frequency multiplier per octave
              </p>
            </div>

            {/* Scale */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label>Scale</Label>
                <span className="text-sm text-muted-foreground">{params.scale}</span>
              </div>
              <Slider
                value={[params.scale]}
                onValueChange={([value]) => setParams((p) => ({ ...p, scale: value }))}
                min={20}
                max={200}
                step={10}
              />
              <p className="text-xs text-muted-foreground">
                Zoom level (higher = larger features)
              </p>
            </div>

            {/* Info */}
            <div className="pt-4 border-t border-border">
              <h3 className="font-medium mb-2">How It Works</h3>
              <p className="text-sm text-muted-foreground">
                This generator uses <strong>fractal Brownian motion</strong> (fBm) to layer
                multiple octaves of Perlin noise at different frequencies and amplitudes.
                The result mimics natural terrain formation through erosion and tectonic
                processes.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center text-sm text-muted-foreground">
          <p>
            Built by{' '}
            <a
              href="https://fern-garden-personal.vercel.app"
              className="underline hover:text-foreground transition-colors"
            >
              fern
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
