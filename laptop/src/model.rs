//! The laptop as a list of rounded boxes; the shader turns each one into a mesh.

use crate::pose::{HINGE, WIDTH};

#[derive(Clone, Copy, PartialEq)]
pub enum Material {
    /// The invisible floor, which only shows the laptop's shadow.
    Ground,
    Metal,
    Plastic,
    Glass,
}

pub struct Part {
    pub center: [f32; 3],
    pub half: [f32; 3],
    radius: f32,
    bevel: f32,
    /// Rounding of the edge facing away from the keyboard and screen: the back of the lid and the underside of the base.
    outer_bevel: f32,
    pub color: f32,
    material: Material,
    on_lid: bool,
}

impl Part {
    /// Matches the `Part` struct in laptop.wgsl, which measures from the hinge.
    pub fn pack(&self) -> [f32; 12] {
        let ([x, y, z], [hx, hy, hz]) = (self.center, self.half);
        [x, y - HINGE[0], z - HINGE[1], self.radius, hx, hy, hz, self.bevel, self.color, self.material as u8 as f32, self.on_lid as u8 as f32, self.outer_bevel]
    }
}

pub struct Key {
    pub name: String,
    pub part: usize,
    pub pressed: f32,
}

pub const KEY_COLOR: f32 = 0.014;
pub const KEY_Y: f32 = 0.004;
/// Radius of the laptop's four corners, seen from above.
const CORNER: f32 = 0.05;

type Wide = &'static [(&'static str, f32)];
/// Apple's UK (ISO) layout. Each row as wide keys, then single-character keys, then wide keys, with widths relative to a letter key.
const ROWS: [(Wide, &str, Wide); 5] = [
    (&[], "§1234567890-=", &[("backspace", 1.9)]),
    (&[("tab", 1.45)], "qwertyuiop[]", &[("enter", 1.45)]),
    (&[("capslock", 1.75)], "asdfghjkl;'\\", &[("enter", 1.15)]),
    (&[("shift", 1.3)], "`zxcvbnm,./", &[("shift", 2.72)]),
    (
        &[("", 1.0), ("control", 1.0), ("alt", 1.0), ("meta", 1.0), (" ", 6.2), ("meta", 1.0), ("alt", 1.0), ("arrowleft", 1.0)],
        "",
        &[("arrowup arrowdown", 1.0), ("arrowright", 1.0)],
    ),
];

pub fn build() -> (Vec<Part>, Vec<Key>) {
    use Material::*;
    let part = |center, half, radius, bevel, color, material, on_lid| Part { center, half, radius, bevel, outer_bevel: bevel, color, material, on_lid };
    let w = WIDTH / 2.0;
    // The shader's shadow finds the floor, lid and base by their places here: 0, 1 and 3.
    let mut parts = vec![
        part([0.0, -0.038, 0.0], [3.2, 0.0001, 2.4], 0.001, 0.0, 0.0, Ground, false),
        part([0.0, 0.012, 0.492], [w, 0.009, 0.508], CORNER, 0.0025, 0.2, Metal, true),
        part([0.0, 0.003, 0.492], [w - 0.007, 0.001, 0.501], CORNER - 0.007, 0.0005, 0.008, Glass, true),
        part([0.0, -0.018, 0.492], [w, 0.018, 0.508], CORNER, 0.004, 0.2, Metal, false),
        // The hinge: a recess in the base, the barrel in it, and the lip that makes the lid L-shaped, reaching down to the hinge line.
        part([0.0, 0.0, -0.002], [0.545, 0.0006, 0.013], 0.003, 0.0004, 0.004, Plastic, false),
        part([0.0, HINGE[0], HINGE[1]], [0.525, 0.0195, 0.01], 0.0097, 0.0097, 0.02, Plastic, false),
        part([0.0, -0.007, HINGE[1]], [0.545, 0.014, 0.01], 0.004, 0.003, 0.2, Metal, true),
        part([0.0, 0.0, 0.365], [0.621, 0.0006, 0.262], 0.012, 0.0004, 0.004, Plastic, false),
        part([0.0, 0.0, 0.815], [0.285, 0.0004, 0.145], 0.01, 0.0001, 0.26, Metal, false),
    ];
    parts[1].outer_bevel = 0.008;
    parts[3].outer_bevel = 0.008;
    let mut keys = vec![];
    const GAP: f32 = 0.009;
    const DEPTH: f32 = 0.0915;
    for (row, (left, middle, right)) in ROWS.iter().enumerate() {
        let caps: Vec<(String, f32)> = left
            .iter()
            .map(|k| (k.0.to_string(), k.1))
            .chain(middle.chars().map(|c| (c.to_string(), 1.0)))
            .chain(right.iter().map(|k| (k.0.to_string(), k.1)))
            .collect();
        let total: f32 = caps.iter().map(|k| k.1).sum();
        let scale = (1.22 - GAP * (caps.len() - 1) as f32) / total;
        let mut x = -0.61;
        for (name, width) in caps {
            let half_width = width * scale / 2.0;
            let stacked: Vec<&str> = if name == " " { vec![" "] } else { name.split(' ').collect() };
            let depth = (DEPTH - GAP * (stacked.len() - 1) as f32) / stacked.len() as f32;
            for (i, name) in stacked.iter().enumerate() {
                // The tall enter key is two overlapping boxes, so its lower half reaches up into the row above.
                let reach = if *name == "enter" && row == 2 { GAP + DEPTH / 2.0 } else { 0.0 };
                let z = 0.114 + row as f32 * (DEPTH + GAP) + i as f32 * (depth + GAP) + (depth - reach) / 2.0;
                keys.push(Key { name: name.to_string(), part: parts.len(), pressed: 0.0 });
                parts.push(part([x + half_width, KEY_Y, z], [half_width, 0.004, (depth + reach) / 2.0], 0.007, 0.0015, KEY_COLOR, Plastic, false));
            }
            x += half_width * 2.0 + GAP;
        }
    }
    (parts, keys)
}
