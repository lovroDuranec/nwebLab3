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

//dohvaćanje canvas elementa i konteksta
var c = document.getElementById("myCanvas");
var ctx = c.getContext("2d");
//varijabla za praćenje bodova
var bodovi = 0;
var maximalniBodoviUSesiji = 0;
//parametri igre zapisani kao konstante
const pocetnaBrzinaLoptice = 6;
const brojRedova = 5;
const brojStupaca = 10;
const sirinaCigle = 80;
const visinaCigle = 30;
var brickField = Array(50).fill(true);
const canvasWidth = 1110;
const canvasHeight = 800;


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
    ctx.fillStyle = "white";
    ctx.shadowBlur = 0;
    ctx.font = "30px Verdana";
    ctx.textAlign = "left";
    ctx.fillText("Bodovi: " + bodovi, 20, 20);
    ctx.textAlign = "right";
    ctx.textBaseline = "top";
    ctx.fillText("Max bodovi: " + maximalniBodoviUSesiji, c.width - 100, 20);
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
                if (1==1){
                    bodovi +=1;
                    brickField[i*brojStupaca + j] = false;
                }
            }
        }
    }   
}



//definiranje palice
function palica(){
    this.speed = 0;
    this.width = 100;
    this.height = 20;
    this.x = igra.canvas.width/2;
    this.y = igra.canvas.height - 100;
    
    this.update = function(){
        const ctx = igra.context;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.fillStyle = "white";
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);
        ctx.restore();
    }
    this.newPoz = function(){
        this.x += this.speed;
        if (this.x - this.width/2 < 0 ) this.x = this.width/2;
        if (this.x + this.width/2 > igra.canvas.width) this.x = igra.canvas.width - this.width/2;
    }
    document.addEventListener("keydown", e =>{
        if (e.key === "ArrowLeft" || e.key === "a") this.speed = -6;
        if (e.key === "ArrowRight" || e.key === "d") this.speed = 6;
    })
    document.addEventListener("keyup", e => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "a" || e.key === "d"){
            this.speed = 0;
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
    }
    

}


function updateIgra() {
    igra.clear();
    drawBricks();
    drawScore();
    mojaPalica.newPoz();
    mojaPalica.update();
    mojaLoptica.newPoz();
    mojaLoptica.update();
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
        //dodaj kraj igre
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





