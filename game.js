//definiranje zadane boje u RGB formatu
color1 = [153, 51, 0];
color2 = [255, 0, 0];
color3 = [255, 153, 204];
color4 = [0, 255, 0];
color5 = [255, 255, 153];

//pomoćna funkcija za popunjavanje fillStyle svojstva pravokutnika
function getColor(color) {
    return "rgb(" + color[0] + "," + color[1] + "," + color[2] + ")";
}

function drawCenterText(tekst, y, size_font, color){
    ctx.save();
    ctx.fillStyle = color;
    ctx.font = size_font;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tekst, canvasWidth / 2, y);
    ctx.restore();
}

//dohvaćanje canvas elementa i konteksta
var c = document.getElementById("myCanvas");
var ctx = c.getContext("2d");
//varijabla za praćenje bodova
var bodovi = 0;
var maximalniBodoviUSesiji = 0;
//parametri igre zapisani kao konstante
const pocetnaBrzinaLoptice = 4;
const brojRedova = 5;
const brojStupaca = 10;
const sirinaCigle = 80;
const visinaCigle = 30;
var brickField = Array(50).fill(true);
const canvasWidth = 1110;
const canvasHeight = 800;
const pomak = 3;
var stanje = 0; // 0 - start - 1 - igra 2- gubitak 3- pobjeda

function drawBricks() {
    //petlja koja crta 10x 5 pravokutnika na početku igre
    ctx.shadowColor = "white";
    ctx.shadowBlur = 10;
    for (var i = 0; i<brojRedova; i++) {
        for (var j = 0; j<brojStupaca; j++) {
            if (brickField[i*brojStupaca + j] === true){
                switch (i) {
                    case 0:
                        ctx.fillStyle = getColor(color1);
                        break;
                    case 1:
                        ctx.fillStyle = getColor(color2);
                        break;
                    case 2:
                        ctx.fillStyle = getColor(color3);
                        break;
                    case 3:
                        ctx.fillStyle = getColor(color4);
                        break;
                    case 4:
                        ctx.fillStyle = getColor(color5);
                        break;
                }
                ctx.fillRect(20 + j*110, 80 + i*45, sirinaCigle, visinaCigle);
            }
        }
    }
}

//tekst koji se ispisuje na canvasu
function drawScore() {
    ctx.textBaseline = "top";
    ctx.fillStyle = "white";
    ctx.shadowBlur = 0;
    ctx.font = "30px Verdana";
    ctx.textAlign = "left";
    ctx.fillText("Bodovi: " + bodovi, 20, 20);
    ctx.textAlign = "right";
    ctx.fillText("Max bodovi: " + maximalniBodoviUSesiji, c.width - 100, 20);
}

function drawGameStart(){
    drawCenterText("BREAKOUT", canvasHeight/2, "bold 36px Verdana", "white");
    drawCenterText("Press SPACE to begin", canvasHeight/2 + 40, "italic bold 18px Verdana", "white");
}
function drawGameLose(){
    drawCenterText("GAME OVER", canvasHeight/2, "40px Verdana", "yellow");
}
function drawGameWin(){
    drawCenterText("YOU WIN", canvasHeight/2, "40px Verdana", "yellow");
}



function checkCollisionWithBrick(ball){
    ballX1 = ball.x - ball.side/2;
    ballX2 = ball.x + ball.side/2;
    ballY1 = ball.y - ball.side/2;
    ballY2 = ball.y + ball.side/2;


    for (var i = 0; i<brojRedova; i++) {
        for (var j = 0; j<brojStupaca; j++) {
            if (brickField[i*brojStupaca + j] === true) {

                var brickX1 = 20 + j*110;
                var brickX2 = brickX1 + sirinaCigle;
                var brickY1 = 80 + i*45;
                var brickY2 = brickY1 + visinaCigle;
                if (ballX1 < brickX2 && ballX2 > brickX1 && ballY1 < brickY2 && ballY2 > brickY1){
                    bodovi +=1;
                    brickField[i*brojStupaca + j] = false;
                    var deltaX = Math.min(brickX2 - ballX1, ballX2 - brickX1);
                    var deltaY = Math.min(brickY2 - ballY1, ballY2 - brickY1);
                    var iznad_ispod = ball.y < brickY1 + pomak || ball.y > brickY2 - pomak;
                    var lijevo_desno = ball.x < brickX1 + pomak || ball.x > brickX2 - pomak;
                    if (iznad_ispod && lijevo_desno){
                        ball.speed_x = ball.speed_x*1.2;
                        ball.speed_y = ball.speed_y*1.2;
                    }
                    if (deltaX < deltaY){
                        ball.speed_x = -ball.speed_x;
                    } else {
                        ball.speed_y = -ball.speed_y;
                    }

                }
            }
        }
    }   
}
function checkCollisionWithPaddle(ball){
    palicaX1 = mojaPalica.x - mojaPalica.width/2;
    palicaX2 = mojaPalica.x + mojaPalica.width/2;
    palicaY1 = mojaPalica.y - mojaPalica.height/2;
    palicaY2 = mojaPalica.y + mojaPalica.height/2;
    ballX1 = ball.x - ball.side/2;
    ballX2 = ball.x + ball.side/2;
    ballY1 = ball.y - ball.side/2;
    ballY2 = ball.y + ball.side/2;
    if (ballX1 < palicaX2 && ballX2 > palicaX1 && ballY1 < palicaY2 && ballY2 > palicaY1){
        ball.speed_y = -ball.speed_y;
        ball.y = mojaPalica.y - mojaPalica.height/2 - ball.side/2;
        //potencijalno netreba
        //var odmak = (ball.x - mojaPalica.x) / (mojaPalica.width/2)
        //ball.speed_x = odmak * pocetnaBrzinaLoptice;
    }
}

    

//definiranje palice
function palica(){
    this.speed = 0;
    this.width = 100;
    this.height = 20;
    this.x = igra.canvas.width/2;
    this.y = igra.canvas.height - 100;
    this.left = false;
    this.right = false;
    
    this.update = function(){
        const ctx = igra.context;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.fillStyle = "white";
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        ctx.restore();
    }
    this.newPoz = function(){
        if (this.left) {
            this.x -= 6;
        }
        if (this.right) {
            this.x += 6;
        }
        if (this.x - this.width/2 < 0 ) this.x = this.width/2;
        if (this.x + this.width/2 > igra.canvas.width) this.x = igra.canvas.width - this.width/2;
    }
    document.addEventListener("keydown", e =>{
        if (e.key === "ArrowLeft" || e.key === "a") this.left = true;
        if (e.key === "ArrowRight" || e.key === "d") this.right = true;
    })
    document.addEventListener("keyup", e => {
        if (e.key === "ArrowLeft"  || e.key === "a"){
            this.left = false;
        }
        if (e.key === "ArrowRight" || e.key === "d"){
            this.right = false;
        }
    })
}

//definiranje loptice
function loptica(){
    var factor = Math.random() < 0.5 ? -1 : 1;
    this.speed_x = pocetnaBrzinaLoptice*factor;
    this.speed_y = -pocetnaBrzinaLoptice;
    this.side = 20;
    this.x = igra.canvas.width/2;
    this.y = igra.canvas.height - 120;
    
    this.update = function(){
        const ctx = igra.context;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.fillStyle = "white";
        ctx.fillRect(-this.side/2, -this.side/2, this.side, this.side);
        ctx.restore();
    }
    this.newPoz = function(){
        this.x += this.speed_x;
        this.y += this.speed_y;
        if (this.x - this.side/2<0 || this.x + this.side/2> igra.canvas.width){
            this.speed_x = -this.speed_x;
        }
        if (this.y - this.side/2<0){
            this.speed_y = -this.speed_y;
        }
        if (this.y + this.side/2 > igra.canvas.height){
            igra.stop();
        }
        checkCollisionWithBrick(this);
        checkCollisionWithPaddle(this);
    }
    

}


function updateIgra() {
    if (stanje === 0){
        drawGameStart();
    }
    if (stanje === 1){
        igra.clear();
        drawBricks();
        drawScore();
        mojaPalica.newPoz();
        mojaPalica.update();
        mojaLoptica.newPoz();
        mojaLoptica.update();
    }
    if (stanje === 2){
        drawGameLose();
    }
    if (stanje === 3){
        drawGameWin();
    }
}

//definiranje igre
var igra = {
    canvas : document.getElementById("myCanvas"),
    start : function() {
        this.canvas.id = "myCanvas";
        this.canvas.width = canvasWidth;
        this.canvas.height = canvasHeight;
        this.context = this.canvas.getContext("2d");
        document.body.insertBefore(this.canvas, document.body.childNodes[0]);
        this.frameNo = 0;
        this.interval = setInterval(updateIgra, 10);
    },
    stop : function() {
        clearInterval(this.interval);
        stanje = 2;
    },
    clear : function() {
        this.context.clearRect(0,0, this.canvas.width, this.canvas.height);
    }
}

var mojaLoptica;
var mojaPalica;
function startIgra() {
    mojaPalica = new palica();
    mojaLoptica = new loptica();
    igra.start();
}

document.addEventListener("keydown", e => {
    if (e.code === "Space" && stanje === 0) {
        stanje = 1;
    }
});



