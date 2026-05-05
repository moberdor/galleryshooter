class EndScene extends Phaser.Scene {
    constructor() { super('EndScene'); }

    init(data) {
        this.score = data.score;
        this.victory = data.victory;
        this.level = data.level;
    }

    create() {
        this.cameras.main.setBackgroundColor('#1a3a5c');

        this.clouds = this.add.group();
        for (let i = 0; i < 5; i++) {
            let key = ['cloud_a', 'cloud_b', 'cloud_c'][i % 3];
            let c = this.add.image(Phaser.Math.Between(0, 480), Phaser.Math.Between(0, 640), key).setAlpha(0.5);
            this.clouds.add(c);
        }

        let title = this.victory ? 'VICTORY' : 'GAME OVER';
        let color = this.victory ? '#7cff7c' : '#ff5566';

        this.add.text(240, 160, title, {
            fontFamily: FONT_PIX, fontSize: '60px', color: color, stroke: '#1a3a5c', strokeThickness: 8
        }).setOrigin(0.5).setDepth(10);

        this.add.text(240, 240, 'FINAL SCORE', { fontFamily: FONT_PIX, fontSize: '20px', color: '#ffd84d' }).setOrigin(0.5).setDepth(10);
        this.add.text(240, 275, this.score, { fontFamily: FONT_PIX, fontSize: '40px', color: '#fff' }).setOrigin(0.5).setDepth(10);

        this.add.text(240, 335, 'reached level ' + this.level, {
            fontFamily: FONT_PIX, fontSize: '20px', color: '#cce6ff'
        }).setOrigin(0.5).setDepth(10);

        let hs1 = localStorage.getItem('dogflyer_hs_1') || 0;
        let hs2 = localStorage.getItem('dogflyer_hs_2') || 0;
        let hs3 = localStorage.getItem('dogflyer_hs_3') || 0;
        this.add.text(240, 395, 'HIGH SCORES', { fontFamily: FONT_PIX, fontSize: '20px', color: '#ffd84d' }).setOrigin(0.5).setDepth(10);
        this.add.text(240, 425, 'L1  ' + hs1 + '   L2  ' + hs2 + '   L3  ' + hs3, {
            fontFamily: FONT_PIX, fontSize: '18px', color: '#fff'
        }).setOrigin(0.5).setDepth(10);

        let prompt = this.add.text(240, 510, 'PRESS SPACE TO CONTINUE', {
            fontFamily: FONT_PIX, fontSize: '20px', color: '#fff'
        }).setOrigin(0.5).setDepth(10);
        this.tweens.add({ targets: prompt, alpha: 0.2, yoyo: true, repeat: -1, duration: 600 });

        this.input.keyboard.once('keydown-SPACE', () => {
            this.sound.play('sfx_confirm', { volume: 0.5 });
            this.scene.start('TitleScene');
        });
    }

    update() {
        this.clouds.children.iterate(c => {
            if (!c) return;
            c.y += 0.3;
            if (c.y > 680) { c.y = -40; c.x = Phaser.Math.Between(0, 480); }
        });
    }
}
