import type { ReactionKind, Parameters } from './kinetics';
export interface SceneView {
  canvas: HTMLCanvasElement;
  sync(fraction: number, conversion: number, volume: number): void;
  tick(dt: number, delta: number): void;
  render(): void;
  dispose(): void;
}
export function createScene(host: HTMLElement, kind: ReactionKind, parameters: Parameters): SceneView;
