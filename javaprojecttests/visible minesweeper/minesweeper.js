var a = 1;
var audioCtx = new(window.AudioContext || window.webkitAudioContext)();
let board = [];
let mines = [];
window.onload = function () {

    const canvas = document.getElementById("cav");
    const ctx = canvas.getContext("2d");
    var mouseY = -1000;
    var mouseX = -1000;
    var clicked = false;
    var pressed = false;

    let grid = {
        width: 10,
        height: 10,
        mines: 10,
        flagsplaced: 0,
        time: 0,
        timenow: new Date(),
        firstclick: true,
        stat: "starting",
    }
    board = Array.from({ length: grid.height }, () => Array(grid.width).fill("-1"));

    window.addEventListener("mouseup", (event) => {
        clicked = true;
        pressed = false;
    });
    window.addEventListener("mousedown", (event) => {
        pressed = true;
    });
    window.addEventListener("mousemove", (event) => {
        mouseX = event.clientX;
        mouseY = event.clientY;
    });
    var keys = [];
    window.addEventListener("keydown", (event) => {
        keys[event.key] = true;
    });
    window.addEventListener("keyup", (event) => {
        keys[event.key] = false;
    });
    //example:
    //if(keys["ArrowUp"]) camera.y += 10;
    //if(keys["ArrowDown"]) camera.y -= 10;
    //if(keys["ArrowLeft"]) camera.x += 10;
    //if(keys["ArrowRight"]) camera.x -= 10;
    //if(keys["e"]) zoom *= 1.1;
    //if(keys["q"]) zoom *= 1.1;
    const fitText_measurer = document.createElement("canvas").getContext("2d");
    function fitText(btn, text){
        btn.textContent = text;
        const cs = getComputedStyle(btn);
        const w = btn.clientWidth  - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        const h = btn.clientHeight - parseFloat(cs.paddingTop)  - parseFloat(cs.paddingBottom);
        fitText_measurer.font = `${cs.fontWeight} 100px ${cs.fontFamily}`;
        const widthAt100 = fitText_measurer.measureText(text).width;
        const size = Math.min(h, (w / widthAt100) * 100);
        btn.style.fontSize = size + "px";
    }

    //Okay, the actual hard part of this, getting the probability that a mine is there
    //Probably like a tree, try every possibility near every number, and if there's a choice, keep going with both
    //If a mine can't be placed there, add one to the "can't", else add one to the "can"
    // ^^^ these will only count if that branch works
    function cellColor(bt, num){
        if(String(num) == "F") return bt.style.color = "rgb(149, 0, 0)";
        if(String(num) == "-1") return bt.style.color = "rgb(120, 120, 120)";
        if(String(num) == "0") return bt.style.color = "rgb(111, 111, 111)";
        if(String(num) == "1") return bt.style.color = "rgb(41, 70, 162)";
        if(String(num) == "2") return bt.style.color = "rgb(41, 162, 57)";
        if(String(num) == "3") return bt.style.color = "rgb(186, 174, 38)";
        if(String(num) == "4") return bt.style.color = "rgb(159, 85, 20)";
        if(String(num) == "5") return bt.style.color = "rgb(162, 41, 41)";
        if(String(num) == "6") return bt.style.color = "rgb(41, 43, 162)";
        if(String(num) == "7") return bt.style.color = "rgb(162, 41, 120)";
        if(String(num) == "8") return bt.style.color = "rgb(120, 41, 162)";
        else {bt.style.color = "rgb(0, 0, 0)"; bt.style.backgroundColor = "rgb(255, 44, 44)"; bt.style.borderColor = "rgb(255, 44, 44)";}
    }

    function CheckForWin(){
        for(var y = 0; y < grid.height; y++){
            for(var x = 0; x < grid.width; x++){
                if(board[y][x] == "-1" || board[y][x] == "F") {
                    let check = false;
                    for(var i = 0; i < mines.length; i++){
                        if(mines[i][0] == x && mines[i][1] == y){
                            check = true;
                            break;
                        }
                    }
                    if(!check) return;
                }
            }
        }
        grid.stat = "won";
    }

    //makes mines and redraws the board
    function resetBoard(X=-1000, Y=-1000) {

        grid.flagsplaced = 0;
        grid.time = 0;
        var info = document.getElementById("info");
        info.children[0].innerHTML = `${grid.width}x${grid.height} ${grid.mines} mines`;
        info.children[1].children[0].innerHTML = `${grid.time} * ${grid.mines-grid.flagsplaced}`;

        mines = [];
        board = Array.from({ length: grid.height }, () => Array(grid.width).fill("-1"));
        for(var i = 0; i < Math.min(grid.mines,grid.width*grid.height/2); i++){
            let x = -1, y = -1;
            for(var j = 0; j < 100; j++){
                x = Math.floor(Math.random()*grid.width);
                y = Math.floor(Math.random()*grid.height);
                var ok = true;
                if( Math.sqrt( (x-X)**2 + (y-Y)**2 ) < 3 ) {continue;}
                for(var k = 0; k < mines.length; k++){
                    if(mines[k][0] == x && mines[k][1] == y){
                        ok = false;
                        break;
                    }
                }
                if(ok) break;
            }
            if(x != -1) mines.push([x, y]);
        }
    }
    function look_for_mines(x, y){
        let num = 0;
        for(var dx = x-1; dx < x+2; dx++){
            for(var dy = y-1; dy < y+2; dy++){
                if(dx < 0 || dx >= grid.width || dy < 0 || dy >= grid.height) continue;
                for(var j = 0; j < mines.length; j++){
                if(mines[j][0] == dx && mines[j][1] == dy) {num++; break;}
                }
            }
        }
        return num;
    }
    function look_for_flags(x, y){
        let num = 0;
        for(var dx = x-1; dx < x+2; dx++){
            for(var dy = y-1; dy < y+2; dy++){
                if(dx < 0 || dx >= grid.width || dy < 0 || dy >= grid.height) continue;
                if(board[dy][dx] == "F") {num++; continue;}
            }
        }
        console.log(num);
        return num;
    }
    function cellClicked(x, y, flag=false){
        var id_grid = document.getElementById("grid");
        var cell = id_grid.children[x].children[y];
        if(grid.stat == "starting"){
            grid.stat = "playing";
        }
        if(keys['Shift']) flag = true;
        //not a flag
        if(!flag){
            if(grid.stat == "died" || grid.stat == "won") return;
            if(grid.firstclick){
                //redraw EVERYTHING we know where to avoid
                resetBoard(x, y);
                createGrid();
                grid.firstclick = false;
            }
            if(board[y][x] == "F") return;
            let ITSAMINE = false;
            for(var j = 0; j < mines.length; j++){
                if(mines[j][0] == x && mines[j][1] == y) {ITSAMINE = true; break;}
            }
            if(ITSAMINE){
                //ggs
                grid.stat = "died";
                for(var j = 0; j < mines.length; j++){
                    board[mines[j][1]][mines[j][0]] = 9;
                    board[mines[j][1]][mines[j][0]] = "9";
                    var Cell = id_grid.children[mines[j][0]].children[mines[j][1]];
                    Cell.innerHTML = "*";
                    cellColor(Cell, Cell.innerHTML);
                    fitText(Cell, Cell.innerHTML);
                }
                return;
            }

            //if it's a number then look at the surrounding flags.. if it's the number then show neighbors
            if(typeof board[y][x] == "number" && board[y][x] > 0 && board[y][x] < 9){
                let amount = look_for_flags(x, y);
                if(amount == board[y][x]){
                    for(var dx = x-1; dx < x+2; dx++){
                        for(var dy = y-1; dy < y+2; dy++){
                            if(dx < 0 || dx >= grid.width || dy < 0 || dy >= grid.height || (dx == x && dy == y)) continue;
                            if(board[dy][dx] != "-1") {continue;}
                            cellClicked(dx, dy);
                        }
                    }
                }
                CheckForWin();
                return;
            }

            //if it's nothing, check
            var amount = look_for_mines(x, y);
            
            cell.innerHTML = amount;
            board[y][x] = amount;
            cellColor(cell, cell.innerHTML);
            fitText(cell, cell.innerHTML);

            //if it's a zero, SPREAD
            if(amount == '0'){
                for(var dx = x-1; dx < x+2; dx++){
                    for(var dy = y-1; dy < y+2; dy++){
                        if(dx < 0 || dx >= grid.width || dy < 0 || dy >= grid.height) continue;
                        if(id_grid.children[dx].children[dy].innerHTML == "-1") cellClicked(dx, dy);
                    }
                }
            }
        } else {
            if(grid.stat == "died" || grid.stat == "won"){
                grid.stat = "starting";
                grid.firstclick = true;
                resetBoard();
                createGrid();
                return;
            }

            var info = document.getElementById("info");
            //a flag
            if(String(board[y][x]) == "-1"){
                grid.flagsplaced++;
                board[y][x] = "F";
                cell.innerHTML = "F";
                cellColor(cell, cell.innerHTML);
                fitText(cell, cell.innerHTML);
            }
            else if(String(board[y][x]) == "F"){
                grid.flagsplaced--;
                board[y][x] = "-1";
                cell.innerHTML = "-1";
                cellColor(cell, cell.innerHTML);
                fitText(cell, cell.innerHTML);
            }
            info.children[1].children[0].innerHTML = `${grid.time} * ${grid.mines-grid.flagsplaced}`;
        }
        CheckForWin();
    }

    
    function createGrid() {
        var id_grid = document.getElementById("grid");
        id_grid.replaceChildren();
        for(let i = 0; i < grid.width; i++){
            var rows = document.createElement("div");
            rows.className = "column";
            id_grid.append(rows);
            for(let j = 0; j < grid.height; j++){
                var bt = document.createElement("button");
                bt.className = "button";
                bt.addEventListener("click", () => cellClicked(i, j));
                bt.addEventListener("contextmenu", (event) => {
                    event.preventDefault();
                    cellClicked(i, j, true);
                });
                rows.append(bt);
                bt.innerHTML = board[j][i];
                cellColor(bt, bt.innerHTML);
                fitText(bt, bt.innerHTML);
            }
        }
    }

    createGrid();

    function msToTime(ms){
        let millis = String(Math.round((ms%1000)/10)).length == 1 ? "0" + Math.round((ms%1000)/10) : Math.round((ms%1000)/10);
        let secs = String(Math.floor(ms/1000)%60).length == 1 ? "0" + Math.floor(ms/1000)%60 : Math.floor(ms/1000)%60;
        let mins = String(Math.floor(ms/60000)).length == 1 ? "0" + Math.floor(ms/60000) : Math.floor(ms/60000);
        return mins + ":" + secs + "." + millis;
    }
    
    var info = document.getElementById("info");
    function update() {
        canvas.width != window.innerWidth ? canvas.width = window.innerWidth : false;
        canvas.height != window.innerHeight ? canvas.height = window.innerHeight : false;

        if(grid.stat == "starting"){
            grid.timenow = new Date();
        }
        if(grid.stat == "playing"){
        grid.time = new Date() - grid.timenow;
        }
        info.children[1].children[0].innerHTML = `${msToTime(grid.time)} * ${grid.mines-grid.flagsplaced}`;
        //bg
        ctx.fillStyle = "rgb(100, 100, 100)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        //mouse
        // ctx.fillStyle = "rgb(200, 10, 10)"
        // ctx.beginPath();
        // ctx.arc(mouseX, mouseY, 5, 0, Math.PI*2);
        // ctx.fill();

        requestAnimationFrame(update);
        clicked = false;
    }

    // start boi
    update();
};
// To start server, do "http-server" in .vscode terminal then open http://127.0.0.1:8080/main.html in browser