import * as THREE from 'three/webgpu'

const text = `
ERION BEKA — INTERACTIVE 3D PORTFOLIO

Thanks for exploring my portfolio.
Curious about how this world works? Here are the technologies behind it.

CONTACT
Email   ⇒ info@playground-life.com
GitHub  ⇒ https://github.com/erionbeka
Website ⇒ https://playground-life.com

ABOUT THIS EXPERIENCE
The projects, portfolio content and personal links are by Erion Beka.
The original 3D world, vehicle, physics, rendering and interaction foundation
is adapted from Bruno Simon's Folio 2025 and remains credited under its MIT license.
Source ⇒ https://github.com/brunosimon/folio-2025

TECHNOLOGY
Three.js release: ${THREE.REVISION}
Three.js ⇒ https://threejs.org/
Rapier physics ⇒ https://rapier.rs/
Howler.js audio ⇒ https://howlerjs.com/

MUSIC
Original music by Kounine, credited by the upstream project.
https://linktr.ee/Kounine
`

export default [text, 'color: #ffffff; font: 400 1em monospace;']
