//! Draws the portfolio's laptop in 3D with WebGPU; the page lays its terminal over the screen as ordinary HTML.

mod model;
mod pose;

use model::{Key, Part, KEY_COLOR, KEY_Y};
use pose::{Pose, Viewport, CAMERA_DISTANCE, EYE_DISTANCE, CLOSED};
use wasm_bindgen::prelude::*;
use wgpu::*;

const SAMPLES: u32 = 4;
const VERTICES: u32 = 28 * 9 * 6;

fn fail(e: impl std::fmt::Display) -> JsError {
    JsError::new(&e.to_string())
}

fn bytes(values: &[f32]) -> Vec<u8> {
    values.iter().flat_map(|v| v.to_le_bytes()).collect()
}

#[wasm_bindgen]
pub struct Laptop {
    canvas: web_sys::HtmlCanvasElement,
    surface: Surface<'static>,
    device: Device,
    queue: Queue,
    config: SurfaceConfiguration,
    pipeline: RenderPipeline,
    scene: Buffer,
    part_buffer: Buffer,
    bindings: BindGroup,
    targets: Option<(TextureView, TextureView)>,
    parts: Vec<Part>,
    keys: Vec<Key>,
    hovered: Option<usize>,
    held: bool,
    view: Viewport,
    angle: f32,
    speed: f32,
    lean: [f32; 2],
    last_time: f64,
}

#[wasm_bindgen]
impl Laptop {
    pub async fn create(canvas: web_sys::HtmlCanvasElement) -> Result<Laptop, JsError> {
        let instance = Instance::new(&InstanceDescriptor { backends: Backends::BROWSER_WEBGPU, ..Default::default() });
        let surface = instance.create_surface(SurfaceTarget::Canvas(canvas.clone())).map_err(fail)?;
        let options = RequestAdapterOptions { compatible_surface: Some(&surface), ..Default::default() };
        let adapter = instance.request_adapter(&options).await.map_err(fail)?;
        let (device, queue) = adapter.request_device(&Default::default()).await.map_err(fail)?;
        let config = surface.get_default_config(&adapter, 1, 1).ok_or_else(|| fail("canvas not supported"))?;

        let shader = device.create_shader_module(include_wgsl!("laptop.wgsl"));
        let target = ColorTargetState { format: config.format, blend: Some(BlendState::ALPHA_BLENDING), write_mask: ColorWrites::ALL };
        let pipeline = device.create_render_pipeline(&RenderPipelineDescriptor {
            label: None,
            layout: None,
            vertex: VertexState { module: &shader, entry_point: None, compilation_options: Default::default(), buffers: &[] },
            fragment: Some(FragmentState { module: &shader, entry_point: None, compilation_options: Default::default(), targets: &[Some(target)] }),
            primitive: Default::default(),
            depth_stencil: Some(DepthStencilState {
                format: TextureFormat::Depth24Plus,
                depth_write_enabled: true,
                depth_compare: CompareFunction::Less,
                stencil: Default::default(),
                bias: Default::default(),
            }),
            multisample: MultisampleState { count: SAMPLES, ..Default::default() },
            multiview: None,
            cache: None,
        });

        let (parts, keys) = model::build();
        let buffer = |size, usage| {
            device.create_buffer(&BufferDescriptor { label: None, size, usage: usage | BufferUsages::COPY_DST, mapped_at_creation: false })
        };
        let scene = buffer(48, BufferUsages::UNIFORM);
        let part_buffer = buffer(parts.len() as u64 * 48, BufferUsages::STORAGE);
        let bindings = device.create_bind_group(&BindGroupDescriptor {
            label: None,
            layout: &pipeline.get_bind_group_layout(0),
            entries: &[
                BindGroupEntry { binding: 0, resource: scene.as_entire_binding() },
                BindGroupEntry { binding: 1, resource: part_buffer.as_entire_binding() },
            ],
        });
        Ok(Laptop {
            canvas, surface, device, queue, config, pipeline, scene, part_buffer, bindings, parts, keys, hovered: None, held: false,
            targets: None, view: Viewport::default(), angle: CLOSED, speed: 0.0, lean: [0.0; 2], last_time: 0.0,
        })
    }

    /// Fits the drawing to the page and returns the width and height the screen element should have.
    pub fn resize(&mut self, width: f32, height: f32, pixel_ratio: f32) -> Vec<f32> {
        self.view = Viewport { width, height };
        let limit = self.device.limits().max_texture_dimension_2d;
        let pixels = |v: f32| ((v * pixel_ratio) as u32).clamp(1, limit);
        (self.config.width, self.config.height) = (pixels(width), pixels(height));
        self.canvas.set_width(self.config.width);
        self.canvas.set_height(self.config.height);
        self.surface.configure(&self.device, &self.config);
        let texture = |format| {
            self.device
                .create_texture(&TextureDescriptor {
                    label: None,
                    size: Extent3d { width: self.config.width, height: self.config.height, depth_or_array_layers: 1 },
                    mip_level_count: 1,
                    sample_count: SAMPLES,
                    dimension: TextureDimension::D2,
                    format,
                    usage: TextureUsages::RENDER_ATTACHMENT,
                    view_formats: &[],
                })
                .create_view(&Default::default())
        };
        self.targets = Some((texture(self.config.format), texture(TextureFormat::Depth24Plus)));
        self.view.screen_size().to_vec()
    }

    /// Highlights the key under the pointer, holds it down while `held`, and returns its name.
    pub fn point(&mut self, x: f32, y: f32, held: bool) -> Option<String> {
        let pose = Pose::new(self.angle, self.lean);
        // The lid hides the keys until it's partly open.
        self.hovered = self.keys.iter().position(|key| {
            let part = &self.parts[key.part];
            self.angle > 100.0 && pose.covers(self.view, part.center, part.half, [x, y])
        });
        self.held = held;
        self.hovered.map(|i| self.keys[i].name.clone())
    }

    /// Draws one frame and returns whether anything is still moving. `pressed` holds lowercase key names, one per line;
    /// `lean_x` and `lean_y` say where the viewer is looking from, -1 to 1, rightwards and upwards.
    pub fn draw(&mut self, time: f64, target: f32, dragging: bool, pressed: &str, lean_x: f32, lean_y: f32) -> bool {
        // A long gap means nothing was moving, so animation resumes as if one normal frame had passed.
        let elapsed = (time - self.last_time) / 1000.0;
        let dt = if elapsed > 0.1 { 0.016 } else { elapsed as f32 };
        self.last_time = time;
        let lid_moving = self.move_lid(target, dragging, dt);
        let keys_moving = self.move_keys(pressed, dt);
        let leaning = self.move_lean([lean_x, lean_y], dt);
        self.render();
        lid_moving || keys_moving || leaning
    }

    /// The screen's CSS `matrix3d` (16 numbers), then 1 if the screen faces the viewer, then the drag handle's page x and y.
    pub fn placement(&self) -> Vec<f32> {
        let pose = Pose::new(self.angle, self.lean);
        let (mut matrix, facing) = pose.screen_matrix(self.view);
        if self.speed == 0.0 && self.lean == [0.0; 2] {
            // Whole pixels keep the text sharp once the lid is still.
            matrix[12] = matrix[12].round();
            matrix[13] = matrix[13].round();
        }
        let mut out = matrix.to_vec();
        out.push(facing as u8 as f32);
        out.extend(pose.handle(self.view));
        out
    }
}

impl Laptop {
    fn move_lid(&mut self, target: f32, dragging: bool, dt: f32) -> bool {
        const STIFFNESS: f32 = 6.0;
        for _ in 0..4 {
            let pull = (target - self.angle) * STIFFNESS * STIFFNESS - 2.0 * STIFFNESS * self.speed;
            self.speed += pull * dt / 4.0;
            self.angle += self.speed * dt / 4.0;
        }
        if dragging || ((target - self.angle).abs() < 0.02 && self.speed.abs() < 0.1) {
            (self.angle, self.speed) = (target, 0.0);
        }
        self.speed != 0.0
    }

    fn move_lean(&mut self, target: [f32; 2], dt: f32) -> bool {
        for (lean, goal) in self.lean.iter_mut().zip(target) {
            *lean += (goal - *lean) * (1.0 - (-dt * 6.0).exp());
            if (goal - *lean).abs() < 0.002 {
                *lean = goal;
            }
        }
        self.lean != target
    }

    fn move_keys(&mut self, pressed: &str, dt: f32) -> bool {
        let mut moving = false;
        // The tall enter key is two boxes, which light up and move together.
        let enter = self.hovered.is_some_and(|i| self.keys[i].name == "enter");
        for (i, key) in self.keys.iter_mut().enumerate() {
            let pointed = self.hovered == Some(i) || (enter && key.name == "enter");
            let down = (pointed && self.held) || (!key.name.is_empty() && pressed.split('\n').any(|p| p == key.name));
            let goal = down as u8 as f32;
            key.pressed += (goal - key.pressed) * (1.0 - (-dt * 35.0).exp());
            if (goal - key.pressed).abs() < 0.01 {
                key.pressed = goal;
            }
            moving |= key.pressed != goal;
            let part = &mut self.parts[key.part];
            part.center[1] = KEY_Y - 0.004 * key.pressed;
            part.color = KEY_COLOR + 0.1 * key.pressed + if pointed { 0.03 } else { 0.0 };
        }
        moving
    }

    fn render(&self) {
        let (Some((color, depth)), Ok(frame)) = (&self.targets, self.surface.get_current_texture()) else { return };
        let pose = Pose::new(self.angle, self.lean);
        let focal = 2.0 * CAMERA_DISTANCE * self.view.unit();
        let scene = [
            pose.camera.0, pose.camera.1, pose.lid.0, pose.lid.1,
            focal / self.view.width, focal / self.view.height, pose.hinge_y, EYE_DISTANCE,
            pose.opening, 0.0, pose.turn.0, pose.turn.1,
        ];
        let parts: Vec<f32> = self.parts.iter().flat_map(Part::pack).collect();
        self.queue.write_buffer(&self.scene, 0, &bytes(&scene));
        self.queue.write_buffer(&self.part_buffer, 0, &bytes(&parts));

        let page = 0xee as f64 / 255.0;
        let output = frame.texture.create_view(&Default::default());
        let mut encoder = self.device.create_command_encoder(&Default::default());
        {
            let mut pass = encoder.begin_render_pass(&RenderPassDescriptor {
                color_attachments: &[Some(RenderPassColorAttachment {
                    view: color,
                    resolve_target: Some(&output),
                    ops: Operations { load: LoadOp::Clear(Color { r: page, g: page, b: page, a: 1.0 }), store: StoreOp::Discard },
                })],
                depth_stencil_attachment: Some(RenderPassDepthStencilAttachment {
                    view: depth,
                    depth_ops: Some(Operations { load: LoadOp::Clear(1.0), store: StoreOp::Discard }),
                    stencil_ops: None,
                }),
                ..Default::default()
            });
            pass.set_pipeline(&self.pipeline);
            pass.set_bind_group(0, &self.bindings, &[]);
            pass.draw(0..VERTICES, 0..self.parts.len() as u32);
        }
        self.queue.submit([encoder.finish()]);
        frame.present();
    }
}
