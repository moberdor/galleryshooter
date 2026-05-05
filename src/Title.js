class TitleScene extends Phaser.Scene {
    constructor() { super('TitleScene'); }

    preload() {
        this.load.image('player', 'assets/Ships/ship_0000.png');
        this.load.image('fighter', 'assets/Ships/ship_0012.png');
        this.load.image('bomber', 'assets/Ships/ship_0020.png');
        this.load.image('suicide', 'assets/Ships/ship_0016.png');
        this.load.image('turret', 'assets/Ships/ship_0011.png');
        this.load.image('heart', 'assets/Tiles/tile_0373.png');

        this.load.audio('sfx_shoot', 'assets/Audio/laser1.ogg');
        this.load.audio('sfx_efire', 'assets/Audio/laser4.ogg');
        this.load.audio('sfx_bomb', 'assets/Audio/spaceTrash1.ogg');
        this.load.audio('sfx_explode', 'assets/Audio/zap1.ogg');
        this.load.audio('sfx_hit', 'assets/Audio/lowRandom.ogg');
        this.load.audio('sfx_clear', 'assets/Audio/powerUp1.ogg');
        this.load.audio('sfx_over', 'assets/Audio/phaserDown3.ogg');
        this.load.audio('sfx_confirm', 'assets/Audio/pepSound1.ogg');
    }

    create() {
        this.makeProcTextures();

        this.cameras.main.setBackgroundColor('#3b6ea5');

        for (let i = 0; i < 60; i++) {
            let x = Phaser.Math.Between(0, 480);
            let y = Phaser.Math.Between(0, 640);
            this.add.image(x, y, 'water').setScale(2).setAlpha(0.3).setTint(0x6ba6e0);
        }

        this.clouds = this.add.group();
        for (let i = 0; i < 6; i++) {
            let key = Math.random() < 0.5 ? 'cloud_a' : 'cloud_b';
            let c = this.add.image(Phaser.Math.Between(0, 480), Phaser.Math.Between(0, 640), key).setAlpha(0.7).setDepth(50);
            this.clouds.add(c);
        }

        let titleText = this.add.text(240, 130, 'DOGFLYER', {
            fontFamily: FONT_PIX, fontSize: '64px', color: '#ffd84d', stroke: '#1a3a5c', strokeThickness: 8
        }).setOrigin(0.5).setDepth(60);
        this.tweens.add({ targets: titleText, y: 135, yoyo: true, repeat: -1, duration: 1400, ease: 'Sine.inOut' });

        let plane = this.add.image(240, 230, 'player').setScale(5).setDepth(60);
        this.tweens.add({ targets: plane, angle: 5, yoyo: true, repeat: -1, duration: 800, ease: 'Sine.inOut' });

        this.add.text(240, 330, 'A D / ARROWS to steer', {
            fontFamily: FONT_PIX, fontSize: '18px', color: '#cce6ff'
        }).setOrigin(0.5).setDepth(60);
        this.add.text(240, 355, 'SPACE to fire', {
            fontFamily: FONT_PIX, fontSize: '18px', color: '#cce6ff'
        }).setOrigin(0.5).setDepth(60);

        let hs1 = localStorage.getItem('dogflyer_hs_1') || 0;
        let hs2 = localStorage.getItem('dogflyer_hs_2') || 0;
        let hs3 = localStorage.getItem('dogflyer_hs_3') || 0;

        this.add.text(240, 410, 'HIGH SCORES', {
            fontFamily: FONT_PIX, fontSize: '22px', color: '#ffd84d', stroke: '#1a3a5c', strokeThickness: 4
        }).setOrigin(0.5).setDepth(60);
        this.add.text(240, 445, 'LEVEL 1   ' + hs1, { fontFamily: FONT_PIX, fontSize: '20px', color: '#fff' }).setOrigin(0.5).setDepth(60);
        this.add.text(240, 470, 'LEVEL 2   ' + hs2, { fontFamily: FONT_PIX, fontSize: '20px', color: '#fff' }).setOrigin(0.5).setDepth(60);
        this.add.text(240, 495, 'LEVEL 3   ' + hs3, { fontFamily: FONT_PIX, fontSize: '20px', color: '#fff' }).setOrigin(0.5).setDepth(60);

        let prompt = this.add.text(240, 580, 'PRESS SPACE TO START', {
            fontFamily: FONT_PIX, fontSize: '24px', color: '#ffffff', stroke: '#1a3a5c', strokeThickness: 4
        }).setOrigin(0.5).setDepth(60);
        this.tweens.add({ targets: prompt, alpha: 0.2, yoyo: true, repeat: -1, duration: 600 });

        this.input.keyboard.once('keydown-SPACE', () => {
            this.sound.play('sfx_confirm', { volume: 0.5 });
            this.scene.start('GameScene', { level: 1, score: 0 });
        });
    }

    update() {
        this.clouds.children.iterate(c => {
            if (!c) return;
            c.y += 0.2;
            if (c.y > 680) { c.y = -40; c.x = Phaser.Math.Between(0, 480); }
        });
    }

    makeProcTextures() {
        if (!this.textures.exists('water')) {
            let g = this.make.graphics({ add: false });
            g.fillStyle(0x4a82c0, 1);
            g.fillRect(0, 0, 16, 16);
            g.fillStyle(0x5a92d0, 1);
            g.fillRect(2, 4, 4, 1);
            g.fillRect(10, 9, 4, 1);
            g.fillRect(6, 13, 3, 1);
            g.generateTexture('water', 16, 16);
        }
        if (!this.textures.exists('pbullet')) {
            let g = this.make.graphics({ add: false });
            g.fillStyle(0xfff0a0, 1);
            g.fillRect(2, 0, 2, 8);
            g.fillStyle(0xffd84d, 1);
            g.fillRect(1, 1, 4, 6);
            g.fillStyle(0xffaa22, 1);
            g.fillRect(0, 2, 6, 4);
            g.generateTexture('pbullet', 6, 8);
        }
        if (!this.textures.exists('ebullet')) {
            let g = this.make.graphics({ add: false });
            g.fillStyle(0xffaa44, 1);
            g.fillRect(1, 1, 6, 6);
            g.fillStyle(0xff5522, 1);
            g.fillRect(2, 0, 4, 8);
            g.fillRect(0, 2, 8, 4);
            g.fillStyle(0xfff0a0, 1);
            g.fillRect(3, 3, 2, 2);
            g.generateTexture('ebullet', 8, 8);
        }
        if (!this.textures.exists('cloud_a')) {
            let CA = [
                [0,0,1,1,1,1,1,1,0,0,0,0],
                [0,1,1,1,1,1,1,1,1,1,0,0],
                [1,1,1,1,1,1,1,1,1,1,1,1],
                [1,1,1,1,1,1,1,1,1,1,1,1],
                [0,1,2,2,1,1,2,2,2,1,1,0],
                [0,0,2,2,2,2,2,2,2,2,0,0]
            ];
            let CB = [
                [0,0,1,1,1,1,0,0],
                [0,1,1,1,1,1,1,0],
                [1,1,1,1,1,1,1,1],
                [1,1,1,1,1,1,1,1],
                [0,2,2,1,1,2,2,0],
                [0,0,2,2,2,2,0,0]
            ];
            let CC = [
                [0,0,0,1,1,1,1,1,1,1,1,1,0,0,0,0],
                [0,0,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
                [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
                [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
                [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
                [0,1,2,2,2,1,1,1,2,2,2,1,1,2,1,0],
                [0,0,2,2,2,2,2,2,2,2,2,2,2,2,0,0]
            ];
            this.makeCloud('cloud_a', CA, 9);
            this.makeCloud('cloud_b', CB, 7);
            this.makeCloud('cloud_c', CC, 9);
        }
    }

    makeCloud(key, pattern, cell) {
        let cols = pattern[0].length;
        let rows = pattern.length;
        let w = cols * cell;
        let h = rows * cell;
        let g = this.make.graphics({ add: false });
        let colors = { 1: 0xffffff, 2: 0xdde7f4, 3: 0xb8c8dc };
        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                let v = pattern[y][x];
                if (v) {
                    g.fillStyle(colors[v], 1);
                    g.fillRect(x * cell, y * cell, cell, cell);
                }
            }
        }
        g.generateTexture(key, w, h);
    }
}
