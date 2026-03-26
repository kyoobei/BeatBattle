export function createButton(scene, 
  {
    x,
    y,
    text = 'Button',
    width = 220,
    height = 70,
    styles = {},
    onClick = () => {},
  }) 
{
  const container = scene.add.container(x, y);
  const bg = scene.add.rectangle(0, 0, width, height, styles.bgColor)
    .setInteractive({ useHandCursor: true });
  const label = scene.add.text(0, 0, text, 
  {
    fontFamily: styles.fontFamily,
    fontSize: styles.fontSize,
    color: styles.textColor
  }).setOrigin(0.5);

  container.add([bg, label]);

  bg.on('pointerover', () => 
  {
    bg.setFillStyle(styles.hoverColor);
    scene.tweens.add({ targets: container, scale: 1.05, duration: 100 });
  });
  bg.on('pointerout', () => 
  {
    bg.setFillStyle(styles.bgColor);
    scene.tweens.add({ targets: container, scale: 1, duration: 100 });
  });
  bg.on('pointerdown', () => 
  {
    bg.setFillStyle(styles.activeColor);
  });
  bg.on('pointerup', () => 
  {
    bg.setFillStyle(styles.hoverColor);
    onClick();
  });

  return {
    container,
    setText(newText) {
      label.setText(newText);
    },
    destroy() {
      container.destroy();
    }
  };
}