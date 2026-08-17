const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");


// =====================================
// GAME SETTINGS
// =====================================

canvas.width = 800;
canvas.height = 600;

let score = 0;

let health = 3;

let gameOver = false;

let damageCooldown = 0;


// =====================================
// PLAYER - LUFFY
// =====================================

const player = {

    x: 100,
    y: 100,

    width: 150,
    height: 180,

    speed: 5

};


// =====================================
// TEACH
// =====================================

const enemy = {

    x: 550,
    y: 250,

    width: 100,
    height: 100,

    speed: 2.5

};


// =====================================
// IMAGES
// =====================================

const background = new Image();
background.src = "assets/background.png";


const luffy = new Image();
luffy.src = "assets/luffy.png";


const enemyImage = new Image();
enemyImage.src = "assets/enemy.png";


// =====================================
// KEYBOARD
// =====================================

const keys = {};


document.addEventListener("keydown", function(event) {

    const key = event.key.toLowerCase();

    keys[key] = true;


    if (

        key === "w" ||
        key === "a" ||
        key === "s" ||
        key === "d" ||

        key === "arrowup" ||
        key === "arrowdown" ||
        key === "arrowleft" ||
        key === "arrowright"

    ) {

        event.preventDefault();

    }

});


document.addEventListener("keyup", function(event) {

    const key = event.key.toLowerCase();

    keys[key] = false;

});


// =====================================
// TOUCH JOYSTICK
// =====================================

const joystick = {

    active: false,

    startX: 0,
    startY: 0,

    currentX: 0,
    currentY: 0,

    maxDistance: 60,

    directionX: 0,
    directionY: 0

};


// =====================================
// CREATE JOYSTICK
// =====================================

const joystickBase = document.createElement("div");

joystickBase.style.position = "fixed";

joystickBase.style.left = "40px";

joystickBase.style.bottom = "40px";

joystickBase.style.width = "140px";

joystickBase.style.height = "140px";

joystickBase.style.borderRadius = "50%";

joystickBase.style.background =
    "rgba(255,255,255,0.20)";

joystickBase.style.border =
    "3px solid rgba(255,255,255,0.5)";

joystickBase.style.touchAction = "none";

joystickBase.style.zIndex = "1000";

document.body.appendChild(joystickBase);


// =====================================
// JOYSTICK STICK
// =====================================

const joystickStick = document.createElement("div");

joystickStick.style.position = "absolute";

joystickStick.style.left = "50%";

joystickStick.style.top = "50%";

joystickStick.style.width = "60px";

joystickStick.style.height = "60px";

joystickStick.style.transform =
    "translate(-50%, -50%)";

joystickStick.style.borderRadius = "50%";

joystickStick.style.background =
    "rgba(255,255,255,0.65)";

joystickStick.style.touchAction = "none";

joystickBase.appendChild(joystickStick);


// =====================================
// JOYSTICK DOWN
// =====================================

joystickBase.addEventListener(
    "pointerdown",
    function(event) {

        if (gameOver) {
            return;
        }

        joystick.active = true;

        joystick.startX = event.clientX;

        joystick.startY = event.clientY;

        joystick.currentX = event.clientX;

        joystick.currentY = event.clientY;

        joystickBase.setPointerCapture(
            event.pointerId
        );

    }
);


// =====================================
// JOYSTICK MOVE
// =====================================

joystickBase.addEventListener(
    "pointermove",
    function(event) {

        if (!joystick.active) {
            return;
        }


        joystick.currentX = event.clientX;

        joystick.currentY = event.clientY;


        let dx =
            joystick.currentX -
            joystick.startX;


        let dy =
            joystick.currentY -
            joystick.startY;


        const distance = Math.sqrt(
            dx * dx +
            dy * dy
        );


        if (
            distance >
            joystick.maxDistance
        ) {

            dx =
                (dx / distance) *
                joystick.maxDistance;

            dy =
                (dy / distance) *
                joystick.maxDistance;

        }


        if (distance > 5) {

            joystick.directionX =
                dx /
                joystick.maxDistance;

            joystick.directionY =
                dy /
                joystick.maxDistance;

        }

        else {

            joystick.directionX = 0;

            joystick.directionY = 0;

        }


        joystickStick.style.transform =
            `translate(
                calc(-50% + ${dx}px),
                calc(-50% + ${dy}px)
            )`;

    }
);


// =====================================
// STOP JOYSTICK
// =====================================

function stopJoystick() {

    joystick.active = false;

    joystick.directionX = 0;

    joystick.directionY = 0;


    joystickStick.style.transform =
        "translate(-50%, -50%)";

}


joystickBase.addEventListener(
    "pointerup",
    stopJoystick
);

joystickBase.addEventListener(
    "pointercancel",
    stopJoystick
);

joystickBase.addEventListener(
    "lostpointercapture",
    stopJoystick
);


// =====================================
// UPDATE PLAYER
// =====================================

function updatePlayer() {

    if (gameOver) {
        return;
    }


    let moveX = 0;

    let moveY = 0;


    // Keyboard

    if (
        keys["w"] ||
        keys["arrowup"]
    ) {

        moveY -= 1;

    }


    if (
        keys["s"] ||
        keys["arrowdown"]
    ) {

        moveY += 1;

    }


    if (
        keys["a"] ||
        keys["arrowleft"]
    ) {

        moveX -= 1;

    }


    if (
        keys["d"] ||
        keys["arrowright"]
    ) {

        moveX += 1;

    }


    // Touch

    moveX += joystick.directionX;

    moveY += joystick.directionY;


    // Normalize

    const length = Math.sqrt(
        moveX * moveX +
        moveY * moveY
    );


    if (length > 1) {

        moveX /= length;

        moveY /= length;

    }


    // Move

    player.x +=
        moveX *
        player.speed;


    player.y +=
        moveY *
        player.speed;


    // Boundaries

    if (player.x < 0) {

        player.x = 0;

    }


    if (player.y < 0) {

        player.y = 0;

    }


    if (
        player.x +
        player.width >
        canvas.width
    ) {

        player.x =
            canvas.width -
            player.width;

    }


    if (
        player.y +
        player.height >
        canvas.height
    ) {

        player.y =
            canvas.height -
            player.height;

    }

}


// =====================================
// UPDATE TEACH
// =====================================

function updateEnemy() {

    if (gameOver) {
        return;
    }


    const dx =
        player.x -
        enemy.x;


    const dy =
        player.y -
        enemy.y;


    const distance = Math.sqrt(
        dx * dx +
        dy * dy
    );


    if (distance > 0) {

        const directionX =
            dx / distance;


        const directionY =
            dy / distance;


        enemy.x +=
            directionX *
            enemy.speed;


        enemy.y +=
            directionY *
            enemy.speed;

    }

}


// =====================================
// COLLISION
// =====================================

function checkCollision() {

    if (gameOver) {
        return;
    }


    const touching = (

        player.x <
        enemy.x + enemy.width &&

        player.x + player.width >
        enemy.x &&

        player.y <
        enemy.y + enemy.height &&

        player.y + player.height >
        enemy.y

    );


    if (
        touching &&
        damageCooldown <= 0
    ) {

        takeDamage();

    }

}


// =====================================
// DAMAGE
// =====================================

function takeDamage() {

    health--;


    // منع نقصان متكرر بسرعة

    damageCooldown = 60;


    if (health <= 0) {

        health = 0;

        gameOver = true;

        showGameOver();

    }

}


// =====================================
// DAMAGE COOLDOWN
// =====================================

function updateDamageCooldown() {

    if (damageCooldown > 0) {

        damageCooldown--;

    }

}


// =====================================
// HEALTH DISPLAY
// =====================================

function drawHealth() {

    ctx.font = "28px Arial";

    ctx.fillStyle = "white";

    ctx.textAlign = "left";

    let hearts = "";


    for (
        let i = 0;
        i < health;
        i++
    ) {

        hearts += "❤️";

    }


    ctx.fillText(
        "Health: " + hearts,
        20,
        45
    );

}


// =====================================
// GAME OVER SCREEN
// =====================================

function showGameOver() {

    const gameOverScreen =
        document.createElement("div");


    gameOverScreen.id =
        "gameOverScreen";


    gameOverScreen.style.position =
        "fixed";


    gameOverScreen.style.left = "0";

    gameOverScreen.style.top = "0";


    gameOverScreen.style.width =
        "100vw";


    gameOverScreen.style.height =
        "100vh";


    gameOverScreen.style.background =
        "rgba(0,0,0,0.75)";


    gameOverScreen.style.display =
        "flex";


    gameOverScreen.style.flexDirection =
        "column";


    gameOverScreen.style.justifyContent =
        "center";


    gameOverScreen.style.alignItems =
        "center";


    gameOverScreen.style.zIndex =
        "2000";


    const title =
        document.createElement("div");


    title.textContent =
        "GAME OVER";


    title.style.color = "red";


    title.style.fontSize =
        "60px";


    title.style.fontWeight =
        "bold";


    title.style.marginBottom =
        "30px";


    gameOverScreen.appendChild(title);


    const restartButton =
        document.createElement("button");


    restartButton.textContent =
        "RESTART";


    restartButton.style.fontSize =
        "25px";


    restartButton.style.padding =
        "15px 35px";


    restartButton.style.cursor =
        "pointer";


    restartButton.style.border =
        "none";


    restartButton.style.borderRadius =
        "10px";


    restartButton.addEventListener(
        "click",
        restartGame
    );


    gameOverScreen.appendChild(
        restartButton
    );


    document.body.appendChild(
        gameOverScreen
    );

}


// =====================================
// RESTART GAME
// =====================================

function restartGame() {

    health = 3;

    score = 0;

    gameOver = false;

    damageCooldown = 0;


    // إعادة Luffy

    player.x = 100;

    player.y = 100;


    // إعادة Teach

    enemy.x = 550;

    enemy.y = 250;


    // حذف شاشة Game Over

    const screen =
        document.getElementById(
            "gameOverScreen"
        );


    if (screen) {

        screen.remove();

    }

}


// =====================================
// DRAW BACKGROUND
// =====================================

function drawBackground() {

    if (
        background.complete &&
        background.naturalWidth > 0
    ) {

        ctx.drawImage(
            background,
            0,
            0,
            canvas.width,
            canvas.height
        );

    }

    else {

        ctx.fillStyle = "#222";

        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

    }

}


// =====================================
// DRAW LUFFY
// =====================================

function drawPlayer() {

    if (
        luffy.complete &&
        luffy.naturalWidth > 0
    ) {

        ctx.drawImage(
            luffy,
            player.x,
            player.y,
            player.width,
            player.height
        );

    }

    else {

        ctx.fillStyle = "red";

        ctx.fillRect(
            player.x,
            player.y,
            player.width,
            player.height
        );

    }

}


// =====================================
// DRAW TEACH
// =====================================

function drawEnemy() {

    if (
        enemyImage.complete &&
        enemyImage.naturalWidth > 0
    ) {

        ctx.drawImage(
            enemyImage,
            enemy.x,
            enemy.y,
            enemy.width,
            enemy.height
        );

    }

    else {

        ctx.fillStyle = "purple";

        ctx.fillRect(
            enemy.x,
            enemy.y,
            enemy.width,
            enemy.height
        );

    }

}


// =====================================
// DRAW SCORE
// =====================================

function drawScore() {

    scoreText.textContent =
        "Score: " + score;

}


// =====================================
// DRAW GAME OVER TEXT
// =====================================

function drawGameOverText() {

    if (!gameOver) {
        return;
    }


    ctx.fillStyle = "red";

    ctx.font = "60px Arial";

    ctx.textAlign = "center";


    ctx.fillText(
        "GAME OVER",
        canvas.width / 2,
        canvas.height / 2
    );


    ctx.textAlign = "left";

}


// =====================================
// UPDATE
// =====================================

function update() {

    updatePlayer();

    updateEnemy();

    checkCollision();

    updateDamageCooldown();

}


// =====================================
// DRAW
// =====================================

function draw() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    drawBackground();

    drawPlayer();

    drawEnemy();

    drawHealth();

    drawScore();

    drawGameOverText();

}


// =====================================
// GAME LOOP
// =====================================

function gameLoop() {

    update();

    draw();

    requestAnimationFrame(
        gameLoop
    );

}


// =====================================
// START
// =====================================

gameLoop();