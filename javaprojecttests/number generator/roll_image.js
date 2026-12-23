// This one was made with claude (at medium effort if you're wondering) because I... I have no clue how the heck to mae a downlaodable image, tbh.
// I will definetly have to loko through this to understand it lol

//Draws a roll's finished screen (number cards + evals) onto a canvas and downloads it as a .png
//
//  download_roll_image(info)
//
//info (numgen.js builds this from a history entry, see roll_image_info()):
//  digits      ["2", "0", ...]
//  cardBg      background color of the number cards
//  cardFg      text color of the number cards
//  cardGlow    glow (box-shadow) color of the number cards
//  numberGlow  color of the big soft glow behind the number (--number-color)
//  line1       text under the number (where "+7,680" normally is), e.g. "Rolled at 12:34:56"
//  line2       the small grey text under that, e.g. "Roll #22"
//  evals       [{name, amount, prob, desc, bg, fg}] in the order they're shown (top first)
//  fileName    name of the downloaded file
//
//Every size here is copied from the CSS in numgen.html, so the image matches the page
//with card_transitions / card_slide_into_view off.

//how many image pixels per CSS pixel (2 = sharp on retina screens; 1 = exact CSS size)
const ROLL_IMAGE_SCALE = 2;

function download_roll_image(info){
    const S = ROLL_IMAGE_SCALE;
    const MARGIN = 40;          //space around everything
    const GAP_TO_EVALS = 40;    //space between "Roll #" and "N evals"
    const FONT = getComputedStyle(document.body).fontFamily || "monospace";
    const BG = getComputedStyle(document.body).backgroundColor || "rgb(16, 15, 15)";

    //a scratch canvas just for measuring text
    const m = document.createElement("canvas").getContext("2d");
    function font(size, bold){ return `${bold ? "bold" : "normal"} ${size}px ${FONT}`; }
    //height of one line of text with line-height: normal, and where the baseline sits in it
    function metrics(size, bold){
        m.font = font(size, bold);
        var t = m.measureText("0");
        var asc = t.fontBoundingBoxAscent, desc = t.fontBoundingBoxDescent;
        if(!(asc > 0)) { asc = size * 0.93; desc = size * 0.24; } //older browsers
        return { asc: asc, h: asc + desc };
    }
    function width(text, size, bold){ m.font = font(size, bold); return m.measureText(text).width; }
    //splits text into lines that fit in maxW (breaks at spaces, like the browser does)
    function wrap(text, size, bold, maxW){
        var words = String(text).split(" "), lines = [], line = "";
        for(var w of words){
            var tryLine = line ? line + " " + w : w;
            if(line && width(tryLine, size, bold) > maxW){ lines.push(line); line = w; }
            else line = tryLine;
        }
        lines.push(line);
        return lines;
    }

    // ---- layout (in CSS px) ----
    //number cards: #card is 50px wide + 2px padding each side, 5px margin each side, h1 = 80px bold
    const n = info.digits.length;
    const cardW = 54, cardStep = 64;
    const digitM = metrics(80, true);
    const rowW = n * cardStep - 10;     //from the left edge of the first card to the right edge of the last
    //eval cards: 750px wide + 5px padding + 2px border each side
    const evalInnerW = 750, evalW = 764;
    const nameM = metrics(40, true), amtM = metrics(30, false), probM = metrics(15, false), descM = metrics(20, false);
    const line1M = metrics(25, false), line2M = metrics(15, false), countM = metrics(25, false);
    const countText = `${info.evals.length} evals`;

    //work out each eval card's lines + height first
    var cards = info.evals.map(function(e){
        var amtW = width(e.amount, 30, false);
        var nameLines = wrap(e.name, 40, true, evalInnerW - amtW);
        var nameH = nameLines.length * nameM.h;
        var rowH = Math.max(nameH, amtM.h);
        var descLines = wrap(e.desc, 20, false, evalInnerW - 40);
        var innerH = rowH + 20 + descLines.length * descM.h + 20;
        return { e: e, amtW: amtW, nameLines: nameLines, nameH: nameH, rowH: rowH, descLines: descLines, h: innerH + 14 };
    });

    var contentW = Math.max(rowW, cards.length ? evalW : width(countText, 25, false), width(info.line1, 25, false));
    var W = Math.ceil(contentW + MARGIN * 2);
    var cx = W / 2;

    var y = MARGIN;
    const digitTop = y;
    y += digitM.h;
    //#number box: 20px padding + 2px border around the cards
    const numBox = { x: cx - (n * cardStep + 44) / 2, y: digitTop - 22, w: n * cardStep + 44, h: digitM.h + 44 };
    y = numBox.y + numBox.h;
    const line1Top = y + 10; y = line1Top + line1M.h;
    const line2Top = y + 10; y = line2Top + line2M.h;
    const countTop = y + GAP_TO_EVALS; y = countTop + countM.h;
    for(var c of cards){ y += 10; c.y = y; y += c.h; } //10px margin between cards (margins collapse)
    var H = Math.ceil(y + MARGIN);

    // ---- drawing ----
    var canvas = document.createElement("canvas");
    canvas.width = W * S;
    canvas.height = H * S;
    var ctx = canvas.getContext("2d");
    ctx.scale(S, S);

    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);

    //the big soft glow behind the number (#number::before: 120px past the box, closest-side radial gradient)
    var gx = numBox.x - 120, gy = numBox.y - 120, gw = numBox.w + 240, gh = numBox.h + 240;
    ctx.save();
    ctx.translate(gx + gw / 2, gy + gh / 2);
    ctx.scale(gw / 2, gh / 2); //turns the circle into an ellipse that touches the closest sides
    var grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    grad.addColorStop(0, with_alpha(info.numberGlow, 0.2));
    grad.addColorStop(1, with_alpha(info.numberGlow, 0));
    ctx.fillStyle = grad;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();

    //box-shadow: 0 0 <blur>px <spread>px color. The shadow is drawn from a shape that the
    //card then covers, so only the glow around it shows (canvas blur isn't scaled, hence * S)
    function glow(x, y, w, h, r, blur, spread, color){
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = blur * S;
        ctx.fillStyle = color;
        round_rect(ctx, x - spread, y - spread, w + spread * 2, h + spread * 2, Math.max(0, r + spread));
        ctx.fill();
        ctx.restore();
    }

    //number cards
    var left = cx - rowW / 2;
    ctx.textAlign = "center";
    for(var i = 0; i < n; i++){
        var x = left + i * cardStep;
        glow(x, digitTop, cardW, digitM.h, 5, 10, 0, info.cardGlow);
        ctx.fillStyle = info.cardBg;
        round_rect(ctx, x, digitTop, cardW, digitM.h, 5);
        ctx.fill();
        ctx.fillStyle = info.cardFg;
        ctx.font = font(80, true);
        ctx.fillText(info.digits[i], x + cardW / 2, digitTop + digitM.asc);
    }

    //"Rolled at ..." and "Roll #..."
    ctx.fillStyle = "white";
    ctx.font = font(25, false);
    ctx.fillText(info.line1, cx, line1Top + line1M.asc);
    ctx.fillStyle = "rgb(80, 80, 80)";
    ctx.font = font(15, false);
    ctx.fillText(info.line2, cx, line2Top + line2M.asc);

    //"N evals"
    ctx.fillStyle = "white";
    ctx.font = font(25, false);
    ctx.fillText(countText, cx, countTop + countM.asc);

    //eval cards
    var ex = cx - evalW / 2;
    for(var c of cards){
        var e = c.e;
        glow(ex, c.y, evalW, c.h, 6, 10, -3, e.fg);
        ctx.fillStyle = e.bg;
        round_rect(ctx, ex, c.y, evalW, c.h, 6);
        ctx.fill();
        //border: 2px solid rgba(255, 255, 255, 0.1)
        ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
        ctx.lineWidth = 2;
        round_rect(ctx, ex + 1, c.y + 1, evalW - 2, c.h - 2, 5);
        ctx.stroke();

        var ix = ex + 7, iy = c.y + 7; //inside the border + padding
        ctx.fillStyle = e.fg;
        //name (left) and amount (right), centered on the same row
        ctx.textAlign = "left";
        ctx.font = font(40, true);
        var nameTop = iy + (c.rowH - c.nameH) / 2;
        c.nameLines.forEach(function(l, k){ ctx.fillText(l, ix, nameTop + k * nameM.h + nameM.asc); });
        ctx.textAlign = "right";
        ctx.font = font(30, false);
        ctx.fillText(e.amount, ix + evalInnerW, iy + (c.rowH - amtM.h) / 2 + amtM.asc);
        //rarity line (right, just under the row)
        ctx.font = font(15, false);
        ctx.fillText(e.prob, ix + evalInnerW, iy + c.rowH + probM.asc);
        //description (20px padding)
        ctx.textAlign = "left";
        ctx.font = font(20, false);
        c.descLines.forEach(function(l, k){ ctx.fillText(l, ix + 20, iy + c.rowH + 20 + k * descM.h + descM.asc); });
    }

    //download it
    canvas.toBlob(function(blob){
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = info.fileName || "roll.png";
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
    }, "image/png");
}

//rounded rectangle path (ctx.roundRect isn't in every browser yet)
function round_rect(ctx, x, y, w, h, r){
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

//any CSS color -> the same color with a different alpha (lets the browser parse the color)
function with_alpha(color, alpha){
    var m = document.createElement("canvas").getContext("2d");
    m.fillStyle = color;
    m.fillRect(0, 0, 1, 1);
    var d = m.getImageData(0, 0, 1, 1).data;
    return `rgba(${d[0]}, ${d[1]}, ${d[2]}, ${alpha})`;
}
