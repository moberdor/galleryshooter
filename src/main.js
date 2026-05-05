const config = {
    type: Phaser.AUTO,
    width: 480,
    height: 640,
    parent: 'game',
    pixelArt: true,
    physics: {
        default: 'arcade',
        arcade: { gravity: { y: 0 }, debug: false }
    },
    scene: [TitleScene, GameScene, EndScene]
};

const FONT_PIX = 'KenneyPixel';

document.fonts.load('20px "KenneyPixel"').then(() => {
    new Phaser.Game(config);
});
