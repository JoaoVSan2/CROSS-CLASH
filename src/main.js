import Phaser from 'phaser';
import { SkyIslesScene } from './scenes/SkyIslesScene.js';
import './style.css';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 1280,
  height: 720,
  backgroundColor: '#17264a',
  pixelArt: true,
  antialias: false,
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 1500 },
      debug: false
    }
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1280,
    height: 720
  },
  scene: [SkyIslesScene]
});

const held = { left: false, right: false, jump: false };
window.crossClashInput = held;

document.querySelectorAll('.touch-controls button').forEach((button) => {
  const key = button.dataset.key;
  const press = (event) => {
    event.preventDefault();
    held[key] = true;
    button.classList.add('pressed');
  };
  const release = (event) => {
    event.preventDefault();
    held[key] = false;
    button.classList.remove('pressed');
  };
  button.addEventListener('pointerdown', press);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((name) => {
    button.addEventListener(name, release);
  });
});

window.addEventListener('blur', () => {
  held.left = held.right = held.jump = false;
});

if (import.meta.hot) {
  import.meta.hot.dispose(() => game.destroy(true));
}