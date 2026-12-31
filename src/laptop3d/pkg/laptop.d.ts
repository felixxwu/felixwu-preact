/* tslint:disable */
/* eslint-disable */
export class Laptop {
  private constructor();
  free(): void;
  [Symbol.dispose](): void;
  /**
   * Draws one frame and returns whether anything is still moving. `pressed` holds lowercase key names, one per line;
   * `lean_x` and `lean_y` say where the viewer is looking from, -1 to 1, rightwards and upwards.
   */
  draw(time: number, target: number, dragging: boolean, pressed: string, lean_x: number, lean_y: number): boolean;
  /**
   * Highlights the key under the pointer, holds it down while `held`, and returns its name.
   */
  point(x: number, y: number, held: boolean): string | undefined;
  static create(canvas: HTMLCanvasElement): Promise<Laptop>;
  /**
   * Fits the drawing to the page and returns the width and height the screen element should have.
   */
  resize(width: number, height: number, pixel_ratio: number): Float32Array;
  /**
   * The screen's CSS `matrix3d` (16 numbers), then 1 if the screen faces the viewer, then the drag handle's page x and y.
   */
  placement(): Float32Array;
}

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
  readonly memory: WebAssembly.Memory;
  readonly __wbg_laptop_free: (a: number, b: number) => void;
  readonly laptop_create: (a: number) => number;
  readonly laptop_draw: (a: number, b: number, c: number, d: number, e: number, f: number, g: number, h: number) => number;
  readonly laptop_placement: (a: number, b: number) => void;
  readonly laptop_point: (a: number, b: number, c: number, d: number, e: number) => void;
  readonly laptop_resize: (a: number, b: number, c: number, d: number, e: number) => void;
  readonly __wbindgen_export_0: (a: number) => void;
  readonly __wbindgen_export_1: (a: number, b: number) => number;
  readonly __wbindgen_export_2: (a: number, b: number, c: number, d: number) => number;
  readonly __wbindgen_export_3: WebAssembly.Table;
  readonly __wbindgen_add_to_stack_pointer: (a: number) => number;
  readonly __wbindgen_export_4: (a: number, b: number, c: number) => void;
  readonly __wbindgen_export_5: (a: number, b: number, c: number) => void;
  readonly __wbindgen_export_6: (a: number, b: number, c: number, d: number) => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;
/**
* Instantiates the given `module`, which can either be bytes or
* a precompiled `WebAssembly.Module`.
*
* @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
*
* @returns {InitOutput}
*/
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
* If `module_or_path` is {RequestInfo} or {URL}, makes a request and
* for everything else, calls `WebAssembly.instantiate` directly.
*
* @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
*
* @returns {Promise<InitOutput>}
*/
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
