//definiranje zadane boje cigle u RGB formatu
color1 = [153, 51, 0]; //smeđe
color2 = [255, 0, 0]; //crveno
color3 = [255, 153, 204]; //ruzicasto
color4 = [0, 255, 0]; //zeleno
color5 = [255, 255, 153]; //zuto

const KLJUC_MAX = "najboljiRezultat" //sprema najbolji rezultat iz lokalnog spremista
const POCETNA_BRZINA_LOPTICE = 2.5; //konstanta za brzinu loptice
const BRZINA_PALICE = 6; // konstanta za brzinu palice
const FAKTOR_UBRZANJA_LOPTICE = 1.05; //konstanta za faktor ubrzanja loptice prilikom udara u rub cigle
const BROJ_REDOVA = 5; //konstanta za broj redova cigli u igri
const BROJ_STUPACA = 10; //konstanta za broj cigli u jednog redu u igri
const SIRINA_CIGLE = 80; //konstanta za sirinu cigle u pixelima
const VISINA_CIGLE = 30; //konstanta za visinu cigle u pixelima
const CANVAS_WIDTH = 1110; //konstanta za sirinu canvas objekta u igri
const CANVAS_HEIGHT = 800; //konstanta za visinu objekta canvas u igri
const VERTIKALNA_UDALJENOST_CIGLI = 15; //konstanta za vertikalnu udaljenost cigli na canvasu
const HORIZONTALNA_UDALJENOST_CIGLI = 30; // konstanta za horizontalnu udaljenost cigli na canvasu
const ODSTUPANJE_ZA_POGODAK_LOPTICE_U_RUB_CIGLE = 3; //konstanta koja pomaze zakljuciti je li loptica udarila u kut cigle
const ODSTUPANJE_ZA_POGODAK_LOPTICE_U_STRANU_PALICE = 3; //konstanta koja pomaze zakljuciti je li loptica udarila u stranu palice

let c = document.getElementById("myCanvas"); //dohvacanje canvas elementa
let ctx = c.getContext("2d"); //dohvacanje konteksta
let bodovi = 0; //varijabla za pracenje bodova postignutih u trenutnoj sesiji
let brickField = Array((BROJ_STUPACA*BROJ_REDOVA)).fill(true);// polje velicine ukupnog broja cigli koje oznacava cigle koju su jos "zive"
let stanje = 0; //varijabla za pracenje trenutnog stanja igre: 0 - start, 1 - igra, 2 - gubitak, 3 - pobjeda
let najboljiRezultat = Number(localStorage.getItem(KLJUC_MAX)) || 0; //varijabla za pracenje najboljeg rezultata

//----------------------------------------------------------------------------------------------------------------------------------------------

//funkcija za popunjavanje fillStyle svojstva pravokutnika, spaja u string vrijednosti RGB za pojedinu boju cigle
function getColor(color) {
    return "rgb(" + color[0] + "," + color[1] + "," + color[2] + ")";
}

//funkcija za spremanje najboljeg rezultata u local storage
function saveBestScore() {
    if (bodovi > najboljiRezultat) { //u slucaju da je trenutni rezultat pri kraju igre bolji od prijasnjeg, on se sprema u local storage
        najboljiRezultat = bodovi;
        localStorage.setItem(KLJUC_MAX, najboljiRezultat);
    }
}

//funkcija za iscrtavanje centriranog teksta kod starta i kraja igre
function drawCenterText(tekst, y, size_font, color, baseline = "middle") {
    ctx.save(); //stavljanje prijasnjih konfiguracijskih elemenata ctx na stog
    //configuriranje trenutnih specifikacija za ispis -> boja/font/velicina iz parametra funkcije, poravnavanje na sredinu
    ctx.fillStyle = color;
    ctx.font = size_font;
    ctx.textAlign = "center";
    ctx.textBaseline = baseline;
    ctx.fillText(tekst, CANVAS_WIDTH / 2, y); //parametri funkcije: tekst za ispis, horizontalni centar okvira za ispis, vertikalni centar okvira za ispis
    ctx.restore(); //na kraju vracamo prijasnje stanje ctx
}

//funkcija za prikaz pocetke poruke na pocetku igre
function drawGameStart(){
    drawCenterText("BREAKOUT", CANVAS_HEIGHT/2, "bold 36px Verdana", "white");
    drawCenterText("Press SPACE to begin", CANVAS_HEIGHT/2 + 10 + 18, "italic bold 18px Verdana", "white", "top"); // CANVAS_HEIGHT/2 + 10 (trazenih 10 pixela razmaka) + 18 (polovica visine fonta BREAKOUT)
}

//funcija za prikaz kraja igre - gubitak
function drawGameLose(){
    drawCenterText("GAME OVER", CANVAS_HEIGHT/2, "bold 40px Verdana", "yellow");
}

//funkcija za prikaz kraja igre - pobjeda
function drawGameWin(){
    drawCenterText("YOU WIN", CANVAS_HEIGHT/2, "bold 40px Verdana", "yellow");
}

//funkcija za iscrtavanje cigli
function drawBricks() {
    ctx.save(); //spremanje prijasnjih postavka ctx na stog
    //ostvarivanje 3d efekta kod cigli
    ctx.shadowColor = "white";
    ctx.shadowBlur = 3;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;

    for (let i = 0; i<BROJ_REDOVA; i++) { //petlja koja iterira po broju redova cigli
        for (let j = 0; j<BROJ_STUPACA; j++) { //petalja koja iterira po broju stupaca cigli
            if (brickField[i*BROJ_STUPACA + j] === true){ //provjera je li trenutna cigla "ziva"
                switch (i) {//ako je, ovisno o tome u kojem smo trenutno redu, postavljamo drugaciju boju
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
                //20px je odmak od lijeve strane canvasa, a 80 odmak od vrha -> velicina kanvasa je tocno uzeta da uz 5x10 cigli ostane jos 20px do desne strane ruba canvasa
                ctx.fillRect(20 + j*(SIRINA_CIGLE + HORIZONTALNA_UDALJENOST_CIGLI), 80 + i*(VERTIKALNA_UDALJENOST_CIGLI+ VISINA_CIGLE), SIRINA_CIGLE, VISINA_CIGLE);
            }
        }
    }
    ctx.restore(); //vracanje prijasnjih postavki ctx sa stoga
}

//funkcija koja svaki frame ispisuje trenutne/max bodove na vrhu ekrana
function drawScore() {
    ctx.save();
    ctx.textBaseline = "top";
    ctx.fillStyle = "white";
    ctx.font = "30px Verdana";

    ctx.textAlign = "left";
    ctx.fillText("Bodovi: " + bodovi, 20, 20); // bodovi se osvjeze prilikom svake razbijene cigle

    ctx.textAlign = "right";
    ctx.fillText("Max bodovi: " + najboljiRezultat, c.width - 100, 20); //najbolji rezultat se dohvaća na pocetku i sprema na kraju igre ako je bolji od prijasnjeg

    ctx.restore();
}

//funkcija koja provjerava sudar loptice i cigle
function checkCollisionWithBrick(ball){
    //određujemo lijevi, desni, gornji i donji rub loptice
    const ballX1 = ball.x - ball.side/2;
    const ballX2 = ball.x + ball.side/2;
    const ballY1 = ball.y - ball.side/2;
    const ballY2 = ball.y + ball.side/2;

    //petlja koja ide po svim redcima i stupcima cigla
    for (let i = 0; i<BROJ_REDOVA; i++) {
        for (let j = 0; j<BROJ_STUPACA; j++) {
            if (brickField[i*BROJ_STUPACA + j] === true) { //za svaku zivu ciglu provjeravamo sudar

                //na temelju pozicije cigle u rasporedu petlje mozemo izracunati horizontalnu vrijednost njezine lijeve i desne strane i verzikalnu vrijednost njezine gornje i donje strane
                const brickX1 = 20 + j*(SIRINA_CIGLE + HORIZONTALNA_UDALJENOST_CIGLI);
                const brickX2 = brickX1 + SIRINA_CIGLE;
                const brickY1 = 80 + i*(VISINA_CIGLE + VERTIKALNA_UDALJENOST_CIGLI);
                const brickY2 = brickY1 + VISINA_CIGLE;
                //provjeramo je li lijeva strana loptice lijevo od desne strane cigle i je li desna strana loptice desno od lijeve strane cigle
                //-> ovo je istina samo u slucaju kad je loptica horizontalno u razini cigle
                //isto tako provjeravamo je li gornja strana loptice iznad donjeg ruba cigle i je li donja strana loptice ispod gornjeg ruba cigle 
                //-> ovo je istina samo u slucaju kad je loptica vertikalno u razini cigle
                //kombinacija ova 2 uvjeta znaci da je loptica u cigli, tj. dolazi do sudara
                if (ballX1 < brickX2 && ballX2 > brickX1 && ballY1 < brickY2 && ballY2 > brickY1){
                    bodovi +=1; // prilikom sudara bodovi se povecavaju za 1
                    brickField[i*BROJ_STUPACA + j] = false; // pozicija udarene cigle u listi brickField se stavlja na false jer cigla vise nije "ziva"

                    //provjera jesu li sve cigle unistene
                    if (brickField.every((value) => value === false)) {
                        igra.stop_win(); //poziva se funkcija za kraj igre s pobjedom
                        return; //igra zavrsava
                    }
                    //provjeravamo je li loptica udarila u rub cigle
                    //ideja je da prilikom udara u rub cigle, srediste loptice je udaljeno horizontalno/vertikalno od horizontalno/vertikalnog ruba prema van ili maksimalno za neko odstupanje prema unutra
                    //u slucaju da je i horizontalno i vertikalno, onda znamo da je bio udarac u rub i da trebamo povecati brzinu loptice 
                    const lijevo_desno = ball.x < brickX1 + ODSTUPANJE_ZA_POGODAK_LOPTICE_U_RUB_CIGLE || ball.x > brickX2 - ODSTUPANJE_ZA_POGODAK_LOPTICE_U_RUB_CIGLE;
                    const iznad_ispod = ball.y < brickY1 + ODSTUPANJE_ZA_POGODAK_LOPTICE_U_RUB_CIGLE || ball.y > brickY2 - ODSTUPANJE_ZA_POGODAK_LOPTICE_U_RUB_CIGLE;
                    if (iznad_ispod && lijevo_desno){ // udarac u rub -> povecavamo brzinu loptice
                        ball.speed_x = ball.speed_x*FAKTOR_UBRZANJA_LOPTICE;
                        ball.speed_y = ball.speed_y*FAKTOR_UBRZANJA_LOPTICE;
                    }
                    //zbog brzine gibanja loptice znamo da ako je doslo do prodora, tada ona strana na kojoj je prodor manji je strana na kojoj je loptica udarila ciglu
                    const deltaX = Math.min(brickX2 - ballX1, ballX2 - brickX1);//uzima se u obzir minimalan prodor loptice u ciglu horizontalno
                    const deltaY = Math.min(brickY2 - ballY1, ballY2 - brickY1); //uzima se u obzir minimalan prodor loptice u ciglu vertikalno
                    if (deltaX < deltaY){ // ako je manji prodor po horizontalnoj osi -> tada je loptica udarili lijevu ili desnu stranu cigle
                        ball.speed_x = -ball.speed_x; //mijenjano horizontalni smjer kretanja loptice 
                    } else {
                        ball.speed_y = -ball.speed_y; // mijenjamo vertikalni smjer kretanja loptice (ako je udarila gornju ili donju stranu cigle)
                    }

                }
            }
        }
    }   
}

//funkcija koja provjerava sudar loptice i palice
function checkCollisionWithPaddle(ball){
    //određujemo lijevi, desni, gornji i donji rub palice
    const palicaX1 = mojaPalica.x - mojaPalica.width/2;
    const palicaX2 = mojaPalica.x + mojaPalica.width/2;
    const palicaY1 = mojaPalica.y - mojaPalica.height/2;
    const palicaY2 = mojaPalica.y + mojaPalica.height/2;
    //određujemo lijevi, desni, gornji i donji rub loptice
    const ballX1 = ball.x - ball.side/2;
    const ballX2 = ball.x + ball.side/2;
    const ballY1 = ball.y - ball.side/2;
    const ballY2 = ball.y + ball.side/2;

    //provjeramo je li lijeva strana loptice lijevo od desne strance palice i je li desna strana loptice desno od lijeve strane palice 
    //-> ovo je istina samo u slucaju kad je loptica horizontalno u razini palici
    //isto tako provjeravamo je li gornja strana loptice iznad donjeg ruba palice i je li donja strana loptice ispod gornjeg ruba palice 
    //-> ovo je istina samo u slucaju kad je loptica vertikalno u razini palice
    //kombinacija ova 2 uvjeta znaci da je loptica u palici, tj. dolazi do sudara
    if (ballX1 < palicaX2 && ballX2 > palicaX1 && ballY1 < palicaY2 && ballY2 > palicaY1){
        //provjera za to da li je loptica udarila u rub palice 
        if (ball.x + ODSTUPANJE_ZA_POGODAK_LOPTICE_U_STRANU_PALICE < palicaX1 || ball.x - ODSTUPANJE_ZA_POGODAK_LOPTICE_U_STRANU_PALICE > palicaX2){
            ball.speed_x = -ball.speed_x; //ako je udarila onda samo mijenjamo horizontalni smjer kretanja loptice
            return;
        }
        ball.speed_y = -ball.speed_y; //pri sudaru se samo vertikalna brzina mnozi s -1
        ball.y = mojaPalica.y - mojaPalica.height/2 - ball.side/2; // ovo je dodano da se loptica sigurno "izbaci" van iz palice pri sudaru, da ne zapne u palici
    }
}

//funkcija za ponasanje palice
function palica(){
    this.width = 100; //sirina palice
    this.height = 20; // visina palice
    this.x = igra.canvas.width/2; //sredina palice se na pocetku igre iscrtava na polovici ekrana horizontalno
    this.y = igra.canvas.height - 100; //sredina palice se na pocetku igre (i ostatku jer se njezina visi ne mijenja) iscrtava 100px od donjeg ruba canvasa
    // varijable koje provjeravaju treba bi se palica micati lijevo/desno u sljedecem okviru
    this.left = false; 
    this.right = false;
    
    //funkcija koja se poziva za iscrtavanje palice u sljedecem okviru
    this.update = function(){
        ctx.save(); // spremanje trenutnih vrijednosti ctx na stog
        ctx.shadowColor = "gray";
        ctx.shadowBlur = 3;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = "white";
        ctx.translate(this.x, this.y); //ctx se pomice na sredinu pravokutnika
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);//iscrtava se pravokutnik oko nove sredine
        ctx.restore(); //ctx se vraća na originalo izvoriste canvasa
    }

    //funkcija koja se poziva za određivanje pozicije palice u sljedecem okviru
    this.newPoz = function(){
        //ako je pritisnuta lijeva tipka onda je brzina -x (palica se "mice" ulijevo na canvasu, odnosno njezin centar se mice)
        //slicno s desnom tipkom, a ako su obje pritisnute, onda je -x+x=0 tj. palica stoji
        if (this.left) {
            this.x -= BRZINA_PALICE;
        }
        if (this.right) {
            this.x += BRZINA_PALICE;
        }
        //provjera za slucaj da bi u sljedecem okviru palica izasla van iz rubove canvasa
        //u toj situaciji, centar palice se stavlja na udaljenost od polovice palice od lijevog odnosno desnog ruba
        if (this.x - this.width/2 < 0 ) this.x = this.width/2;
        if (this.x + this.width/2 > igra.canvas.width) this.x = igra.canvas.width - this.width/2;
    }
    //ideja iza ove implementacije određivanja kretanja palice je da u slucaju pritiska i tipke za micanje lijevo i tipke za micanje desno,
    //pa otpustanja jedne od njih, palica ce se micati u smjeru u kojem je preostala tipka jos pritisnuta
    //no javlja se problem ako igrac pritisne npr. "a", "d", i lijevu strelicu, tada jer ne raspoznajemo odkud je this.left bio postavljen
    //otpustanjem samo "a" ili lijeve strelice, neovisno sto je druga jos uvijek pritusnuta, this.left se postavlja na false

    //ovaj dio koda prati ako je stisnuta dolje tipka "a", "d", lijeva strelica ili desna strelica
    //u slucaju da je onda postavlja pripadajucu varijablu palice na true (lijeva strelica i "a" -> this.left, desna strelica i "d" -> this.right)
    document.addEventListener("keydown", e =>{
        if (e.key === "ArrowLeft" || e.key === "a") this.left = true;
        if (e.key === "ArrowRight" || e.key === "d") this.right = true;
    })
    //ovaj dio koda prati ako je otpustena tipka "a","d" ili lijeva ili desna strelica
    //u slucaju da jest postavlja odgovarajucu varijablu na false (lijeva strelica i "a" -> this.left, desna strelica i "d" -> this.right)
    document.addEventListener("keyup", e => {
        if (e.key === "ArrowLeft"  || e.key === "a"){
            this.left = false;
        }
        if (e.key === "ArrowRight" || e.key === "d"){
            this.right = false;
        }
    })
}

//funkcija za ponasanje loptice (loptica je kvadrat)
function loptica(){
    //koristimo Math.random da u 50% slucajeva dobijemo pozitivni, odnosno negativni, predznak horizontalnog pomaka loptice 
    const factor = Math.random() < 0.5 ? -1 : 1;
    this.speed_x = POCETNA_BRZINA_LOPTICE*factor; //this.speed_x oznacava pomak loptice u sljedecem okviru po horizontalnoj osi
    this.speed_y = -POCETNA_BRZINA_LOPTICE; //this.speed_y oznacava pomak loptice u sljedecem okviru po vertikalnoj osi
    this.side = 20; //loptica je kvadrat, pa je dovoljno definirati samo duljinu jedne njegove stranice za iscrtavanje
    this.x = igra.canvas.width/2; //pocetna pozicija loptice -> centrirana je horizontalno na canvasu
    // pocetna pozicija loptice -> vertikalno udaljena od ruba canvasa za 100px (to je vertikalni centar palice)
    // plus polovica visine palice i polovica visine loptice (tako da loptica zapocinje igru na sredini palice)
    this.y = igra.canvas.height - 100 - this.side/2 - mojaPalica.height/2;

    //funkcija koja iscrtava lopticu u sljedecem okviru
    this.update = function(){
        ctx.save(); // spremanje trenutnih vrijednosti ctx
        ctx.shadowColor = "gray";
        ctx.shadowBlur = 3;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
        ctx.fillStyle = "white";
        ctx.translate(this.x, this.y); // pomicanje ishodista trenutnog koordinatnog sustava na centar loptice
        ctx.fillRect(-this.side/2, -this.side/2, this.side, this.side); // iscrtavanje same loptice na temelju duljine njezine stranice
        ctx.restore(); // vracanje ishodista koordinatnog na pocetne vrijednosti 
    }

    //funkcija za određivanje pozicije loptice u sljedecem okviru
    this.newPoz = function(){
        //trenutnom sredistu loptice se dodaje pomak u horizontalnom i vertikalnom smjeru
        this.x += this.speed_x;
        this.y += this.speed_y;
        //ako bi s tim pomakom srediste loptice uvecano/umanjeno za polovicu njezine duljine izaslo van iz horizontalnih rubova canvasa tada se "simulira" odskok od ruba
        //tako da se smjer horizontalnog micanje pomnozi sa -1, tj ako se loptica prije micala ulijevo sad ce se micati udesno (a vertikalna putanja ostaje nepromijenjena)
        if (this.x - this.side/2<0 || this.x + this.side/2> igra.canvas.width){
            this.speed_x = -this.speed_x;
        }
        //slicno prijasnjem uvjetu, ako bi loptica udarila u gornji rub canvasa, tada se "simulira" odskok tako da se smjer vertikalnog micanja pomnozi sa -1
        if (this.y - this.side/2<0){
            this.speed_y = -this.speed_y;
        }
        //ako bi loptica prosla donji rub canvasa, to oznacava kraj igre, pa se poziva igra.stop()
        if (this.y + this.side/2 > igra.canvas.height){
            igra.stop();
        }
        //posebna funkcija za provjeru sudara loptice i cigle
        checkCollisionWithBrick(this);
        //posebna funkcija za provjeru sudara loptice i palice
        checkCollisionWithPaddle(this);
    }
}

//funkcija koja u svakom okviru igre određuje sto se iscrtava temeljeno na trenutnom stanju
function updateIgra() {
    //stanje 0 -> pise BREAKOUT na sredini ekrana
    if (stanje === 0){
        igra.clear(); //na pocetku ocisti sve sto je na canvasu
        drawGameStart();
    }
    //stanje 1 -> glavni loop igre -> igrac mice palicu i loptica razbija cigle
    if (stanje === 1){
        igra.clear(); //na pocetku ocisti sve sto je na canvasu
        drawBricks(); //nacrtaj preostale cigle
        drawScore(); //nacrtaj trenutni i maks rezultat
        mojaPalica.newPoz(); //odredu novu poziciju palice
        mojaPalica.update(); //nacrtaj novu poziciju palice
        mojaLoptica.newPoz(); //odredi novu poziciju loptice
        mojaLoptica.update(); //nacrtaj novu poziciju loptice
    }
    //stanje 2 -> GAME OVER
    if (stanje === 2){
        igra.clear();
        drawGameLose();
    }
    //stanje 3 -> YOU WIN
    if (stanje === 3){
        igra.clear();
        drawGameWin();
    }
}

//definiranje igre
const igra = {
    canvas : document.getElementById("myCanvas"), //dohvacamo canvas objekt koji vec postoji u htmlu
    //funkcija koja se poziva za inicijalizaciju igre
    start : function() {
        //postavljamo sirinu i visinu canvas objekta neovisno o vrijednosti u htmlu
        this.canvas.width = CANVAS_WIDTH;
        this.canvas.height = CANVAS_HEIGHT;

        this.context = ctx; //dohvacamo globalni context

        this.interval = setInterval(updateIgra, 10); //postavljamo interval igre na 10, tj svakih 10 milisekundi se poziva funkcija updateIgra
    },
    //funkcija koja se poziva za kraj igre
    stop : function() {
        saveBestScore(); //provjera treba li se najbolji rezultat updateati
        clearInterval(this.interval); //cisti se interval,ali ce se ostatak updateIgre nakon if (stanje === 1) jos izvrsiti do kraja
        stanje = 2; // postavljamo stanje na 2 da zadnji poziv updateIgre zna da je zavrsila
    },
    stop_win : function() {
        saveBestScore(); //provjera treba li se najbolji rezultat updateati
        clearInterval(this.interval); //cisti se interval ali ce se ostatak updateIgre nakon if (stanje === 1) jos izvrsiti do kraja
        stanje = 3; // postavljamo stanje na 3 da zadnji poziv updateIgre zna da je zavrsila
    },
    //funkciaj za brisanje canvasa koji je nastao u igri
    clear : function() {
        this.context.clearRect(0,0, this.canvas.width, this.canvas.height);
    }
}

//globalna definicija varijabli koje ce postati loptice i palica
let mojaPalica;
let mojaLoptica;

//funkcija koja se poziva za pocetak igre, stvara objekt palice, loptice i poziva start igre
function startIgra() {
    mojaPalica = new palica();
    mojaLoptica = new loptica();
    igra.start();
}

//prilikom pritiska tipke "space" ako se nalazimo u uvodnom ekranu, prebacujemo se u stanje igra = 1
document.addEventListener("keydown", e => {
    if (e.code === "Space") {
        if (stanje === 0) stanje = 1;
    }
});