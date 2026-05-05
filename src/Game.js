class GameScene extends Phaser.Scene {
    constructor() { super('GameScene'); }

    init(data) {
        this.level = data.level || 1;
        this.startScore = data.score || 0;
    }

    create() {
        this.init_game();
    }

    init_game() {
        this.cameras.main.setBackgroundColor('#3b6ea5');

        this.score = this.startScore;
        this.health = 3;
        this.distance = 0;
        this.maxDistance = 100 * this.level;
        this.gameOver = false;
        this.won = false;

        this.water = this.add.tileSprite(240, 320, 480, 640, 'water').setTint(0x4a82c0).setDepth(-10);

        this.bgTiles = this.add.group();
        for (let i = 0; i < 60; i++) {
            let x = Phaser.Math.Between(0, 480);
            let y = Phaser.Math.Between(-40, 640);
            let t = this.add.image(x, y, 'water').setScale(2).setAlpha(0.3).setTint(0x6ba6e0).setDepth(-9);
            this.bgTiles.add(t);
        }

        this.player = this.physics.add.sprite(240, 540, 'player').setScale(2).setDepth(20);
        this.player.setCollideWorldBounds(true);
        this.player.body.setSize(12, 12);

        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = this.input.keyboard.addKeys('A,D,SPACE');

        this.playerBullets = this.physics.add.group();
        this.enemyBullets = this.physics.add.group();
        this.fighterBullets = this.physics.add.group();
        this.enemies = this.physics.add.group();

        this.clouds = this.add.group();
        for (let i = 0; i < 5; i++) {
            let key = ['cloud_a', 'cloud_b', 'cloud_c'][i % 3];
            let c = this.add.image(Phaser.Math.Between(0, 480), Phaser.Math.Between(-100, 640), key).setAlpha(0.55).setDepth(40);
            this.clouds.add(c);
        }

        this.lastShot = 0;
        this.shotDelay = 220;
        this.spawnTimer = 0;
        this.spawnInterval = 1500 - this.level * 200;

        this.scoreText = this.add.text(10, 10, 'SCORE  0', { fontFamily: FONT_PIX, fontSize: '18px', color: '#ffd84d', stroke: '#1a3a5c', strokeThickness: 4 }).setDepth(100);
        this.distText = this.add.text(240, 10, '0m / ' + this.maxDistance + 'm', { fontFamily: FONT_PIX, fontSize: '22px', color: '#ffffff', stroke: '#1a3a5c', strokeThickness: 4 }).setOrigin(0.5, 0).setDepth(100);
        this.levelText = this.add.text(470, 10, 'LVL ' + this.level, { fontFamily: FONT_PIX, fontSize: '18px', color: '#ffffff', stroke: '#1a3a5c', strokeThickness: 4 }).setOrigin(1, 0).setDepth(100);

        this.barBg = this.add.rectangle(240, 38, 280, 6, 0x1a3a5c).setDepth(100);
        this.barFill = this.add.rectangle(240 - 140, 38, 0, 6, 0xffd84d).setOrigin(0, 0.5).setDepth(100);

        this.hearts = [];
        for (let i = 0; i < 3; i++) {
            let h = this.add.image(24 + i * 36, 612, 'heart').setScale(2).setDepth(100);
            this.hearts.push(h);
        }

        this.physics.add.overlap(this.playerBullets, this.enemies, this.bulletHitEnemy, null, this);
        this.physics.add.overlap(this.player, this.enemyBullets, this.playerHit, null, this);
        this.physics.add.overlap(this.player, this.fighterBullets, this.playerHit, null, this);
        this.physics.add.overlap(this.player, this.enemies, this.playerCrash, null, this);
    }

    update(time, delta) {
        if (this.gameOver) return;

        this.water.tilePositionY -= 2;

        this.bgTiles.children.iterate(t => {
            if (!t) return;
            t.y += 1.2;
            if (t.y > 660) {
                t.y = -20;
                t.x = Phaser.Math.Between(0, 480);
            }
        });

        let speed = 240;
        let vx = 0;
        if (this.cursors.left.isDown || this.keys.A.isDown) vx = -speed;
        if (this.cursors.right.isDown || this.keys.D.isDown) vx = speed;
        this.player.setVelocity(vx, 0);
        this.player.y = 540;

        if (this.keys.SPACE.isDown && time > this.lastShot) {
            this.shoot();
            this.lastShot = time + this.shotDelay;
        }

        if (!this.won) {
            this.distance += delta * 0.005;
            if (this.distance >= this.maxDistance) {
                this.distance = this.maxDistance;
                this.winLevel();
            }
            this.distText.setText(Math.floor(this.distance) + 'm / ' + this.maxDistance + 'm');
            this.barFill.width = (this.distance / this.maxDistance) * 280;
        }

        this.spawnTimer += delta;
        if (this.spawnTimer > this.spawnInterval && !this.won) {
            this.spawnTimer = 0;
            this.spawnEnemy();
        }

        this.clouds.children.iterate(c => {
            if (!c) return;
            c.y += 0.6;
            if (c.y > 700) {
                c.y = -60;
                c.x = Phaser.Math.Between(0, 480);
            }
        });

        this.enemies.children.iterate(e => {
            if (!e || !e.active) return;
            this.updateEnemy(e, time, delta);
            if (e.y > 720 || e.x < -40 || e.x > 520) e.destroy();
        });

        this.playerBullets.children.iterate(b => {
            if (!b || !b.active) return;
            if (b.y < -10) b.destroy();
        });
        this.enemyBullets.children.iterate(b => {
            if (!b || !b.active) return;
            if (b.y > 660 || b.y < -10 || b.x < -10 || b.x > 490) b.destroy();
        });
        this.fighterBullets.children.iterate(b => {
            if (!b || !b.active) return;
            if (b.y > 660 || b.y < -10) b.destroy();
        });
    }

    shoot() {
        let b = this.playerBullets.create(this.player.x, this.player.y - 20, 'pbullet').setScale(2).setDepth(15);
        b.setVelocityY(-520);
        this.sound.play('sfx_shoot', { volume: 0.25 });
    }

    spawnEnemy() {
        let r = Math.random();
        let types = ['fighter', 'bomber', 'turret', 'suicide'];
        let weights;
        if (this.level === 1) weights = [0.6, 0.2, 0.1, 0.1];
        else if (this.level === 2) weights = [0.45, 0.25, 0.15, 0.15];
        else weights = [0.35, 0.25, 0.2, 0.2];

        let acc = 0, type = 'fighter';
        for (let i = 0; i < types.length; i++) {
            acc += weights[i];
            if (r < acc) { type = types[i]; break; }
        }

        if (type === 'fighter') this.spawnFighter();
        else if (type === 'bomber') this.spawnBomber();
        else if (type === 'turret') this.spawnTurret();
        else this.spawnSuicide();
    }

    spawnFighter() {
        let startX = Phaser.Math.Between(60, 420);
        let e = this.enemies.create(startX, -30, 'fighter').setScale(2).setTint(0xff5566).setDepth(20);
        e.setAngle(180);
        e.kind = 'fighter';
        e.hp = 1;
        e.points = 100;
        e.shootCooldown = Phaser.Math.Between(800, 1500);
        e.shootTimer = 0;
        e.t = 0;
        e.startX = startX;
        e.swingDir = Math.random() < 0.5 ? -1 : 1;
        e.body.setSize(12, 12);
    }

    spawnBomber() {
        let fromLeft = Math.random() < 0.5;
        let y = Phaser.Math.Between(80, 220);
        let e = this.enemies.create(fromLeft ? -30 : 510, y, 'bomber').setScale(2.5).setTint(0x66cc66).setDepth(20);
        e.setAngle(fromLeft ? 90 : 270);
        e.kind = 'bomber';
        e.hp = 3;
        e.points = 200;
        e.shootCooldown = 1200;
        e.shootTimer = 0;
        e.setVelocityX(fromLeft ? 80 : -80);
        e.body.setSize(14, 14);
    }

    spawnTurret() {
        let x = Phaser.Math.Between(60, 420);
        let e = this.enemies.create(x, -30, 'turret').setScale(2).setTint(0xffd84d).setDepth(20);
        e.setAngle(180);
        e.kind = 'turret';
        e.hp = 4;
        e.points = 200;
        e.shootCooldown = 1500;
        e.shootTimer = 0;
        e.setVelocityY(50);
        e.targetY = Phaser.Math.Between(60, 200);
        e.stopped = false;
        e.body.setSize(14, 14);
    }

    spawnSuicide() {
        let startX = Phaser.Math.Between(40, 440);
        let e = this.enemies.create(startX, -30, 'suicide').setScale(2).setTint(0xff9933).setDepth(20);
        e.setAngle(180);
        e.kind = 'suicide';
        e.hp = 1;
        e.points = 150;
        e.body.setSize(12, 12);
    }

    updateEnemy(e, time, delta) {
        if (e.kind === 'fighter') {
            e.t += delta;
            e.x = e.startX + Math.sin(e.t * 0.002) * 80 * e.swingDir;
            e.y += 1.5;
            e.shootTimer += delta;
            if (e.shootTimer > e.shootCooldown && e.y > 0 && e.y < 400) {
                e.shootTimer = 0;
                this.fighterShoot(e.x, e.y + 10);
            }
        } else if (e.kind === 'bomber') {
            e.shootTimer += delta;
            if (e.shootTimer > e.shootCooldown) {
                e.shootTimer = 0;
                this.bomberShoot(e.x, e.y + 10);
            }
        } else if (e.kind === 'turret') {
            if (!e.stopped && e.y >= e.targetY) {
                e.setVelocityY(0);
                e.stopped = true;
            }
            if (e.stopped) {
                e.shootTimer += delta;
                if (e.shootTimer > e.shootCooldown) {
                    e.shootTimer = 0;
                    let dx = this.player.x - e.x;
                    let dy = this.player.y - e.y;
                    let len = Math.sqrt(dx*dx + dy*dy);
                    this.turretShoot(e.x, e.y, dx/len * 220, dy/len * 220);
                }
                e.y += 0.3;
            }
        } else if (e.kind === 'suicide') {
            let dx = this.player.x - e.x;
            let dy = this.player.y - e.y;
            let len = Math.sqrt(dx*dx + dy*dy);
            e.setVelocity(dx/len * 180, dy/len * 180);
            e.setAngle(Phaser.Math.RadToDeg(Math.atan2(dy, dx)) + 90);
        }
    }

    fighterShoot(x, y) {
        let b = this.fighterBullets.create(x, y, 'pbullet').setScale(1.6).setTint(0xff3344).setDepth(15);
        b.setVelocityY(440);
        this.sound.play('sfx_efire', { volume: 0.18 });
    }

    bomberShoot(x, y) {
        let b = this.enemyBullets.create(x, y, 'ebullet').setScale(2.4).setTint(0xff8833).setDepth(15);
        b.setVelocityY(140);
        this.sound.play('sfx_bomb', { volume: 0.3 });
    }

    turretShoot(x, y, vx, vy) {
        let b = this.enemyBullets.create(x, y, 'ebullet').setScale(1.8).setTint(0xffaa44).setDepth(15);
        b.setVelocity(vx, vy);
        this.sound.play('sfx_efire', { volume: 0.22 });
    }

    bulletHitEnemy(bullet, enemy) {
        bullet.destroy();
        enemy.hp -= 1;
        if (enemy.hp <= 0) {
            this.score += enemy.points;
            this.scoreText.setText('SCORE  ' + this.score);
            this.boom(enemy.x, enemy.y);
            this.sound.play('sfx_explode', { volume: 0.4 });
            enemy.destroy();
        } else {
            this.tweens.add({ targets: enemy, alpha: 0.3, duration: 60, yoyo: true });
        }
    }

    playerHit(player, bullet) {
        bullet.destroy();
        this.takeDamage();
    }

    playerCrash(player, enemy) {
        if (enemy.kind === 'turret') return;
        this.boom(enemy.x, enemy.y);
        enemy.destroy();
        this.takeDamage();
    }

    takeDamage() {
        if (this.gameOver) return;
        this.health -= 1;
        if (this.hearts[this.health]) this.hearts[this.health].setTint(0x444444);
        this.cameras.main.flash(150, 255, 0, 0);
        this.sound.play('sfx_hit', { volume: 0.5 });
        if (this.health <= 0) {
            this.sound.play('sfx_over', { volume: 0.6 });
            this.endGame(false);
        }
    }

    boom(x, y) {
        let g = this.add.circle(x, y, 16, 0xffaa33).setDepth(30);
        let g2 = this.add.circle(x, y, 8, 0xfff1a8).setDepth(31);
        this.tweens.add({ targets: [g, g2], scale: 2.2, alpha: 0, duration: 320, onComplete: () => { g.destroy(); g2.destroy(); } });
    }

    winLevel() {
        if (this.won) return;
        this.won = true;
        this.endGame(true);
    }

    endGame(victory) {
        this.gameOver = true;
        let key = 'dogflyer_hs_' + this.level;
        let prev = parseInt(localStorage.getItem(key) || '0');
        if (this.score > prev) localStorage.setItem(key, this.score);

        if (victory && this.level < 3) {
            this.showLevelComplete();
        } else {
            this.time.delayedCall(800, () => {
                this.scene.start('EndScene', { score: this.score, victory: victory, level: this.level });
            });
        }
    }

    showLevelComplete() {
        this.physics.pause();
        this.enemyBullets.clear(true, true);
        this.fighterBullets.clear(true, true);
        this.sound.play('sfx_clear', { volume: 0.6 });

        let bg = this.add.rectangle(240, 320, 480, 640, 0x1a3a5c, 0.7).setDepth(200);

        let title = this.add.text(240, 200, 'LEVEL ' + this.level + ' CLEAR', {
            fontFamily: FONT_PIX, fontSize: '40px', color: '#ffd84d', stroke: '#1a3a5c', strokeThickness: 6
        }).setOrigin(0.5).setDepth(202).setAlpha(0).setScale(0.5);

        let scoreT = this.add.text(240, 280, 'SCORE  ' + this.score, {
            fontFamily: FONT_PIX, fontSize: '28px', color: '#ffffff'
        }).setOrigin(0.5).setDepth(202).setAlpha(0);

        let hsKey = 'dogflyer_hs_' + this.level;
        let hs = parseInt(localStorage.getItem(hsKey) || '0');
        let hsT = this.add.text(240, 320, 'BEST  ' + hs, {
            fontFamily: FONT_PIX, fontSize: '20px', color: '#cce6ff'
        }).setOrigin(0.5).setDepth(202).setAlpha(0);

        let nextT = this.add.text(240, 410, 'NEXT  LEVEL ' + (this.level + 1), {
            fontFamily: FONT_PIX, fontSize: '24px', color: '#7cff7c'
        }).setOrigin(0.5).setDepth(202).setAlpha(0);

        let plane = this.add.image(-40, 480, 'player').setScale(3).setAngle(90).setDepth(202);

        this.tweens.add({ targets: title, alpha: 1, scale: 1, duration: 450, ease: 'Back.out', delay: 200 });
        this.tweens.add({ targets: scoreT, alpha: 1, duration: 400, delay: 700 });
        this.tweens.add({ targets: hsT, alpha: 1, duration: 400, delay: 1000 });
        this.tweens.add({ targets: nextT, alpha: 1, duration: 400, delay: 1300 });
        this.tweens.add({ targets: plane, x: 540, duration: 2200, delay: 400, ease: 'Sine.in' });

        this.time.delayedCall(2800, () => {
            this.cameras.main.fadeOut(400, 26, 58, 92);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start('GameScene', { level: this.level + 1, score: this.score });
            });
        });
    }
}
