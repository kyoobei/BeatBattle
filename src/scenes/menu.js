import Phaser from "phaser";
import { SpinePlugin } from '@esotericsoftware/spine-phaser-v4';
import { createButton } from '../utils/ui.js';

export class Menu extends Phaser.Scene 
{
    constructor() {
        super("Menu");
    }

    create() {
        const { width, height } = this.scale;

        this.add.text(width / 2, height * 0.45, "Beat Battle", {
            fontFamily: "Arial",
            fontSize: "64px",
            color: "#ffffff"
        }).setOrigin(0.5);

        let buttonProperty = {
            bgColor: 0x4444aa,
            hoverColor: 0x6666ff,
            activeColor: 222288,
            textColor: '#ffffff',
            fontFamily: 'Arial',
            fontSize: '22px'
        }

        createButton(this, {
            x: width / 2,
            y: height / 1.8,
            text: 'Start Game',
            styles: buttonProperty,
            onClick: () => {
                this.scene.start('Game');
            }
        });
    }
}
