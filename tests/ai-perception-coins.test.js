const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const game = fs.readFileSync(path.join(__dirname, "..", "bombardeirojogo.html"), "utf8");

test("inimigos comuns usam quatro blocos e o Guardião usa sete blocos com linha de visão", () => {
  const vision = game.slice(game.indexOf("function canSeePlayer"), game.indexOf("function choosePatrolPath"));
  assert.match(vision, /vision=4/);
  assert.match(vision, /if\(dist>vision&&!enemy\.isBrute\)return false/);
  assert.match(vision, /if\(enemy\.isBrute&&dist>7\)return false/);
  assert.match(game, /const seesPlayer=canSeePlayer\(enemy\)/);
  assert.match(game, /const seesPlayer=canSeePlayer\(enemy\)/);
  assert.doesNotMatch(vision, /vision=11|vision=9|vision=6\.5/);
});

test("percepção de bombas aumenta junto com a potência sem substituir os estados atuais", () => {
  const reaction = game.slice(game.indexOf("function reactToNewBomb"), game.indexOf("function followEnemyPath"));
  assert.match(reaction, /range=Math\.max\(1,Number\(b\.range\)\|\|1\)/);
  assert.match(reaction, /baseRadius=enemy\.isMushroom\?4\.8:enemy\.isHorned\?5\.2:4\.8/);
  assert.match(reaction, /<=Math\.max\(baseRadius,range\+2\.2\)/);
  assert.match(reaction, /if\(currentThreatened\|\|routeThreatened\|\|nearbyBomb/);
  const escape = game.slice(game.indexOf("function findBombEscapePath"), game.indexOf("function findBlueFlameEscapePath"));
  assert.match(escape, /distanceWeight=\.28\+Math\.min\(6,maxBlastRange\)\*\.035/);
  assert.match(escape, /nearestBomb\*distanceWeight/);
  // A percepção geral usa baseRadius e alcance da bomba; não exige mais o raio legado 6.2.
  assert.match(reaction, /Math\.max\(5\.2,\(Number\(targetBomb\.range\)\|\|1\)\+2\.2\)/);
});

test("caçador e boneco de neve patrulham durante a espera da explosão", () => {
  const update = game.slice(game.indexOf("function updateEnemies(dt)"), game.indexOf("/* BOMBAS E COMBATE */"));
  assert.match(update, /if\(enemy\.evadeTimer>0\)\{[\s\S]{0,280}choosePatrolPath\(enemy,danger\)/);
  assert.match(update, /const playerVisibleAfterBomb=canSeePlayer\(enemy\)/);
  assert.match(update, /enemy\.mode=playerVisibleAfterBomb\?"chase":"patrol"/);
});

test("inimigos enfurecidos e foguinho azul não perseguem o jogador fora do alcance", () => {
  assert.match(game, /enemy\.isBuilder&&enemy\.isEnraged&&seesPlayer/);
  assert.match(game, /enemy\.isHorned&&enemy\.isEnraged&&seesPlayer/);
  assert.match(game, /else if\(enemy\.mode==="chase"\|\|enemy\.mode==="search"\)/);
  assert.match(game, /else enemy\.mode="search"/);
  assert.match(game, /const seesPlayer=canSeePlayer\(enemy\)/);
});

test("moedas sempre surgem no centro de uma célula livre do chão", () => {
  const coin = game.slice(game.indexOf("function findFreeCoinPosition"), game.indexOf("function coinValue"));
  assert.match(coin, /candidates=\[\{x:centerX\+\.5,y:centerY\+\.5\}\]/);
  assert.match(coin, /tileAt\(Math\.floor\(p\.x\),Math\.floor\(p\.y\)\)===0/);
  assert.match(coin, /canOccupy\(p\.x,p\.y,COIN_RADIUS,null,null\)/);
  assert.doesNotMatch(coin, /candidates=\[\{x,y\}\]/);
});
