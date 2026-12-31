//! Where the laptop is for a given lid angle, and how its screen maps to page pixels so real HTML can sit on it.
//! Lengths are in lid heights, with the hinge at the origin, y up and z towards the viewer.

/// The body, screen and bezels have the proportions of a 14-inch MacBook Pro: 31.26 by 22.12 cm, with a 3024 by 1964 screen.
pub const WIDTH: f32 = 1.413;
pub const CLOSED: f32 = 70.0;
const OPEN: f32 = 186.0;
pub const CAMERA_DISTANCE: f32 = 4.0;
/// Height and depth of the line the lid turns on: halfway up the body, near its back edge. The parts list measures from the body's top.
pub const HINGE: [f32; 2] = [-0.018, -0.006];
/// How far the glass is from the hinge line, which is how far behind the hinge the open screen stands.
const SETBACK: f32 = 0.002 - HINGE[0];
/// The camera moves in by the same amount, so the open screen is still exactly life-size and its text stays sharp.
pub const EYE_DISTANCE: f32 = CAMERA_DISTANCE - SETBACK;
const SCREEN_WIDTH: f32 = WIDTH - 0.045;
const SCREEN_TOP: f32 = 0.98;
const SCREEN_BOTTOM: f32 = 0.0915;

fn mix(a: f32, b: f32, t: f32) -> f32 {
    a + (b - a) * t
}

#[derive(Clone, Copy, Default)]
pub struct Viewport {
    pub width: f32,
    pub height: f32,
}

impl Viewport {
    /// Page pixels per lid height, chosen so the lid fits; on narrow pages the front of the base runs off the sides.
    pub fn unit(&self) -> f32 {
        (self.height / 1.4).min(self.width / 1.45)
    }

    pub fn screen_size(&self) -> [f32; 2] {
        [SCREEN_WIDTH * self.unit(), (SCREEN_TOP - SCREEN_BOTTOM) * self.unit()]
    }
}

/// How far the viewer leans to look around the laptop, in degrees at the edge of the page.
const LEAN: [f32; 2] = [5.0, 2.5];

pub struct Pose {
    pub camera: (f32, f32),
    pub turn: (f32, f32),
    pub lid: (f32, f32),
    pub opening: f32,
    pub hinge_y: f32,
}

impl Pose {
    /// `lean` runs from -1 to 1, rightwards and upwards.
    pub fn new(angle: f32, lean: [f32; 2]) -> Self {
        let t = (angle - CLOSED) / (OPEN - CLOSED);
        let u = t.clamp(0.0, 1.0);
        let elevation = mix(32.0, 10.0, u) + lean[1] * LEAN[1];
        // Opening 90 degrees plus the resting camera's elevation makes the screen face the camera squarely, which keeps text sharp.
        let opening = (t * 100.0).to_radians();
        Pose {
            camera: elevation.to_radians().sin_cos(),
            turn: (lean[0] * LEAN[0]).to_radians().sin_cos(),
            lid: opening.sin_cos(),
            opening,
            hinge_y: mix(0.262, -0.338, u),
        }
    }

    /// Projects a point on the screen, `h` up the lid, to page x and y, both still multiplied by the returned depth.
    /// With `one` set to 0 it projects a direction instead.
    fn project(&self, view: Viewport, x: f32, h: f32, one: f32) -> [f32; 3] {
        let ((cam_s, cam_c), (turn_s, turn_c)) = (self.camera, self.turn);
        let (h, back) = (h - HINGE[1] * one, SETBACK * one);
        let (y, z) = (h * self.lid.0 + back * self.lid.1, h * self.lid.1 - back * self.lid.0);
        let (x, z) = (x * turn_c - z * turn_s, x * turn_s + z * turn_c);
        let up = y * cam_c - z * cam_s + self.hinge_y * one;
        let depth = (EYE_DISTANCE * one - y * cam_s - z * cam_c) / CAMERA_DISTANCE;
        let unit = view.unit();
        [unit * x + view.width / 2.0 * depth, -unit * up + view.height / 2.0 * depth, depth]
    }

    /// The CSS `matrix3d` placing the screen element, and whether the screen faces the viewer.
    pub fn screen_matrix(&self, view: Viewport) -> ([f32; 16], bool) {
        let pixel = 1.0 / view.unit();
        let [ax, ay, aw] = self.project(view, pixel, 0.0, 0.0);
        let [bx, by, bw] = self.project(view, 0.0, -pixel, 0.0);
        let [cx, cy, cw] = self.project(view, -SCREEN_WIDTH / 2.0, SCREEN_TOP, 1.0);
        let facing = ax * (by * cw - cy * bw) - bx * (ay * cw - cy * aw) + cx * (ay * bw - by * aw) > 0.0;
        ([ax, ay, 0., aw, bx, by, 0., bw, 0., 0., 1., 0., cx, cy, 0., cw], facing)
    }

    /// Whether the page position `at` is on the top face of a box lying on the base.
    pub fn covers(&self, view: Viewport, center: [f32; 3], half: [f32; 3], at: [f32; 2]) -> bool {
        let ((cam_s, cam_c), (turn_s, turn_c)) = (self.camera, self.turn);
        let corners = [(-1.0, -1.0), (1.0, -1.0), (1.0, 1.0), (-1.0, 1.0)].map(|(i, j)| {
            let [x, y, z] = [center[0] + i * half[0], center[1] + half[1] - HINGE[0], center[2] + j * half[2] - HINGE[1]];
            let (x, z) = (x * turn_c - z * turn_s, x * turn_s + z * turn_c);
            let scale = view.unit() * CAMERA_DISTANCE / (EYE_DISTANCE - y * cam_s - z * cam_c);
            [view.width / 2.0 + x * scale, view.height / 2.0 - (y * cam_c - z * cam_s + self.hinge_y) * scale]
        });
        (0..4).all(|i| {
            let ([ax, ay], [bx, by]) = (corners[i], corners[(i + 1) % 4]);
            (bx - ax) * (at[1] - ay) - (by - ay) * (at[0] - ax) >= 0.0
        })
    }

    /// Page position of the middle of the lid's top edge, where the drag handle goes.
    pub fn handle(&self, view: Viewport) -> [f32; 2] {
        let [x, y, depth] = self.project(view, 0.0, 1.0, 1.0);
        [x / depth, y / depth]
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    const VIEW: Viewport = Viewport { width: 1400.0, height: 900.0 };

    #[test]
    fn open_screen_is_undistorted_and_on_the_page() {
        let (m, facing) = Pose::new(OPEN, [0.0; 2]).screen_matrix(VIEW);
        assert!(facing);
        for (i, want) in [(0, 1.0), (4, 0.0), (5, 1.0), (7, 0.0), (15, 1.0)] {
            assert!((m[i] - want).abs() < 1e-3, "m[{i}] = {}", m[i]);
        }
        let [w, h] = VIEW.screen_size();
        assert!((w / h - 3024.0 / 1964.0).abs() < 0.01);
        assert!((m[12] * 2.0 + w - VIEW.width).abs() < 0.1);
        assert!(m[13] > 0.0 && m[13] + h < VIEW.height);
    }

    #[test]
    fn pointer_finds_the_box_under_it() {
        let pose = Pose::new(OPEN, [0.0; 2]);
        let covers = |at| pose.covers(VIEW, [0.0, 0.0, 0.5], [0.05, 0.004, 0.05], at);
        let rows: Vec<bool> = (450..900).map(|y| covers([700.0, y as f32])).collect();
        assert!(rows.contains(&true));
        assert!(!covers([100.0, 100.0]));
    }

    #[test]
    fn closed_screen_faces_away() {
        assert!(!Pose::new(CLOSED, [0.0; 2]).screen_matrix(VIEW).1);
    }

    #[test]
    fn leaning_right_brings_the_right_side_closer() {
        let pose = Pose::new(OPEN, [1.0, 0.0]);
        let height_at = |x| {
            let [top, bottom] = [SCREEN_TOP, SCREEN_BOTTOM].map(|h| pose.project(VIEW, x, h, 1.0));
            bottom[1] / bottom[2] - top[1] / top[2]
        };
        assert!(height_at(0.7) > height_at(-0.7));
        assert!(pose.screen_matrix(VIEW).1);
    }
}
