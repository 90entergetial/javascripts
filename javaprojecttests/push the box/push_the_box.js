var a = 1;
var audioCtx = new(window.AudioContext || window.webkitAudioContext)();

window.onload = function () {

    const canvas = document.getElementById("cav");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    var mouseY = -1000;
    var mouseX = -1000;
    var clicked = false;
    var pressed = false;
    var keydown = false;
    var pkeydown = false;
    var keydowns = 0;

    var stats = {
        render_distance: 8, // 4
        round: 0,
        borderlimit: 8, // 5
        boxesleft: 0,
        viewing:"go to game",
        seed: Math.floor(Math.random() * 4294967296), // the random seed which is given to the placeblocks() function
        round_moves: 0,
        round_money: 0,
        moves: 0,
        money: 0,
        pstats: {
            acceptinput: true,
            movedelay: 200,
            o_movedelay: 200,
            p_movedelay: 50,
        }
    }
    var player = [0,0];
    //id, amountotplace, amountofmoneygiven
    var Pblock = [
        ["box",10,1],
        ["ibox",5,1],
        ["bbox",5,1],
        ["gbox",3,1],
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
    //2 = a  box
    //3 = a  center
    //4 = a  wall
    //5 = a  player
    //6 = a  ibox
    //7 = a  bbox
    //8 = a  gbox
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
                if(block[i][0] == "ibox"){
                return 6;
                }
                if(block[i][0] == "bbox"){
                return 7;
                }
                if(block[i][0] == "gbox"){
                return 8;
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

    function SFXnote(type){
        if(type == "player.move") return playNote([200, 300], 0.8, 0, 0, 100);
        if(type == "player.push") return playNote("320+200*(-1)**x", 0.2, 0, 0, 100);
        if(type == "player.move.fail") return playNote("160+100*(-1)**x", 0.2, 0, 0, 100);
        if(type == "game.start") {
            playNote(330, 0.2, 0, 0, 1000);
            playNote(330 * ((2 ** (4)) ** (1/12)), 0.2, 0, 0, 1000);
            playNote(330 * ((2 ** (7)) ** (1/12)), 0.2, 0, 0, 1000);
        }
    }

    // When the simulation starts, this is run to place all the blocks
    function placeblocks(){
        const random = setrandom(stats.seed);
        //make the boxes, all on free spaces
        stats.boxesleft = 0;
        for(var i = 0; i < Pblock.length; i++){
            let type = Pblock[i][0];
            if(type == "box"){
                for(var J = 0; J < Pblock[i][1]; J++){
                    stats.boxesleft++;
                    let x = "no";
                    let y = "no";
                    let cantplace = false;
                    for(var j = 0; j < 10; j++){
                    x = Math.round((random()*2-1)*(stats.borderlimit-2));
                    y = Math.round((random()*2-1)*(stats.borderlimit-2));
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
            if(type == "ibox"){
                for(var J = 0; J < Pblock[i][1]; J++){
                    stats.boxesleft++;
                    let x = "no";
                    let y = "no";
                    let cantplace = false;
                    for(var j = 0; j < 10; j++){
                    x = Math.round((random()*2-1)*(stats.borderlimit-1));
                    y = Math.round((random()*2-1)*(stats.borderlimit-1));
                    let f = false;
                    for(var k = 0; k < center.length; k++){
                        if(PositionAvalibility(x, y)){
                            f = true;
                            break;
                        }
                    }
                    if(!f) {cantplace = true; break;}
                    }
                    if(cantplace) block.push(["ibox",x,y]); // if it can't place it anywhere, don't place it
                }
            }
            if(type == "bbox"){
                for(var J = 0; J < Pblock[i][1]; J++){
                    stats.boxesleft++;
                    let x = "no";
                    let y = "no";
                    let cantplace = false;
                    for(var j = 0; j < 10; j++){
                    x = Math.round((random()*2-1)*(stats.borderlimit-3));
                    y = Math.round((random()*2-1)*(stats.borderlimit-3));
                    let f = false;
                    for(var k = 0; k < center.length; k++){
                        if(PositionAvalibility(x, y)){
                            f = true;
                            break;
                        }
                    }
                    if(!f) {cantplace = true; break;}
                    }
                    if(cantplace) block.push(["bbox",x,y]); // if it can't place it anywhere, don't place it
                }
            }
            if(type == "gbox"){
                for(var J = 0; J < Pblock[i][1]; J++){
                    stats.boxesleft++;
                    let x = "no";
                    let y = "no";
                    let cantplace = false;
                    for(var j = 0; j < 10; j++){
                    x = Math.round((random()*2-1)*(stats.borderlimit-4));
                    y = Math.round((random()*2-1)*(stats.borderlimit-4));
                    let f = false;
                    for(var k = 0; k < center.length; k++){
                        if(PositionAvalibility(x, y)){
                            f = true;
                            break;
                        }
                    }
                    if(!f) {cantplace = true; break;}
                    }
                    if(cantplace) block.push(["gbox",x,y]); // if it can't place it anywhere, don't place it
                }
            }
            if(type == "wall"){
                for(var J = 0; J < Pblock[i][1]; J++){
                    let x = "no";
                    let y = "no";
                    let cantplace = false;
                    for(var j = 0; j < 10; j++){
                    x = Math.round((random()*2-1)*(stats.borderlimit-1));
                    y = Math.round((random()*2-1)*(stats.borderlimit-1));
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

    // When the simulation starts, this is run to place the border (made of walls)
    function placewalls(w){
        for(var i = -w; i <= w-1; i++){
            block.push(["wall",i,w]);
            block.push(["wall",i+1,-w]);
            block.push(["wall",w,i+1]);
            block.push(["wall",-w,i]);
        }
    }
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
                stats.round_moves++;
                stats.moves++;
                update_UI();
                //playNote("320+200*(-1)**x", 0.3, 0, 0, 100);
                SFXnote("player.move")
                return true;
            }
            // If it's a box, see if it can move
            if(PA == 2){
                if(Move(x+dx, y+dy, dx, dy, "b")){
                    // move the player
                    player = [x+dx, y+dy];
                    stats.round_moves++;
                    stats.moves++;
                    update_UI();
                    SFXnote("player.push")
                    return true;
                }
            }
            // If it's an ibox, move
            if(PA == 6){
                if(Move(x+dx, y+dy, dx, dy, "ib")){
                    // move the player
                    player = [x+dx, y+dy];
                    stats.round_moves++;
                    stats.moves++;
                    update_UI();
                    SFXnote("player.push")
                    return true;
                }
            }
            SFXnote("player.move.fail")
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
                killBlock(x, y, success=true);
                return true;
            }
            // If it's a ibox, swap positions with it
            if(PA == 6){
                swapBlock(x, y, x+dx, y+dy);
                return false;
            }
            // If it's a box, see if it can move
            if(PA == 2){
                if(Move(x+dx, y+dy, dx, dy, "b")){
                    // move the box
                    moveBlock(x, y, dx, dy);
                    return true;
                }
            }
            // It it's a bbox, see if it can move
            if(PA == 7){
                if(Move(x+dx, y+dy, dx, dy, "bb")){
                    // move the box
                    moveBlock(x, y, dx, dy);
                    return true;
                }
            }
            // Else, it can't move
            return false;
        }
        if(id == "ib"){
            //inverse dx and dy
            dx = -dx;
            dy = -dy;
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
                killBlock(x, y, success=true);
                return true;
            }
            // If it's a player, move
            if(PA == 5){
                moveBlock(x, y, dx, dy);
                return true;
            }
            // Else, it can't move
            return false;
        }
        if(id == "bb"){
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
                killBlock(x, y, success=true);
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
            // If it's a ibox, swap positions with it
            if(PA == 6){
                swapBlock(x, y, x+dx, y+dy);
                return false;
            }
            // It it's a bbox, see if it can move
            if(PA == 7){
                if(Move(x+dx, y+dy, dx, dy, "bb")){
                    // move the box
                    moveBlock(x, y, dx, dy);
                    return true;
                }
            }
            // It it's a gbox, see if it can move
            if(PA == 8){
                if(Move(x+dx, y+dy, dx, dy, "gb")){
                    // move the box
                    moveBlock(x, y, dx, dy);
                    return true;
                }
            }
            // Else, it can't move
            return false;
        }
        if(id == "gb"){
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
                killBlock(x, y, success=true);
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
            // If it's a ibox, swap positions with it
            if(PA == 6){
                swapBlock(x, y, x+dx, y+dy);
                return false;
            }
            // It it's a bbox, see if it can move
            if(PA == 7){
                if(Move(x+dx, y+dy, dx, dy, "bb")){
                    // move the box
                    moveBlock(x, y, dx, dy);
                    return true;
                }
            }
            // It it's a gbox, see if it can move
            if(PA == 8){
                if(Move(x+dx, y+dy, dx, dy, "gb")){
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
    //Swap boxes at pos (x1, y1) and (x2, y2)
    function swapBlock(x1, y1, x2, y2){
        let block1 = "aaaa";
        let block2 = "aaaa";
        for(var i = 0; i < block.length; i++){
            if(block[i][1] == x1 && block[i][2] == y1){
                block1 = i;
                if(block2 != "aaaa") break;
            }
            if(block[i][1] == x2 && block[i][2] == y2){
                block2 = i;
                if(block1 != "aaaa") break
            }
        }
        if(block1 == "aaaa" || block2 == "aaaa") return false;
        //swap boxes
        const b = [block[block1][0], block[block1][1], block[block1][2]];
        block[block1][1] = block[block2][1];
        block[block1][2] = block[block2][2];
        block[block2][1] = b[1];
        block[block2][2] = b[2];
        console.log("a");
        return false;
    }
    function killBlock(x, y, success=false){
        for(var i = 0; i < block.length; i++){
            if(block[i][1] == x && block[i][2] == y){
                stats.boxesleft--;
                if(stats.boxesleft == 0 && stats.viewing == "game") stats.viewing = "game done";
                if(success) {
                    let id = block[i][0];//find the ID and then get the money it gives
                    for(var j = 0; j < Pblock.length; j++){
                        if(id == Pblock[j][0]){
                            stats.money += Pblock[j][2];
                            stats.round_money += Pblock[j][2];
                            break;
                        }
                    }
                }
                block.splice(i, 1);
                update_UI();
                return true;
            }
        }
        return false;
    }

    //restarts the game.
    function RESTART_GAME(){
        stats.round++;
        player = [0,0];
        //reset round moves and money
        stats.round_money = 0;
        stats.round_moves = 0;

        //get a new seed
        stats.seed = Math.floor(Math.random() * 4294967296);

        block = [];
        //re-put all the blocks
        placeblocks();
        //and the walls
        placewalls(stats.borderlimit);
        update_UI();
    }
    function update_UI(){
        //UI main stats
        var round = document.getElementById("round");//
        round.innerHTML = `SIMULATION ${BintToWord(BigInt(stats.round)).toUpperCase()}`;
        var boxesleft = document.getElementById("boxesleft");//
        boxesleft.innerHTML = `Boxes left: ${addcommas(stats.boxesleft)}`;
        var boxesleft = document.getElementById("moves");//
        boxesleft.innerHTML = `Moves: ${addcommas(stats.round_moves)}`;
        var boxesleft = document.getElementById("moves");//
        boxesleft.innerHTML = `Moves: ${addcommas(stats.round_moves)}`;
        var boxesleft = document.getElementById("money");//
        stats.round_money == 0 ? boxesleft.innerHTML = `Money: $${addcommas(stats.money)}` : boxesleft.innerHTML = `Money: $${addcommas(stats.money)} (+$${addcommas(stats.round_money)})`;

        //UI ministats
        var boxesleft = document.getElementById("totalmoves");//
        boxesleft.innerHTML = `Total Moves: ${addcommas(stats.moves)}`;
        var boxesleft = document.getElementById("seed");//
        boxesleft.innerHTML = `Seed: ${addcommas(stats.seed)}`;
        var boxesleft = document.getElementById("FCT");//
        boxesleft.innerHTML = `First click time: ${stats.pstats.o_movedelay}ms`;
        var boxesleft = document.getElementById("MHT");//
        boxesleft.innerHTML = `Move hold time: ${stats.pstats.p_movedelay}ms`;

        //win screen
        var ws_simnum = document.getElementById("ws_simnum");//
        ws_simnum.innerHTML = `Simulation ${BintToWord(BigInt(stats.round))}:`;
        var ws_moved = document.getElementById("ws_moved");//
        ws_moved.innerHTML = `You moved ${addcommas(stats.round_moves)} times`;
        var ws_moved = document.getElementById("ws_money");//
        ws_moved.innerHTML = `You gained +$${addcommas(stats.round_money)}`;

        if(stats.viewing == "game done"){
            var winscreen = document.getElementById("winscreen");
            winscreen.animate(
                [
                    {
                        offset: 0,
                        transform: "translate(50%, -50%)",
                        easing: "ease-out",
                        visibility: "hidden",
                    },
                    {
                        offset: 0.2,
                        transform: "translate(-50%, -50%)",
                        visibility: "inherit",
                    },
                    {
                        offset: 0.8, 
                        transform: "translate(-50%, -50%)",
                        easing: "ease-in",
                        visibility: "inherit",
                    },
                    {
                        offset: 1,
                        transform: "translate(-150%, -50%)",
                        visibility: "hidden",
                    },
                ],
            { duration: 5000, fill: "forwards" });
            setTimeout(() => {
                stats.viewing = "shop";
                var shop = document.getElementById("shop");
                shop.animate(
                    [
                        {
                            offset: 0,
                            transform: "translate(50%, -50%)",
                            easing: "ease-out",
                            visibility: "hidden",
                        },
                        {
                            offset: 1,
                            transform: "translate(-50%, -50%)",
                            visibility: "inherit",
                        },
                    ]   ,
                    {duration: 1000, fill: "forwards" });

            }, 5000);
        }
        if(stats.viewing == "go to game"){

            //set up the game
            var shop = document.getElementById("shop");
                shop.animate(
                    [
                        {
                            offset: 0,
                            transform: "translate(-50%, -50%)",
                            easing: "ease-in", 
                            visibility: "inherit",
                        },
                        {
                            offset: 1,
                            transform: "translate(-150%, -50%)",
                            visibility: "hidden",
                        },
                    ],
                    {duration: 1000, fill: "forwards" });
            const render_d = stats.render_distance;
            tovalue(render_d, 0, 1000, s => stats.render_distance = Math.round(s), "ease in");
            
            const playr = [player[0], player[1]];
            tovalue(playr[0], 0, 1000, s => player[0] = Math.round(s), "ease in out");
            tovalue(playr[1], 0, 1000, s => player[1] = Math.round(s), "ease in out");
            setTimeout(() => {
                stats.viewing = "game";
                RESTART_GAME();
                tovalue(0, render_d, 1000, s => stats.render_distance = Math.round(s), "ease out");
            }, 2000);
            setTimeout(() => {stats.render_distance = render_d;}, 3000);
        }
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
    var continueToGameButton = document.getElementById("continue_to_game");
    continueToGameButton.addEventListener("click", function() {
        if(stats.viewing == "shop") {stats.viewing = "go to game"; update_UI();}
    });
    var end_sim = document.getElementById("end_sim");
    end_sim.addEventListener("click", function() {
        if(stats.viewing == "game") {stats.viewing = "game done"; update_UI();}
    });
    //example:
    //if(keys["ArrowUp"]) camera.y += 10;
    //if(keys["ArrowDown"]) camera.y -= 10;
    //if(keys["ArrowLeft"]) camera.x += 10;
    //if(keys["ArrowRight"]) camera.x -= 10;
    //if(keys["e"]) zoom *= 1.1;
    //if(keys["q"]) zoom *= 1.1;
    let roundedGlow = [];
    function roundedRectGlow(){
        for(var j = 0; j < roundedGlow.length; j++){
            const x = roundedGlow[j].x;
            const y = roundedGlow[j].y;
            const w = roundedGlow[j].w;
            const h = roundedGlow[j].h;
            const r = roundedGlow[j].r;
            const glowdist = roundedGlow[j].glowdist;
            ctx.fillStyle = roundedGlow[j].fillStyle;
            if(glowdist != 0){
                const reso = 3;
                for(var i = 0; i < glowdist; i++){
                ctx.fillStyle = String(ctx.fillStyle) + "03";
                ctx.beginPath();
                ctx.roundRect(x-i*reso, y-i*reso, w+i*reso*2, h+i*reso*2, r+i*reso);
                ctx.fill();
                }
            }
        }
    }
    function roundedRect(x, y, w, h, r, centered=false, glowdist=0){
        if(centered){
        x -= w/2;
        y -= h/2;
        }
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, r);
        ctx.fill();
        if(glowdist != 0){
            roundedGlow.push(
                {
                    x:x,
                    y:y,
                    w:w,
                    h:h,
                    r:r,
                    glowdist:glowdist,
                    fillStyle:ctx.fillStyle,
                }
            )
        }
    }

    function DistanceToBox(x, y, w, h, px, py){
        //return zero is it's inside the box
        //the top-left corner of the box is x, y
        if(x <= px && x+w >= px && y <= py && y+h >= py) return 0;
        if(px < x && py < y){
            return Math.sqrt((x-px)**2 + (y-py)**2);
        }
        if(px > x+w && py < y){
            return Math.sqrt((x+w-px)**2 + (y-py)**2);
        }
        if(px < x && py > y+h){
            return Math.sqrt((x-px)**2 + (y+h-py)**2);
        }
        if(px > x+w && py > y+h){
            return Math.sqrt((x+w-px)**2 + (y+h-py)**2);
        }
        if(py < y){
            return (y-py);
        }
        if(py > y+h){
            return (py-y-h);
        }
        if(px < x){
            return (x-px);
        }
        if(px > x+w){
            return (px-x-w);
        }
        return 0;
    }

    var bgp = [];//[x,y,r,vel,TR,TRV, V]
    for(var i = 0; i < 500; i++){
        bgp.push([
            Math.random()*canvas.width,Math.random()*canvas.height, // x and y
            Math.random()*Math.PI*2,(Math.random()+1)/3, // r and v
            Math.random()*Math.PI*2,Math.random()*0.01, // tr and trv
            (Math.random()*5+5) // V
        ]);
    }
    function backgroundParticles(){
        for(var i = 0; i < bgp.length; i++){
            bgp[i][0] += Math.cos(bgp[i][2])*bgp[i][3];
            bgp[i][1] += Math.sin(bgp[i][2])*bgp[i][3];
            bgp[i][4] += bgp[i][5];
            if(bgp[i][0] > canvas.width + 10) bgp[i][0] -= canvas.width+10;
            if(bgp[i][0] < -10) bgp[i][0] += canvas.width+10;
            if(bgp[i][1] > canvas.height + 10) bgp[i][1] -= canvas.height+10;
            if(bgp[i][1] < -10) bgp[i][1] += canvas.height+10;
            
            let alph = 30;
            const siz = stats.render_distance*camera.zoom+10;
            alph = Math.min(
                Math.min(
                DistanceToBox(canvas.width/2-siz, canvas.height/2-siz, siz*2, siz*2, bgp[i][0], bgp[i][1])/20,
                DistanceToBox(0, 0, canvas.width, 0, bgp[i][0], bgp[i][1])/30
                ),
                20);
            ctx.fillStyle = `rgb(${alph}, ${alph}, ${alph})`;

            ctx.save();
            ctx.translate(bgp[i][0], bgp[i][1]);
            ctx.rotate(bgp[i][4]);
            roundedRect(-5, -5, bgp[i][6], bgp[i][6], 2);
            ctx.restore();
        }
    }
    
    function update() {
        roundedGlow = [];
        canvas.width != window.innerWidth ? canvas.width = window.innerWidth : false;
        canvas.height != window.innerHeight ? canvas.height = window.innerHeight : false;

        //move
        if(stats.viewing == "game" && stats.pstats.acceptinput && (keydown == "ArrowUp" || keydown == "ArrowDown" || keydown == "ArrowLeft" || keydown == "ArrowRight")){
            
            if(keydown == "ArrowUp") Move(player[0], player[1], 0, -1);
            if(keydown == "ArrowDown") Move(player[0], player[1], 0, 1);
            if(keydown == "ArrowLeft") Move(player[0], player[1], -1, 0);
            if(keydown == "ArrowRight") Move(player[0], player[1], 1, 0);
            stats.pstats.acceptinput = false;
            // Key changed mid-hold
            if(pkeydown != keydown){
                pkeydown = keydown;
                stats.pstats.movedelay = stats.pstats.o_movedelay;
            }
            setTimeout(() => {
                stats.pstats.acceptinput = true;
                stats.pstats.movedelay = stats.pstats.p_movedelay;
            }, stats.pstats.movedelay);
        }

        if(Math.abs(player[0]) > stats.render_distance || Math.abs(player[1]) > stats.render_distance){
            for(var i = 0; i < bgp.length; i++){
                bgp[i][0] += (-player[0] - camera.x)*0.1*camera.zoom;
                bgp[i][1] += (-player[1] - camera.y)*0.1*camera.zoom;
            }
        camera.x = camera.x + (-player[0] - camera.x)*0.1;
        camera.y = camera.y + (-player[1] - camera.y)*0.1;
        } else {
            for(var i = 0; i < bgp.length; i++){
                bgp[i][0] += (-camera.x)*0.1*camera.zoom;
                bgp[i][1] += (-camera.y)*0.1*camera.zoom;
            }
            camera.x = camera.x + (-0 - camera.x)*0.1;
            camera.y = camera.y + (-0 - camera.y)*0.1;
        }
        //bg
        ctx.fillStyle = "rgb(0, 0, 0)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        backgroundParticles();

        //render grid
        for(var i = -stats.render_distance; i < stats.render_distance+1; i++){
            for(var j = -stats.render_distance; j < stats.render_distance+1; j++){

                // i = width, j = height
                // camera offsets grid
                let p = {x:i-Math.round(camera.x), y:j-Math.round(camera.y)};

                let fillStyle = "rgb(14, 14, 14)";
                if(Math.abs(p.x) < stats.render_distance+1 && Math.abs(p.y) < stats.render_distance+1) fillStyle = "rgb(22, 22, 22)";
                if(p.x > -2 && p.x < 2 && p.y > -2 && p.y < 2) fillStyle = "rgb(130, 228, 108)";
                if(p.x == player[0] && p.y == player[1]) fillStyle = "rgb(42, 116, 172)";
                ctx.fillStyle = fillStyle;
                roundedRect(
                    p.x*camera.zoom + canvas.width/2 + (camera.x*camera.zoom),
                    p.y*camera.zoom + canvas.height/2 + (camera.y*camera.zoom),
                    camera.zoom*0.85,
                    camera.zoom*0.85,
                    5,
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
            if(Math.abs(Math.round(-camera.x) - X) > stats.render_distance || Math.abs(Math.round(-camera.y) - Y) > stats.render_distance) continue;

            let fillStyle = "rgb(175, 97, 97)";
            if(block[i][0] == "wall"){
                fillStyle = "rgb(124, 124, 124)";
            }
            if(block[i][0] == "ibox"){
                fillStyle = "rgb(154, 78, 169)";
            }
            if(block[i][0] == "bbox"){
                fillStyle = "rgb(65, 55, 144)";
            }
            if(block[i][0] == "gbox"){
                fillStyle = "rgb(106, 106, 106)";
            }
            ctx.fillStyle = fillStyle;
            roundedRect(
                p.x*camera.zoom + canvas.width/2 + (camera.x*camera.zoom),
                p.y*camera.zoom + canvas.height/2 + (camera.y*camera.zoom),
                camera.zoom*0.85,
                camera.zoom*0.85,
                5,
                centered=true,
                glowdist=10
            );

            if(block[i][0] == "gbox"){

                ctx.fillStyle = "rgb(105, 73, 105)";
                roundedRect(
                    p.x*camera.zoom + canvas.width/2 + (camera.x*camera.zoom),
                    p.y*camera.zoom + canvas.height/2 + (camera.y*camera.zoom),
                    camera.zoom*0.75,
                    camera.zoom*0.75,
                    5,
                    centered=true
                );
            }
        }
        roundedRectGlow();

        //mouse
        // ctx.fillStyle = "rgb(200, 10, 10)"
        // ctx.beginPath();
        // ctx.moveTo(canvas.width/2, canvas.height/2);
        // ctx.arc(canvas.width/2, canvas.height/2, 20, 0, Math.PI/2);
        // ctx.closePath();
        // ctx.fill();

        requestAnimationFrame(update);
        clicked = false;
    }

    // start boi
    update();
};
// To start server, do "http-server" in .vscode terminal then open http://127.0.0.1:8080/main.html in browser