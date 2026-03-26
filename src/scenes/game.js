import * as Tone from 'tone';
import { Midi } from '@tonejs/midi';
import { createButton } from '../utils/ui.js';
import { SpinePlugin } from '@esotericsoftware/spine-phaser-v4';

const FILE_PATH_MIDI = '/midi/Bruno Mars - 24K Magic.mid';
const FILE_PATH_AUDIO = '/audio/Bruno Mars - 24K Magic.mp3';

const ANIM_AURAFARMER = 'AuraFarmer';
const ANIM_WALK = 'Walk';
const ANIM_PUNCH_LEFT = 'PunchLeftHook';
const ANIM_PUNCH_RIGHT = 'PunchRightHook';

export class Game extends Phaser.Scene 
{
    constructor() 
    {
        super('Game');

        this.notes = [];
        this.activeEnemies = [];
        this.started = false;
        this.score = 0;
        this.enemySpeed = 100;
        // player char
        this.hero = null;
    }
    // phaser functions
    preload() 
    {
        this.load.binary('midi', FILE_PATH_MIDI);
        this.load.spineJson('man', '/spine/man/skeleton.json');
        this.load.spineAtlas('manAtlas', '/spine/man/skeleton.atlas', true);
    }
    create()
    {
        const { width, height } = this.scale;
        const buttonLeftX = width * 0.3;
        const buttonRightX = width * 0.69;
        const buttonY = height * 0.65; 

        // needed for audio to be played
        this.startText = this.add.text(
            width / 2, 
            height / 2, 
            'Press anywhere to START', 
            {
                fontSize: '28px',
                color: '#ffffff'
            }
        ).setOrigin(0.5);

        this.input.once('pointerdown', async () => 
        {
            await Tone.start();
            await Tone.context.resume();

            this.startText.destroy();
            // create game area
            this.createGamePads(buttonLeftX, buttonRightX, buttonY);
            this.createHitLane(buttonLeftX, buttonRightX, buttonY);
            // create score
            this.scoreText = this.add.text(20, 20, 'Score: 0', {
                fontSize: '20px',
                color: '#ffffff'
            });
            // create player
            this.hero = this.createUnit(width, height);
            // position player
            this.hero.x = width * 0.5;
            this.hero.y = height * 0.55;

            // need to be built
            await this.initAudioAndMidi(width, this.hero.y);
            // indicate to start the game
            this.started = true;
            Tone.Transport.start();
        });

    }
    update(time, delta)
    {
        if (!this.started) return;

        this.activeEnemies.forEach((enemyObj, index) => {
            if(enemyObj.isLeft)
            {
                enemyObj.enemy.x += this.enemySpeed * (delta / 1000);
                if(enemyObj.enemy.x > this.scale.width * 0.34)
                {
                    enemyObj.enemy.destroy();
                    this.activeEnemies.splice(index, 1);
                }
            }
            else
            {
                enemyObj.enemy.x -= this.enemySpeed * (delta / 1000);
                if(enemyObj.enemy.x < this.scale.width * 0.65)
                {
                    enemyObj.enemy.destroy();
                    this.activeEnemies.splice(index, 1);
                }
            }
        });
    }
    // utils
    createUnit(width, height)
    {
        let unit = this.add.spine(width * 0.2, height * 0.72, 'man', 'manAtlas');
        unit.setDepth(10);
        unit.setScale(0.28);
        unit.animationState.data.defaultMix = 0.15;
        unit.animationState.setAnimation(0, ANIM_AURAFARMER, true);
        unit.skeleton.scaleX = Math.abs(unit.skeleton.scaleX);
        return unit;
    }
    createGamePads(leftX, rightX, buttonY)
    {
        let redButtonProperty = {
            bgColor: 0x4444aa,
            hoverColor: 0x6666ff,
            activeColor: 222288,
            textColor: '#ffffff',
            fontFamily: 'Arial',
            fontSize: '22px'
        }
        let blueButtonProperty = {
            bgColor: 0x4444aa,
            hoverColor: 0x6666ff,
            activeColor: 222288,
            textColor: '#ffffff',
            fontFamily: 'Arial',
            fontSize: '22px'
        }
        createButton(this, {
            x: rightX,
            y: buttonY,
            text: 'Right',
            styles: redButtonProperty,
            onClick: () => {
                this.pressedRight()
            }
        });
        createButton(this, {
            x: leftX,
            y: buttonY,
            text: 'Left',
            styles: blueButtonProperty,
            onClick: () => {
                this.pressedLeft();
            }
        });
    }
    createHitLane(leftX, rightX, buttonY)
    {
        this.add.line(
            0, 0,        
            leftX, 0,    
            leftX, buttonY, 
            0xffffff
        )
        .setOrigin(0, 0)
        .setLineWidth(3);

        this.add.line(
            0, 0,
            rightX, 0,
            rightX, buttonY,
            0xffffff
        )
        .setOrigin(0, 0)
        .setLineWidth(3);
    }
    // logic
    pressedLeft()
    {
        this.hero.skeleton.scaleX = -Math.abs(this.hero.skeleton.scaleX);
        this.hero.animationState.setAnimation(0, ANIM_PUNCH_LEFT, false);
        this.hero.animationState.addAnimation(0, ANIM_AURAFARMER, true, 0);
        
        // is left
        this.checkForHit(true);
    }
    pressedRight()
    {
        this.hero.skeleton.scaleX = Math.abs(this.hero.skeleton.scaleX);
        this.hero.animationState.setAnimation(0, ANIM_PUNCH_RIGHT, false);
        this.hero.animationState.addAnimation(0, ANIM_AURAFARMER, true, 0);

        // is left
        this.checkForHit(false);
    }
    spawnEnemies(note, width, height) 
    {
        // check note if the enemy should be at left or right
        // 36-kick 38-snare 42-hihat
        if(note.midi != 36 && note.midi != 38) return;

        let isLeft = (note.midi == 36) ? true : false;
        // spawn offscreen
        let enemy = this.createUnit(width, height);
        // set to walk
        enemy.animationState.setAnimation(0, ANIM_WALK, true, 0);
        if(isLeft)
        {
            enemy.skeleton.scaleX = Math.abs(enemy.skeleton.scaleX);
            enemy.x = 0;
            enemy.y = height;
        }
        else
        {
            enemy.skeleton.scaleX = -Math.abs(enemy.skeleton.scaleX);
            enemy.x = width;
            enemy.y = height;
        }
        this.activeEnemies.push({
            enemy,
            isLeft
        });
    }
    checkForHit(isLeft)
    {
        const hitWindow = 50;
        let points = 0;

        for (let i = 0; i < this.activeEnemies.length; i++) 
        {
            const obj = this.activeEnemies[i];
            let diff;

            if(isLeft)
            {
                diff = Math.abs(obj.enemy.x - this.scale.width * 0.3);
            }
            else
            {
                diff = Math.abs(obj.enemy.x - this.scale.width * 0.69);
            }
            if (diff < hitWindow) 
            {
                obj.enemy.destroy();
                this.activeEnemies.splice(i, 1);

                if (diff < 10) points = 300;      // Perfect
                else if (diff < 25) points = 100; // Good
                else points = 50;                 // Ok

                this.score += points;
                this.scoreText.setText('Score: ' + this.score);
                continue;
            }
        }
    }
    async initAudioAndMidi(width, height) 
    {
        this.player = new Tone.Player({
            url: FILE_PATH_AUDIO,
        }).toDestination();

        await Tone.loaded();
        const midiData = this.cache.binary.get('midi');
        const header = new TextDecoder().decode(midiData.slice(0, 4));
        if (header !== 'MThd') 
        {
            console.error('Invalid MIDI file!');
            return;
        }
        const midi = new Midi(midiData);
        // get drum notes (channel 10) but some libraries use 0-9 for channels
        midi.tracks.forEach(track => 
        {
            if (track.channel === 9) 
            {
                this.notes.push(...track.notes);
            }
        });

        this.notes.sort((a, b) => a.time - b.time);

        const preDelay = width * 0.5 / this.enemySpeed;

        this.notes.forEach(note => 
        {
            const spawnTime = note.time - preDelay;
            if (spawnTime >= 0) {
                Tone.Transport.schedule(() => {
                    this.spawnEnemies(note, width, height);
                }, spawnTime);
            }
        });

        this.player.sync().start(0);
    }
}