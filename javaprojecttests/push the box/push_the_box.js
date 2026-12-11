var a = 1;
var audioCtx = new(window.AudioContext || window.webkitAudioContext)();

window.onload = function () {

    const canvas = document.getElementById("cav");
    const ctx = canvas.getContext("2d");
    var mouseY = -1000;
    var mouseX = -1000;
    var clicked = false;
    var pressed = false;
    var keydown = false;
    var pkeydown = false;
    var keydowns = 0;
    let box = 4;

    var stats = {
        round: 1,
        borderlimit: 4,
        boxesleft: 0,
        viewing:"game",
        seed: 0, // the random seed which is given to the placeblocks() function
    }
    var player = [0,0];
    var pstats = {
        acceptinput: true,
        movedelay: 200,
        o_movedelay: 200,
        p_movedelay: 50,
    };
    //id, amountotplace, amountofmoneygiven
    var Pblock = [
        ["block",1,1]
    ]
    var block = [];
    var center = [
        [-1,-1],
        [-1,0],
        [-1,1],
        [0,-1],
        [0,0],
        [0,1],
        [1,-1],
        [1,0],
        [1,1]
    ]
    var camera = {
        x:0,
        y:0,
        zoom:50,
    };

    //checks the position at the spot and returns what it gets
    //2 = a box
    //3 = a center
    //4 = a wall
    //5 = a player
    //False = nothing is there, free
    function PositionAvalibility(x, y){
        for(var i = 0; i < block.length; i++){
            if(block[i][1] == x && block[i][2] == y){
                if(block[i][0] == "box"){
                return 2;
                }
                if(block[i][0] == "wall"){
                return 4;
                }
            }
        }
        for(var i = 0; i < center.length; i++){
            if(center[i][0] == x && center[i][1] == y){
                return 3;
            }
        }
        if(player[0] == x && player[1] == y){
            return 5;
        }
        return false;
    }

    // When the simulation starts, this is run to place all the blocks
    function placeblocks(){
        const random = setrandom(stats.seed);
        //make the boxes, all on free spaces
        stats.boxesleft = 0;
        for(var i = 0; i < Pblock.length; i++){
            let type = Pblock[i][0];
            if(type == "block"){
                for(var J = 0; J < Pblock[i][1]; J++){
                    stats.boxesleft++;
                    let x = "no";
                    let y = "no";
                    let cantplace = false;
                    for(var j = 0; j < 10; j++){
                    x = Math.round(random()*6-3);
                    y = Math.round(random()*6-3);
                    let f = false;
                    for(var k = 0; k < center.length; k++){
                        if(PositionAvalibility(x, y)){
                            f = true;
                            break;
                        }
                    }
                    if(!f) {cantplace = true; break;}
                    }
                    if(cantplace) block.push(["box",x,y]); // if it can't place it anywhere, don't place it
                }
            }
            if(type == "wall"){
                for(var J = 0; J < Pblock[i][1]; J++){
                    let x = "no";
                    let y = "no";
                    let cantplace = false;
                    for(var j = 0; j < 10; j++){
                    x = Math.round(random()*8-4);
                    y = Math.round(random()*8-4);
                    let f = false;
                    for(var k = 0; k < center.length; k++){
                        if(PositionAvalibility(x, y)){
                            f = true;
                            break;
                        }
                    }
                    if(!f) {cantplace = true; break;}
                    }
                    if(cantplace) block.push(["wall",x,y]); // if it can't place it anywhere, don't place it
                }
            }
        }
        //update UI
        update_UI();
    }
    placeblocks();

    // When the simulation starts, this is run to place the border (made of walls)
    function placewalls(w){
        for(var i = -w; i <= w-1; i++){
            block.push(["wall",i,w]);
            block.push(["wall",i+1,-w]);
            block.push(["wall",w,i+1]);
            block.push(["wall",-w,i]);
        }
    }
    placewalls(5);
    //move if possible
    function Move(x, y, dx, dy, id="p"){
        // -- id is who called this function
        //p = player
        //b = box
        if(id == "p"){
            //check if there is anything there
            let PA = PositionAvalibility(x+dx, y+dy);
            // If it's free or a center, move
            if(!PA || PA == 3){
                // move the player
                player = [x+dx, y+dy];
                return true;
            }
            // If it's a box, see if it can move
            if(PA == 2){
                if(Move(x+dx, y+dy, dx, dy, "b")){
                    // move the player
                    player = [x+dx, y+dy];
                    return true;
                }
            }
            // Else, it can't move
            return false;
        }
        if(id == "b"){
            //check if there is anything there
            let PA = PositionAvalibility(x+dx, y+dy);
            // If it's free, move
            if(!PA){
                // move the box
                moveBlock(x, y, dx, dy);
                return true;
            }
            // If it's a center, kill
            if(PA == 3){
                // kill the box
                killBlock(x, y);
                return true;
            }
            // If it's a box, see if it can move
            if(PA == 2){
                if(Move(x+dx, y+dy, dx, dy, "b")){
                    // move the box
                    moveBlock(x, y, dx, dy);
                    return true;
                }
            }
            // Else, it can't move
            return false;
        }
    }
    //Move a box at pos (x, y) by (dx, dy)
    function moveBlock(x, y, dx, dy){
        for(var i = 0; i < block.length; i++){
            if(block[i][1] == x && block[i][2] == y){
                block[i][1] += dx;
                block[i][2] += dy;
                return true;
            }
        }
        return false;
    }
    function killBlock(x, y){
        stats.boxesleft--;
        update_UI();
        for(var i = 0; i < block.length; i++){
            if(block[i][1] == x && block[i][2] == y){
                block.splice(i, 1);
                return true;
            }
        }
        return false;
    }

    function update_UI(){
        var round = document.getElementById("round");
        round.innerHTML = `SIMULATION ${BintToWord(BigInt(stats.round)).toUpperCase()}`;
        var boxesleft = document.getElementById("boxesleft");
        boxesleft.innerHTML = `Boxes left: ${addcommas(stats.boxesleft)}`;
    }
    update_UI();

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
        if(!keys[event.key]) keydowns++;
        keys[event.key] = true;
        keydown = event.key;
    });
    window.addEventListener("keyup", (event) => {
        if(keys[event.key]) keydowns--;
        keys[event.key] = false;
        if(keydown == event.key) {keydown = false; pkeydown=false;}
    });
    //example:
    //if(keys["ArrowUp"]) camera.y += 10;
    //if(keys["ArrowDown"]) camera.y -= 10;
    //if(keys["ArrowLeft"]) camera.x += 10;
    //if(keys["ArrowRight"]) camera.x -= 10;
    //if(keys["e"]) zoom *= 1.1;
    //if(keys["q"]) zoom *= 1.1;

    function roundedRect(cctx, fillStyle, q = {x:0, y:0, h:0, w:0, r:0}, centered=false){
        if(centered){
        q.x -= q.w/2;
        q.y -= q.h/2;
        }
        // Makes a rounded rectangle at the given position
        // r = 1 means 1 radius on each edge
        cctx.fillStyle = fillStyle;
        cctx.fillRect(q.x+q.r, q.y, q.w-q.r*2, q.h);
        cctx.fillRect(q.x, q.y+q.r, q.w, q.h-q.r*2);

        if(q.r > 0){
            cctx.beginPath();
            cctx.arc(q.x+q.r, q.y+q.r, q.r-0.5, 0, Math.PI*2);
            cctx.fill();
            cctx.beginPath();
            cctx.arc(q.x+q.w-q.r, q.y+q.r, q.r-0.5, 0, Math.PI*2);
            cctx.fill();
            cctx.beginPath();
            cctx.arc(q.x+q.r, q.y+q.h-q.r, q.r-0.5, 0, Math.PI*2);
            cctx.fill();
            cctx.beginPath();
            cctx.arc(q.x+q.w-q.r, q.y+q.h-q.r, q.r-0.5, 0, Math.PI*2);
            cctx.fill();
        }
    }
    
    function update() {
        canvas.width != window.innerWidth ? canvas.width = window.innerWidth : false;
        canvas.height != window.innerHeight ? canvas.height = window.innerHeight : false;

        //move
        if(pstats.acceptinput && (keydown == "ArrowUp" || keydown == "ArrowDown" || keydown == "ArrowLeft" || keydown == "ArrowRight")){
            if(keydown == "ArrowUp") Move(player[0], player[1], 0, -1);
            if(keydown == "ArrowDown") Move(player[0], player[1], 0, 1);
            if(keydown == "ArrowLeft") Move(player[0], player[1], -1, 0);
            if(keydown == "ArrowRight") Move(player[0], player[1], 1, 0);
            pstats.acceptinput = false;
            // Key changed mid-hold
            if(pkeydown != keydown){
                pkeydown = keydown;
                pstats.movedelay = pstats.o_movedelay;
            }
            setTimeout(() => {
                pstats.acceptinput = true;
                pstats.movedelay = pstats.p_movedelay;
            }, pstats.movedelay);
        }

        if(Math.abs(player[0]) > box || Math.abs(player[1]) > box){
        camera.x = camera.x + (-player[0] - camera.x)*0.1;
        camera.y = camera.y + (-player[1] - camera.y)*0.1;
        } else {
            camera.x = camera.x + (-0 - camera.x)*0.1;
            camera.y = camera.y + (-0 - camera.y)*0.1;
        }
        //bg
        ctx.fillStyle = "rgb(0, 0, 0)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        //mouse
        // ctx.fillStyle = "rgb(200, 10, 10)"
        // ctx.beginPath();
        // ctx.arc(mouseX, mouseY, 5, 0, Math.PI*2);
        // ctx.fill();

        //render grid
        for(var i = -box; i < box+1; i++){
            for(var j = -box; j < box+1; j++){

                // i = width, j = height
                // camera offsets grid
                let p = {x:i-Math.round(camera.x), y:j-Math.round(camera.y)};

                let fillStyle = "rgb(14, 14, 14)";
                if(Math.abs(p.x) < box+1 && Math.abs(p.y) < box+1) fillStyle = "rgb(22, 22, 22)";
                if(p.x > -2 && p.x < 2 && p.y > -2 && p.y < 2) fillStyle = "rgb(130, 228, 108)";
                if(p.x == player[0] && p.y == player[1]) fillStyle = "rgb(42, 116, 172)";
                
                roundedRect(ctx, fillStyle, 
                    {
                        x: p.x*camera.zoom + canvas.width/2 + (camera.x*camera.zoom),
                        y: p.y*camera.zoom + canvas.height/2 + (camera.y*camera.zoom),
                        h: camera.zoom*0.85,
                        w: camera.zoom*0.85,
                        r: 5,
                    },
                    centered=true
                );
            }
        }

        //render blocks
        for(var i = 0; i < block.length; i++){
            //["id",x,y]
            // i = width, j = height
            // camera offsets grid
            let X = block[i][1]; let Y = block[i][2];

            let p = {x:X, y:Y};
            if(Math.abs(Math.round(-camera.x) - X) > box || Math.abs(Math.round(-camera.y) - Y) > box) continue;

            let fillStyle = "rgb(175, 97, 97)";
            if(block[i][0] == "wall"){
                fillStyle = "rgb(124, 124, 124)";
            }
            roundedRect(ctx, fillStyle, 
                {
                    x: p.x*camera.zoom + canvas.width/2 + (camera.x*camera.zoom),
                    y: p.y*camera.zoom + canvas.height/2 + (camera.y*camera.zoom),
                    h: camera.zoom*0.85,
                    w: camera.zoom*0.85,
                    r: 5,
                },
                centered=true
            );
        }

        requestAnimationFrame(update);
        clicked = false;
    }

    // start boi
    update();
};
// To start server, do "http-server" in .vscode terminal then open http://127.0.0.1:8080/main.html in browser