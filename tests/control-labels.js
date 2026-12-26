// From the main menu in a fresh npm run dev tab, run in the browser console:
// await import('/tests/control-labels.js')
const byText = text => [...document.querySelectorAll('button')].find(button => button.textContent.trim() === text);
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));

function check(condition, message) {
  if (!condition) throw new Error(message);
}

async function click(button) {
  check(button && !button.disabled, 'Expected an enabled button');
  button.click();
  await frame();
}

async function moveUp() {
  window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp' }));
  await frame(); // Game loop
  await frame(); // React update
}

const theme = document.querySelector('button[aria-label="Dark theme"]');
const dark = document.documentElement.classList.contains('dark');
check(theme?.ariaPressed === String(dark), 'Theme should reflect the active palette');
await click(theme);
check(theme.ariaPressed === String(!dark), 'Theme should update after activation');
await click(theme);

await click(byText('Start Game'));
check(byText('[ MEDIUM ]').ariaPressed === 'true', 'Medium should be selected initially');
await click(byText('[ HARD ]'));
check(byText('[ MEDIUM ]').ariaPressed === 'false', 'Medium should be deselected');
check(byText('[ HARD ]').ariaPressed === 'true', 'Hard should be selected');
await click(byText('Deploy Packet'));

const deadline = performance.now() + 5000;
while (!document.querySelector('canvas') && performance.now() < deadline) await frame();
check(byText('HARD')?.ariaPressed === 'true' && byText('HARD').disabled, 'Keep the active difficulty during play');

const sound = byText('Audio Enabled');
check(sound?.ariaLabel === 'Audio Enabled, mute audio', 'Offer mute when enabled');
await click(sound);
check(sound.ariaLabel === 'Audio Muted, unmute audio', 'Offer unmute when muted');
await click(sound);

const hud = document.querySelector('button[aria-label="Pause game"]');
const directions = { '▲': 'up', '◀': 'left', '▼': 'down', '▶': 'right' };
for (const [symbol, direction] of Object.entries(directions)) {
  check(byText(symbol)?.ariaLabel === 'Move ' + direction, 'Wrong direction for ' + symbol);
}
await click(hud);
check(hud.ariaLabel === 'Resume game' && byText('▲').disabled, 'Reflect pause');
await click(hud);
check(hud.ariaLabel === 'Pause game' && !byText('▲').disabled, 'Reflect resume');

// Move into the water before platforms reach the starting column.
for (let i = 0; i < 3; i++) await moveUp();
check(hud.ariaLabel === 'Play again' && byText('Deploy Again'), 'Offer replay after game over');
await click(hud);
check(hud.ariaLabel === 'Pause game', 'Return to play');
await moveUp();
await moveUp();
check(!byText('Deploy Again'), 'Replay should survive two hits');
await moveUp();
check(byText('Deploy Again'), 'The third hit should end the new round');
