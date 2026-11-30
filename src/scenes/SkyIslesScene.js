import Phaser from 'phaser';

const W = 1280;
const H = 720;
const BACKGROUND = '/assets/stages/sky-isles/background/Ilhas Flutuantes ao Amanhecer.png';

export class SkyIslesScene extends Phaser.Scene {
  constructor() {
    super('SkyIsles');
    this.touchJumpWasDown = false;
  }

  preload() {
    this.load.image('sky-isles-bg', BACKGROUND);
  }

  create() {
    this.createBackdrop();
    this.createArenaPlatforms();
    this.createFighterPlaceholder();
    this.createControls();
    this.createHud();

    this.physics.add.collider(this.player, this.platformBodies);
    this.physics.world.setBounds(0, 0, W, H);
    this.player.setCollideWorldBounds(true);
    this.cameras.main.setBounds(0, 0, W, H);
  }

  createBackdrop() {
    const bg = this.add.image(W / 2, H / 2, 'sky-isles-bg').setDepth(-20);
    const scale = Math.max(W / bg.width, H / bg.height);
    bg.setScale(scale);
  }

  createArenaPlatforms() {
    this.platformBodies = this.physics.add.staticGroup();
    this.platformGraphics = this.add.graphics().setDepth(5);

    // Main island: broad, safe fighting surface.
    this.drawIslandPlatform(640, 570, 590, 42, 0x548c65);
    this.addPlatformBody(640, 570, 590, 34);

    // Two elevated routes, at different heights for air combat.
    this.drawIslandPlatform(355, 438, 230, 30, 0x659c70);
    this.addPlatformBody(355, 438, 230, 24);

    this.drawIslandPlatform(900, 390, 230, 30, 0x659c70);
    this.addPlatformBody(900, 390, 230, 24);
  }

  drawIslandPlatform(x, y, width, thickness, grassColor) {
    const g = this.platformGraphics;
    const left = x - width / 2;
    const right = x + width / 2;
    const top = y - thickness / 2;

    // Chunky floating-rock underside, intentionally separate from collision.
    g.fillStyle(0x514d70, 1);
    g.beginPath();
    g.moveTo(left + 8, y);
    g.lineTo(right - 8, y);
    g.lineTo(right - 34, y + thickness * 1.35);
    g.lineTo(x + width * 0.22, y + thickness * 1.9);
    g.lineTo(x - width * 0.18, y + thickness * 1.65);
    g.lineTo(left + 28, y + thickness * 1.1);
    g.closePath();
    g.fillPath();

    g.fillStyle(0x77739a, 1);
    g.fillTriangle(left + 38, y + 5, left + 90, y + thickness * 1.05, left + 72, y + 2);
    g.fillTriangle(right - 42, y + 5, right - 105, y + thickness * 1.25, right - 78, y + 2);

    // Grass top and a thin highlight line make the landing edge readable.
    g.fillStyle(grassColor, 1);
    g.fillRoundedRect(left, top, width, thickness, 10);
    g.fillStyle(0x9acb83, 1);
    g.fillRoundedRect(left + 7, top + 2, width - 14, 6, 3);

    // Tiny grass tufts add a little hand-built pixel-art character.
    g.fillStyle(0xb0d88b, 1);
    for (let i = 0; i < Math.floor(width / 70); i++) {
      const tuftX = left + 28 + i * 65;
      g.fillTriangle(tuftX - 5, top + 3, tuftX, top - 7, tuftX + 3, top + 3);
    }
  }

  addPlatformBody(x, y, width, height) {
    const body = this.add.rectangle(x, y, width, height, 0xffffff, 0);
    this.physics.add.existing(body, true);
    body.body.setSize(width, height);
    this.platformBodies.add(body);
  }

  createFighterPlaceholder() {
    // Temporary training dummy until the character sprite sheets are added.
    this.player = this.add.rectangle(520, 475, 42, 68, 0xf2d9a0)
      .setStrokeStyle(4, 0x27304d);
    this.physics.add.existing(this.player);
    this.player.body.setSize(34, 62);
    this.player.body.setMaxVelocity(430, 1100);
    this.player.body.setDragX(1100);
    this.player.body.setBounce(0);
    this.player.body.setCollideWorldBounds(true);

    this.add.circle(520, 449, 7, 0x29324f).setDepth(8);
    this.playerFace = this.add.graphics().setDepth(9);
    this.playerFace.lineStyle(3, 0x29324f, 1);
    this.playerFace.lineBetween(0, 0, 0, 0);
    this.player.setDepth(7);
  }

  createControls() {
    this.keys = this.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      a: Phaser.Input.Keyboard.KeyCodes.A,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      up: Phaser.Input.Keyboard.KeyCodes.UP,
      w: Phaser.Input.Keyboard.KeyCodes.W,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE
    });
  }

  createHud() {
    this.add.text(24, 76, 'ILHAS CELESTES', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '19px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#1b2748',
      strokeThickness: 5
    }).setDepth(30);

    this.add.text(24, 101, 'ARENA DE TESTE • PLATAFORMAS EXPERIMENTAIS', {
      fontFamily: 'Arial, sans-serif',
      fontSize: '11px',
      color: '#f0e9d6',
      stroke: '#1b2748',
      strokeThickness: 3
    }).setDepth(30);
  }

  update() {
    const input = window.crossClashInput || {};
    const left = this.keys.left.isDown || this.keys.a.isDown || input.left;
    const right = this.keys.right.isDown || this.keys.d.isDown || input.right;
    const jumpDown = this.keys.up.isDown || this.keys.w.isDown || this.keys.space.isDown || input.jump;

    const speed = 340;
    if (left && !right) {
      this.player.body.setVelocityX(-speed);
    } else if (right && !left) {
      this.player.body.setVelocityX(speed);
    } else {
      this.player.body.setVelocityX(0);
    }

    const jumpJustPressed = jumpDown && !this.touchJumpWasDown;
    if (jumpJustPressed && this.player.body.blocked.down) {
      this.player.body.setVelocityY(-650);
    }
    this.touchJumpWasDown = Boolean(jumpDown);
  }
}