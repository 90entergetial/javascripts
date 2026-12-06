//A small line/bar graph drawn with SVG, controlled from javascript.
//
//  var g = new PlotGraph(document.getElementById("graph"), { color: "rgb(85, 174, 79)" });
//  g.setData([5, 3, 8, 2]);          //y values (x = 0, 1, 2, ...)
//  g.setData([{x: 0, y: 5}, ...]);   //or explicit x/y points
//  g.addPoint(7);                    //adds one point at the end (x = next index)
//  g.addPoint(10, 7);                //adds one point at x = 10
//  g.incrementPoint(10, 7);          //adds 7 to the point at x = 10 (creates (10, 7) if there isn't one)
//  g.incrementPoint(10);             //same, but adds 1
//  g.setOptions({ logY: true });     //change any option later
//  g.clear();                        //remove all points
//
//Options:
//  color                    line color
//  lineWidth                line thickness (px)
//  fill                     true = shade the area under the line
//  dots                     true = draw a dot on each point
//  logY                     true = log scale on the y axis (good for rarities like 1 in 10 / 1 in 1,000,000)
//  logX                     true = log scale on the x axis (same idea as logY, but for x)
//  xLabel / yLabel          axis titles
//  maxPoints                if set, only the last maxPoints points are kept (older ones drop off)
//  formatX / formatY        functions that turn a number into the text shown on the axis / tooltip
//  ClampToZero              if set, the y axis will have a lower bound of zero, unless a point has a y value below zero
//  averageLineColor         the color of the average lines (default red)
//  averageX                 true = vertical line at the weighted average x: each x counts y times
//  averageY                 true = horizontal line at the weighted average y: each y counts x times
//  formatLabel              function that formats the average value
//It redraws on its own whenever the data, options or the size of its div change.
class PlotGraph {
    constructor(container, options = {}) {
        this.container = container;
        this.points = [];
        this.options = Object.assign({
            color: "rgb(85, 174, 79)",
            lineWidth: 2,
            fill: true,
            dots: true,
            logY: false,
            logX: false,
            xLabel: "",
            yLabel: "",
            maxPoints: null,
            GraphType: "line",
            ClampToZero: false,
            averageLineColor: "rgb(255, 0, 0)",
            averageX: false,
            averageY: false,
            formatX: (x) => String(Math.round(x * 100) / 100),
            formatY: (y) => (Math.abs(y) >= 1000 ? Math.round(y).toLocaleString() : String(Math.round(y * 100) / 100)),
            formatLabel: (v) => String(Math.round(v * 100) / 100),
        }, options);

        this.svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        this.svg.style.width = "100%";
        this.svg.style.height = "100%";
        this.svg.style.display = "block";
        this.svg.style.fontFamily = "inherit";
        this.container.append(this.svg);

        //tooltip that follows the mouse
        this.tip = document.createElement("div");
        Object.assign(this.tip.style, {
            position: "fixed", pointerEvents: "none", display: "none",
            background: "rgb(20, 20, 20)", color: "white", padding: "4px 8px",
            borderRadius: "4px", fontSize: "12px", boxShadow: "0px 0px 6px 0px black", zIndex: 1000,
        });
        document.body.append(this.tip);
        this.svg.addEventListener("mousemove", (e) => this._hover(e));
        this.svg.addEventListener("mouseleave", () => this._unhover());

        //redraw whenever the div changes size (e.g. when the panel is resized)
        new ResizeObserver(() => this.draw()).observe(this.container);
        this.draw();
    }

    // ---- controlling the graph ----
    setData(data) {
        this.points = data.map((p, i) => (typeof p === "number" ? { x: i, y: p } : { x: p.x, y: p.y }));
        this.points.sort((p, q) => p.x - q.x);
        this._trim();
        this.draw();
    }
    addPoint(a, b) {
        if (b === undefined) {
            var lastX = this.points.length ? this.points[this.points.length - 1].x : -1;
            this.points.push({ x: lastX + 1, y: a });
        } else {
            this._insert({ x: a, y: b });
        }
        this._trim();
        this.draw();
    }
    incrementPoint(x, amount = 1) {
        var p = this.points.find((p) => p.x === x);
        if (p) p.y += amount;
        else this._insert({ x: x, y: amount });
        this._trim();
        this.draw();
    }
    //puts a point in the right spot so the points stay sorted by x
    //(the line connects points in array order, so out-of-order points make it zigzag)
    _insert(point) {
        var i = this.points.findIndex((p) => p.x > point.x);
        if (i == -1) this.points.push(point);
        else this.points.splice(i, 0, point);
    }
    clear() {
        this.points = [];
        this.draw();
    }
    setOptions(options) {
        Object.assign(this.options, options);
        this._trim();
        this.draw();
    }

    // ---- drawing ----
    _trim() {
        var max = this.options.maxPoints;
        if (max && this.points.length > max) this.points = this.points.slice(this.points.length - max);
    }
    _ty(y) {
        //y value -> value used for positioning (log scale if logY)
        return this.options.logY ? Math.log10(Math.max(y, 1e-9)) : y;
    }
    _tx(x) {
        //x value -> value used for positioning (log scale if logX)
        return this.options.logX ? Math.log10(Math.max(x, 1e-9)) : x;
    }
    _el(tag, attrs, parent) {
        var e = document.createElementNS("http://www.w3.org/2000/svg", tag);
        for (var k in attrs) e.setAttribute(k, attrs[k]);
        (parent || this.svg).append(e);
        return e;
    }
    draw() {
        var o = this.options;
        var W = this.container.clientWidth, H = this.container.clientHeight;
        this.svg.replaceChildren();
        if (W <= 0 || H <= 0) return;
        this.svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

        //space around the plot for the axis numbers and titles
        var pad = { l: 55 + (o.yLabel ? 15 : 0), r: 15, t: 15, b: 25 + (o.xLabel ? 15 : 0) };
        var pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
        if (pw <= 10 || ph <= 10) return;

        //range of the data
        var pts = this.points;
        var xmin = 0, xmax = 1, ymin = 0, ymax = 1;
        if (pts.length) {
            xmin = Math.min(...pts.map((p) => this._tx(p.x)));
            xmax = Math.max(...pts.map((p) => this._tx(p.x)));
            ymin = o.ClampToZero ? 0 : Math.min(...pts.map((p) => this._ty(p.y))); //If ClampToZero is on, change minimum to 0
            ymax = Math.max(...pts.map((p) => this._ty(p.y)));
            if (!o.logY) ymin = Math.min(ymin, 0); //normal scale starts at 0
            if (xmax == xmin) { xmin -= 1; xmax += 1; }
            if (ymax == ymin) { ymin -= 1; ymax += 1; }
        }
        this._sx = (x) => pad.l + ((this._tx(x) - xmin) / (xmax - xmin)) * pw;
        this._sy = (y) => pad.t + ph - ((this._ty(y) - ymin) / (ymax - ymin)) * ph;
        var grid = "rgba(255, 255, 255, 0.08)", text = "rgb(150, 150, 150)";

        //horizontal grid lines + y axis numbers
        var ticks = 5;
        for (var i = 0; i <= ticks; i++) {
            var tv = ymin + ((ymax - ymin) * i) / ticks; //value in positioning space
            var py = pad.t + ph - (ph * i) / ticks;
            this._el("line", { x1: pad.l, x2: pad.l + pw, y1: py, y2: py, stroke: grid });
            var label = this._el("text", { x: pad.l - 6, y: py + 4, fill: text, "font-size": 11, "text-anchor": "end" });
            label.textContent = o.formatY(o.logY ? 10 ** tv : tv);
        }
        //x axis numbers
        var xticks = Math.max(2, Math.min(8, Math.floor(pw / 70)));
        for (var i = 0; i <= xticks; i++) {
            var tv = xmin + ((xmax - xmin) * i) / xticks; //value in positioning space
            var px = pad.l + (pw * i) / xticks;
            var label = this._el("text", { x: px, y: pad.t + ph + 16, fill: text, "font-size": 11, "text-anchor": "middle" });
            label.textContent = o.formatX(o.logX ? 10 ** tv : tv);
        }
        //axis titles
        if (o.xLabel) {
            var t = this._el("text", { x: pad.l + pw / 2, y: H - 4, fill: text, "font-size": 12, "text-anchor": "middle" });
            t.textContent = o.xLabel;
        }
        if (o.yLabel) {
            var t = this._el("text", { x: 12, y: pad.t + ph / 2, fill: text, "font-size": 12, "text-anchor": "middle",
                transform: `rotate(-90 12 ${pad.t + ph / 2})` });
            t.textContent = o.yLabel;
        }
        if (!pts.length) return;

        //the line (and the shaded area under it)
        var d = pts.map((p, i) => `${i ? "L" : "M"}${this._sx(p.x)},${this._sy(p.y)}`).join(" ");
        if (o.fill) {
            var bottom = pad.t + ph;
            this._el("path", {
                d: `${d} L${this._sx(pts[pts.length - 1].x)},${bottom} L${this._sx(pts[0].x)},${bottom} Z`,
                fill: o.color, "fill-opacity": 0.15, stroke: "none",
            });
        }
        this._el("path", { d: d, fill: "none", stroke: o.color, "stroke-width": o.lineWidth, "stroke-linejoin": "round" });
        if (o.dots && pts.length <= 200) {
            for (var p of pts) this._el("circle", { cx: this._sx(p.x), cy: this._sy(p.y), r: 3, fill: o.color });
        }
        //average lines (thinner than the plot line)
        this._avgX = this._avgY = null;
        var avgWidth = Math.max(1, o.lineWidth / 2);
        var sumX = 0, sumY = 0, sumXY = 0;
        for (var p of pts) {
            sumX += p.x;
            sumY += p.y;
            sumXY += p.x * p.y;
        }
        //weighted average x: each x counts y times (skipped if the weights add up to 0)
        if (o.averageX && sumY != 0) {
            this._avgX = sumXY / sumY;
            var ax = this._sx(this._avgX);
            this._el("line", { x1: ax, x2: ax, y1: pad.t, y2: pad.t + ph, stroke: o.averageLineColor, "stroke-width": avgWidth });
        }
        //weighted average y: each y counts x times (skipped if the weights add up to 0)
        if (o.averageY && sumX != 0) {
            this._avgY = sumXY / sumX;
            var ay = this._sy(this._avgY);
            this._el("line", { x1: pad.l, x2: pad.l + pw, y1: ay, y2: ay, stroke: o.averageLineColor, "stroke-width": avgWidth });
        }

        //highlight ring for the hovered point
        this._ring = this._el("circle", { r: 5, fill: "none", stroke: "white", "stroke-width": 2, visibility: "hidden" });
        //draw() rebuilt everything (including the ring), so if the mouse is still over the graph,
        //put the ring + tooltip back on whatever point is under it now
        if (this._mouse) this._hover(this._mouse);
    }

    // ---- hover tooltip ----
    _hover(e) {
        //remember where the mouse is, so draw() can re-place the ring after an update
        this._mouse = { clientX: e.clientX, clientY: e.clientY };
        if (!this.points.length || !this._sx) return;
        var rect = this.svg.getBoundingClientRect();
        var mx = e.clientX - rect.left;
        var my = e.clientY - rect.top;
        var o = this.options;
          
        //near an average line? (within 6px) -> show the average instead of a point
        var nearX = this._avgX !== null && Math.abs(this._sx(this._avgX) - mx) <= 6;
        var nearY = this._avgY !== null && Math.abs(this._sy(this._avgY) - my) <= 6;
        if (nearX || nearY) {
            var parts = [];
            if (nearX) parts.push(`Average ${o.xLabel || "x"}: ${o.formatLabel(this._avgX)}`);
            if (nearY) parts.push(`Average ${o.yLabel || "y"}: ${o.formatLabel(this._avgY)}`);
            this._ring.setAttribute("visibility", "hidden");
            this.tip.textContent = parts.join("  *  ");
            this.tip.style.color = o.averageLineColor;
            this.tip.style.display = "block";
            this.tip.style.left = e.clientX + 12 + "px";
            this.tip.style.top = e.clientY + 12 + "px";
            return;
        }
        this.tip.style.color = "white";
        //nearest point by x
        var best = this.points[0];
        for (var p of this.points) if (Math.abs(this._sx(p.x) - mx) < Math.abs(this._sx(best.x) - mx)) best = p;
        this._ring.setAttribute("cx", this._sx(best.x));
        this._ring.setAttribute("cy", this._sy(best.y));
        this._ring.setAttribute("visibility", "visible");
        this.tip.textContent = `${this.options.xLabel || "x"}: ${this.options.formatX(best.x)}  *  ${this.options.yLabel || "y"}: ${this.options.formatY(best.y)}`;
        this.tip.style.display = "block";
        this.tip.style.left = e.clientX + 12 + "px";
        this.tip.style.top = e.clientY + 12 + "px";
    }
    _unhover() {
        this._mouse = null;
        this.tip.style.display = "none";
        if (this._ring) this._ring.setAttribute("visibility", "hidden");
    }
}
