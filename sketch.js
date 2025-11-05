const TILE = 48;
const VIEW_W = 800;
const VIEW_H = 560;

// Game state
let state = 'menu'; // menu, playing, credits, question, win, gameover
let currentLevel = 0;
let levels = [];
let player;
let cameraX = 0, cameraY = 0;
let hudDiv;
let modal, modalContent;

// Assets (simple colors / placeholders)
function setup() {
  let cnv = createCanvas(VIEW_W, VIEW_H);
  cnv.parent('gameContainer');

  textFont('Arial');
  modal = document.getElementById('modal');
  modalContent = document.getElementById('modalContent');

  // HUD
  hudDiv = createDiv('');
  hudDiv.id('hud');
  hudDiv.parent(document.body);

  initLevels();
  resetPlayerToLevel(0);

  // show menu
  showMenu();
}

function draw() {
  background(60,140,100);

  if (state === 'menu') {
    drawMenu();
    return;
  }
  if (state === 'credits') {
    drawCredits();
    return;
  }
  if (state === 'playing') {
    update();
    drawWorld();
    drawHUD();
  }
  if (state === 'win') {
    push();
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(36);
    text("Você venceu a Math Adventure!", width/2, height/2 - 20);
    textSize(18);
    text("Pressione R para voltar ao menu", width/2, height/2 + 22);
    pop();
  }
  if (state === 'gameover') {
    push();
    fill(255, 80, 80);
    textAlign(CENTER, CENTER);
    textSize(36);
    text("Game Over", width/2, height/2 - 20);
    textSize(18);
    text("Pressione R para voltar ao menu", width/2, height/2 + 22);
    pop();
  }
}

/* ---------- Menu / Credits / Modal ---------- */

function showMenu() {
  state = 'menu';
  hideModal();
}

function drawMenu() {
  push();
  background(20, 90, 60);
  // title
  fill(255, 210, 90);
  textAlign(CENTER, CENTER);
  textSize(46);
  textStyle(BOLD);
  text("MATH ADVENTURE", width/2, 110);
  textStyle(NORMAL);

  // start button
  drawButton(width/2 - 90, 200, 180, 50, "Começar", () => {
    startGame(0);
  });

  // credits
  drawButton(width/2 - 90, 270, 180, 40, "Créditos", () => {
    state = 'credits';
  });

  // instructions
  fill(255);
  textSize(14);
  text("Controles: W/A/S/D ou ←↑↓→ para mover. Aperte E para interagir com baús/portas.", width/2, 360);
  pop();
}

function drawCredits(){
  push();
  background(18, 50, 90);
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(32);
  text("Créditos", width/2, 90);
  textSize(16);
  text("Protótipo Math Adventure\nCriado pelo seu assistente\nEnsina matemática básica com gameplay.", width/2, 180);
  drawButton(width/2 - 70, height - 120, 140, 40, "Voltar", () => { state = 'menu'; });
  pop();
}

function drawButton(x,y,w,h,label,cb) {
  // visual only — buttons drawn as rectangles; handle click via mousePressed
  push();
  rectMode(CORNER);
  fill(40); stroke(0);
  rect(x,y,w,h,8);
  fill(255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(18);
  text(label, x + w/2, y + h/2);
  pop();
  // register clickable area in a registry (simple)
  lastButtons = lastButtons || [];
  lastButtons.push({x,y,w,h,cb});
}

let lastButtons = [];
function mousePressed() {
  if (state === 'menu' || state === 'credits') {
    for (let b of lastButtons) {
      if (mouseX >= b.x && mouseX <= b.x + b.w && mouseY >= b.y && mouseY <= b.y + b.h) {
        b.cb();
      }
    }
    lastButtons = [];
  }
}

/* ---------- Levels & World ---------- */

function initLevels() {
  // simple level definitions (top-down)
  // each level has width, height, walls (rects), chests, enemies, door (exit), boss flag
  levels = [];

  // Level 0 - easy
  levels.push({
    name: "Vila dos Números",
    w: 1600, h: 1120,
    walls: [
      // border walls: left/right/top/bottom
      {x:0,y:0,w:1600,h:40}, {x:0,y:1080,w:1600,h:40}, {x:0,y:0,w:40,h:1120}, {x:1560,y:0,w:40,h:1120},
      // some obstacles
      {x:300,y:160,w:360,h:40}, {x:900,y:360,w:320,h:40}
    ],
    chests: [
      {x:260,y:220, opened:false, q: generateQuestion(1)}, 
      {x:760,y:420, opened:false, q: generateQuestion(1)}
    ],
    enemies: [
      {x:500,y:500, type:'walker', hp:1}
    ],
    door: {x:1480,y:980, w:64, h:64},
    boss:false
  });

  // Level 1 - medium
  levels.push({
    name: "Floresta das Operações",
    w: 2400, h: 1120,
    walls: [
      {x:0,y:0,w:2400,h:40}, {x:0,y:1080,w:2400,h:40}, {x:0,y:0,w:40,h:1120}, {x:2360,y:0,w:40,h:1120},
      {x:400,y:260,w:200,h:40}, {x:900,y:160,w:40,h:360}, {x:1400,y:420,w:360,h:40}
    ],
    chests: [
      {x:420,y:320, opened:false, q: generateQuestion(2)},
      {x:980,y:120, opened:false, q: generateQuestion(2)},
      {x:1700,y:460, opened:false, q: generateQuestion(2)}
    ],
    enemies: [
      {x:700,y:500, type:'walker', hp:1},
      {x:1200,y:300, type:'flying', hp:1}
    ],
    door: {x:2340,y:980,w:64,h:64},
    boss:false
  });

  // Level 2 - boss (difficult)
  levels.push({
    name: "Castelo do Chefe",
    w: 2400, h: 1120,
    walls: [
      {x:0,y:0,w:2400,h:40}, {x:0,y:1080,w:2400,h:40}, {x:0,y:0,w:40,h:1120}, {x:2360,y:0,w:40,h:1120},
      {x:300,y:180,w:1800,h:40}, {x:300,y:320,w:40,h:360}, {x:2100,y:320,w:40,h:360}
    ],
    chests: [
      {x:600,y:420, opened:false, q: generateQuestion(3)},
      {x:1200,y:420, opened:false, q: generateQuestion(3)}
    ],
    enemies: [
      {x:800,y:500, type:'walker', hp:1},
      {x:1100,y:500, type:'walker', hp:1}
    ],
    door: {x:2300,y:200,w:64,h:64},
    boss: true,
    bossData: { x:1300, y:220, hp:6 }
  });
}

/* ---------- Player ---------- */

function resetPlayerToLevel(levelIdx) {
  currentLevel = levelIdx;
  let L = levels[levelIdx];
  player = {
    x: 80, y: 100,
    w: 28, h: 36,
    speed: 3.4,
    vx:0, vy:0,
    hp: 3,
    keys:0
  };
  cameraX = 0; cameraY = 0;

  // prepare enemy instances
  L.enemyInstances = L.enemies.map(e => {
    return {
      x: e.x, y: e.y, w:32, h:32, type:e.type, hp:e.hp, dir:1, speed:1.2
    };
  });

  // boss instance if present
  if (L.boss) {
    L.bossInstance = { x: L.bossData.x, y: L.bossData.y, w:80, h:80, hp: L.bossData.hp, cooldown:0 };
  }
}

/* ---------- Update & Draw ---------- */

function update() {
  handleInput();
  constrainPlayerToWorld();

  // update enemies
  let L = levels[currentLevel];
  for (let e of L.enemyInstances) {
    if (e.type === 'walker') {
      e.x += e.dir * e.speed;
      // simple patrol
      if (Math.random() < 0.004) e.dir *= -1;
    } else if (e.type === 'flying') {
      e.y += Math.sin(frameCount * 0.03) * 0.6;
      e.x += e.dir * e.speed * 0.6;
      if (Math.random() < 0.004) e.dir *= -1;
    }
    // collision with player -> damage
    if (rectsOverlap(player.x,player.y,player.w,player.h,e.x,e.y,e.w,e.h)) {
      if (frameCount % 40 === 0) {
        player.hp -= 1;
        if (player.hp <= 0) {
          state = 'gameover';
        }
      }
    }
  }

  // boss behavior
  if (L.boss && L.bossInstance) {
    let b = L.bossInstance;
    // simple boss: moves left-right and occasionally shoots a math orb (projectile that asks question)
    b.cooldown -= 1;
    b.x += Math.sin(frameCount*0.01) * 0.8;
    if (b.cooldown <= 0) {
      // spawn orb (projectile) that moves towards player and when collides triggers a question
      L.orbs = L.orbs || [];
      let angle = Math.atan2(player.y - b.y, player.x - b.x);
      L.orbs.push({ x: b.x, y: b.y, vx: Math.cos(angle)*3.2, vy: Math.sin(angle)*3.2, ttl: 240, q: generateQuestion(3) });
      b.cooldown = 220;
    }
    // collision with player
    if (rectsOverlap(player.x,player.y,player.w,player.h,b.x,b.y,b.w,b.h)) {
      if (frameCount%40 === 0) {
        player.hp -= 1;
        if (player.hp <= 0) state = 'gameover';
      }
    }

    // update orbs
    if (L.orbs) {
      for (let o of L.orbs) {
        o.x += o.vx; o.y += o.vy; o.ttl--;
      }
      L.orbs = L.orbs.filter(o => o.ttl>0);
      // orb hits player?
      for (let i = L.orbs.length-1; i>=0; i--) {
        let o = L.orbs[i];
        if (rectsOverlap(player.x,player.y,player.w,player.h,o.x-8,o.y-8,16,16)) {
          // trigger question - if fail -> damage, if success -> remove orb
          openQuestion(o.q, (ok) => {
            if (ok) {
              L.orbs.splice(i,1);
            } else {
              player.hp -= 1;
              if (player.hp<=0) state='gameover';
              L.orbs.splice(i,1);
            }
          });
        }
      }
    }
  }

  // player collecting chest / interacting handled in keyPressed E
}

/* ---------- Drawing world ---------- */

function drawWorld() {
  let L = levels[currentLevel];

  // camera follow
  cameraX = lerp(cameraX, player.x - width/2 + player.w/2, 0.14);
  cameraY = lerp(cameraY, player.y - height/2 + player.h/2, 0.14);
  cameraX = constrain(cameraX, 0, L.w - width);
  cameraY = constrain(cameraY, 0, L.h - height);

  push();
  translate(-cameraX, -cameraY);

  // ground
  noStroke();
  fill(90,160,85);
  rect(0,0,L.w,L.h);

  // walls
  for (let w of L.walls) {
    fill(120,90,60);
    rect(w.x, w.y, w.w, w.h);
  }

  // chests
  for (let c of L.chests) {
    if (!c.opened) {
      drawChest(c.x, c.y);
    } else {
      drawOpenChest(c.x, c.y);
    }
  }

  // door
  fill(60,30,120);
  rect(L.door.x, L.door.y, L.door.w, L.door.h);
  fill(255);
  textSize(12); textAlign(CENTER, CENTER);
  text("Porta", L.door.x + L.door.w/2, L.door.y + L.door.h/2);

  // enemies
  for (let e of L.enemyInstances) {
    fill(200,50,50);
    rect(e.x, e.y, e.w, e.h);
  }

  // boss
  if (L.boss && L.bossInstance) {
    let b = L.bossInstance;
    fill(80,20,120);
    rect(b.x - b.w/2, b.y - b.h/2, b.w, b.h, 8);
    fill(255);
    textSize(14);
    textAlign(CENTER, CENTER);
    text("Chefe HP: " + b.hp, b.x, b.y - b.h/1.4);
    // orbs
    if (L.orbs) {
      for (let o of L.orbs) {
        fill(255,180,60);
        ellipse(o.x, o.y, 12);
      }
    }
  }

  // player
  fill(255,80,80);
  rect(player.x, player.y, player.w, player.h, 6);

  // debug: level name
  fill(255); textSize(14); textAlign(LEFT, TOP);
  text(levels[currentLevel].name, cameraX + 12, cameraY + 12);

  pop();
}

/* ---------- HUD ---------- */

function drawHUD() {
  hudDiv.html(`<div style="font-weight:bold">${levels[currentLevel].name}</div>
  HP: ${player.hp} &nbsp; Moedas coletadas (aberturas): ${player.keys}
  <div style="font-size:12px;margin-top:6px">Use E para interagir com baús e portas</div>`);
}

/* ---------- Input ---------- */

function handleInput() {
  let mvx = 0, mvy = 0;
  if (keyIsDown(65) || keyIsDown(LEFT_ARROW)) mvx = -1; // A / left
  if (keyIsDown(68) || keyIsDown(RIGHT_ARROW)) mvx = 1; // D / right
  if (keyIsDown(87) || keyIsDown(UP_ARROW)) mvy = -1; // W / up
  if (keyIsDown(83) || keyIsDown(DOWN_ARROW)) mvy = 1; // S / down

  // diagonal speed adjust
  if (mvx !== 0 && mvy !== 0) {
    mvx *= 0.707; mvy *= 0.707;
  }
  player.x += mvx * player.speed;
  player.y += mvy * player.speed;
}

function keyPressed() {
  if (state === 'menu' && key === ' ') {
    startGame(0);
  }
  if (state === 'playing') {
    if (key === 'E' || key === 'e') {
      // interact - check chests nearby or door
      interact();
    }
    if (key === 'R' || key === 'r') {
      // return to menu
      showMenu();
      resetPlayerToLevel(0);
    }
  } else if (state === 'gameover' || state === 'win') {
    if (key === 'R' || key === 'r') {
      showMenu();
      resetPlayerToLevel(0);
    }
  } else if (state === 'credits') {
    if (key === 'Escape') state = 'menu';
  }
}

/* ---------- Interactions: chests & door ---------- */

function interact() {
  let L = levels[currentLevel];
  // chests
  for (let c of L.chests) {
    if (!c.opened && distCenter(player, c) < 56) {
      // open question modal
      openQuestion(c.q, (ok) => {
        if (ok) {
          c.opened = true;
          player.keys += 1;
        }
      });
      return;
    }
  }
  // door
  if (rectsOverlap(player.x,player.y,player.w,player.h,L.door.x,L.door.y,L.door.w,L.door.h)) {
    // require at least one chest opened? (simple rule)
    // allow progression if chests opened >= 1 or boss defeated (for boss level)
    if (L.boss) {
      // if boss alive -> open fight; else finish game
      if (L.bossInstance && L.bossInstance.hp > 0) {
        // force question to damage boss
        openQuestion(generateQuestion(3), (ok) => {
          if (ok) {
            L.bossInstance.hp -= 1;
            if (L.bossInstance.hp <= 0) {
              // boss defeated -> level cleared
              finishLevel();
            }
          } else {
            player.hp -= 1;
            if (player.hp<=0) state='gameover';
          }
        });
      } else {
        finishLevel();
      }
    } else {
      // normal door: require at least one chest opened to progress in these prototypes
      finishLevel();
    }
  }
}

function finishLevel() {
  if (currentLevel < levels.length - 1) {
    currentLevel++;
    resetPlayerToLevel(currentLevel);
  } else {
    state = 'win';
  }
}

/* ---------- Questions Modal ---------- */

function openQuestion(qObj, cb) {
  // qObj: {text, answer}
  state = 'question';
  modal.style.visibility = 'visible';
  modalContent.innerHTML = '';
  // title
  let t = document.createElement('div');
  t.style.fontWeight = '700';
  t.style.marginBottom = '8px';
  t.innerText = 'Resolva a conta';
  modalContent.appendChild(t);

  // question
  let q = document.createElement('div');
  q.innerHTML = `<div style="font-size:18px;margin-bottom:8px">${qObj.text}</div>`;
  modalContent.appendChild(q);

  // input
  let input = document.createElement('input');
  input.type = 'text';
  input.style.padding = '8px';
  input.style.width = '100%';
  input.style.boxSizing = 'border-box';
  modalContent.appendChild(input);

  // buttons
  let btnOk = document.createElement('button');
  btnOk.innerText = 'Enviar';
  btnOk.className = 'btn btn-primary';
  btnOk.onclick = () => {
    let val = input.value.trim();
    let ok = false;
    if (val !== '') {
      // compare as numbers
      ok = Number(val) === Number(qObj.answer);
    }
    closeQuestion();
    state = 'playing';
    if (cb) cb(ok);
  };
  modalContent.appendChild(btnOk);

  let btnCancel = document.createElement('button');
  btnCancel.innerText = 'Cancelar';
  btnCancel.className = 'btn btn-alt';
  btnCancel.style.marginLeft = '10px';
  btnCancel.onclick = () => {
    closeQuestion();
    state = 'playing';
    if (cb) cb(false);
  };
  modalContent.appendChild(btnCancel);

  input.focus();
}

function closeQuestion() {
  modal.style.visibility = 'hidden';
  modalContent.innerHTML = '';
}

// esconde o modal (usado pelo menu/fluxos)
function hideModal() {
  if (typeof modal !== 'undefined' && modal) {
    modal.style.visibility = 'hidden';
  }
  if (typeof modalContent !== 'undefined' && modalContent) {
    modalContent.innerHTML = '';
  }
}

/* ---------- Utils ---------- */

function drawChest(x,y) {
  push();
  rectMode(CENTER);
  fill(150,90,50);
  rect(x, y, 40, 28, 6);
  fill(220,180,80);
  rect(x, y-2, 28, 10, 3);
  pop();
}

function drawOpenChest(x,y) {
  push();
  rectMode(CENTER);
  fill(120,80,40);
  rect(x, y, 40, 16, 6);
  fill(255,215,0);
  ellipse(x, y-2, 10);
  pop();
}

function generateQuestion(difficulty) {
  // difficulty 1: sums/subtractions small
  // difficulty 2: multipl/div or larger numbers
  // difficulty 3: combos & negative possible
  if (difficulty === 1) {
    let a = floor(random(1,10));
    let b = floor(random(1,10));
    if (random() < 0.6) return { text: `${a} + ${b} = ?`, answer: a + b };
    else {
      if (a < b) [a,b] = [b,a];
      return { text: `${a} - ${b} = ?`, answer: a - b };
    }
  } else if (difficulty === 2) {
    if (random() < 0.5) {
      let a = floor(random(2,12));
      let b = floor(random(2,10));
      return { text: `${a} × ${b} = ?`, answer: a * b };
    } else {
      let b = floor(random(2,9));
      let ans = floor(random(2,12));
      let a = b * ans;
      return { text: `${a} ÷ ${b} = ?`, answer: ans };
    }
  } else {
    // difficulty 3: mixed two-step or negative results
    if (random() < 0.5) {
      let a = floor(random(5,15));
      let b = floor(random(1,9));
      let c = floor(random(1,9));
      // a + b × c
      return { text: `${a} + ${b} × ${c} = ?  (use order of operations)`, answer: a + b * c };
    } else {
      let a = floor(random(0,20));
      let b = floor(random(0,20));
      return { text: `${a} - ${b} = ?`, answer: a - b };
    }
  }
}

function rectsOverlap(x1,y1,w1,h1,x2,y2,w2,h2) {
  return !(x1 + w1 < x2 || x1 > x2 + w2 || y1 + h1 < y2 || y1 > y2 + h2);
}

function distCenter(playerOrX, other) {
  let px = (player.x + player.w/2);
  let py = (player.y + player.h/2);
  let ox = other.x + (other.w ? other.w/2 : 0);
  let oy = other.y + (other.h ? other.h/2 : 0);
  return dist(px,py,ox,oy);
}

function constrainPlayerToWorld() {
  let L = levels[currentLevel];
  player.x = constrain(player.x, 48, L.w - 48 - player.w);
  player.y = constrain(player.y, 48, L.h - 48 - player.h);

  // walls collisions (simple AABB)
  for (let w of L.walls) {
    if (rectsOverlap(player.x,player.y,player.w,player.h, w.x, w.y, w.w, w.h)) {
      // push player back (simple resolution)
      // move back along the largest penetration
      let overlapX = Math.min(player.x + player.w - w.x, w.x + w.w - player.x);
      let overlapY = Math.min(player.y + player.h - w.y, w.y + w.h - player.y);
      if (overlapX < overlapY) {
        // resolve x
        if (player.x < w.x) player.x -= overlapX;
        else player.x += overlapX;
      } else {
        if (player.y < w.y) player.y -= overlapY;
        else player.y += overlapY;
      }
    }
  }
}

/* ---------- Start / Utility ---------- */

function startGame(levelIdx) {
  state = 'playing';
  resetPlayerToLevel(levelIdx);
}

function keyReleased() {
  // placeholder
}

/* ---------- End of prototype ---------- */
