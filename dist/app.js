// 粒子のクラス定義
var SoluteParticle = /** @class */ (function () {
    function SoluteParticle(canvasWidth, canvasHeight) {
        this.radius = 6;
        this.color = "#ef4444"; // 溶質（赤色の粒子）
        // 最初はビーカーの上部（投入される場所）に配置
        this.x = canvasWidth / 2 + (Math.random() - 0.5) * 40;
        this.y = 50 + (Math.random() - 0.5) * 40;
        // 初期速度（ゆっくり沈降するイメージ）
        this.vx = (Math.random() - 0.5) * 1;
        this.vy = Math.random() * 2 + 1;
    }
    // 粒子の状態更新（溶媒中の移動）
    SoluteParticle.prototype.update = function (width, height, isStirring) {
        // かき混ぜている時はランダムな動き（ブラウン運動・拡散）を強化
        var randomForce = isStirring ? 5 : 0.5;
        this.vx += (Math.random() - 0.5) * randomForce;
        this.vy += (Math.random() - 0.5) * randomForce;
        // 摩擦（溶媒の抵抗）による減速
        this.vx *= 0.95;
        this.vy *= 0.95;
        // 位置の更新
        this.x += this.vx;
        this.y += this.vy;
        // 壁での跳ね返り判定
        if (this.x - this.radius < 0 || this.x + this.radius > width)
            this.vx *= -1;
        if (this.y - this.radius < 0 || this.y + this.radius > height)
            this.vy *= -1;
        // 画面外に出てしまわないよう制限
        this.x = Math.max(this.radius, Math.min(width - this.radius, this.x));
        this.y = Math.max(this.radius, Math.min(height - this.radius, this.y));
    };
    // 描画
    SoluteParticle.prototype.draw = function (ctx) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.closePath();
    };
    return SoluteParticle;
}());
// メインのアプリケーション管理クラス
var SimulationApp = /** @class */ (function () {
    function SimulationApp() {
        var _this = this;
        this.particles = [];
        this.isStirring = false;
        this.stirTimeout = null;
        // メインループ（描画アニメーション）
        this.animate = function () {
            // 1. 画面のクリア（溶媒の色で塗りつぶす）
            _this.ctx.clearRect(0, 0, _this.canvas.width, _this.canvas.height);
            // かき混ぜ中のエフェクト（背景色を少し揺らす）
            _this.ctx.fillStyle = _this.isStirring ? "#bae6fd" : "#e0f2fe";
            _this.ctx.fillRect(0, 0, _this.canvas.width, _this.canvas.height);
            // 2. 各粒子の更新と描画
            _this.particles.forEach(function (particle) {
                particle.update(_this.canvas.width, _this.canvas.height, _this.isStirring);
                particle.draw(_this.ctx);
            });
            requestAnimationFrame(_this.animate);
        };
        this.canvas = document.getElementById("experimentCanvas");
        this.ctx = this.canvas.getContext("2d");
        this.initEventListeners();
        this.animate();
    }
    SimulationApp.prototype.initEventListeners = function () {
        var _this = this;
        var _a, _b, _c;
        (_a = document.getElementById("addSoluteBtn")) === null || _a === void 0 ? void 0 : _a.addEventListener("click", function () { return _this.addSolute(); });
        (_b = document.getElementById("stirBtn")) === null || _b === void 0 ? void 0 : _b.addEventListener("click", function () { return _this.stir(); });
        (_c = document.getElementById("resetBtn")) === null || _c === void 0 ? void 0 : _c.addEventListener("click", function () { return _this.reset(); });
    };
    // 溶質を追加（1回につき20粒子）
    SimulationApp.prototype.addSolute = function () {
        for (var i = 0; i < 20; i++) {
            this.particles.push(new SoluteParticle(this.canvas.width, this.canvas.height));
        }
        this.updateStatus();
    };
    // かき混ぜる
    SimulationApp.prototype.stir = function () {
        var _this = this;
        this.isStirring = true;
        if (this.stirTimeout)
            clearTimeout(this.stirTimeout);
        // 2秒間激しく動かす
        this.stirTimeout = window.setTimeout(function () {
            _this.isStirring = false;
        }, 2000);
    };
    // リセット
    SimulationApp.prototype.reset = function () {
        this.particles = [];
        this.isStirring = false;
        if (this.stirTimeout)
            clearTimeout(this.stirTimeout);
        this.updateStatus();
    };
    // UIテキストの更新
    SimulationApp.prototype.updateStatus = function () {
        var textEl = document.getElementById("statusText");
        if (this.particles.length === 0) {
            textEl.innerText = "状態: 溶媒（水）のみ";
        }
        else {
            textEl.innerText = "\u72B6\u614B: \u6EB6\u6DB2\uFF08\u6EB6\u8CEA\u7C92\u5B50\u6570: ".concat(this.particles.length, "\u500B\uFF09");
        }
    };
    return SimulationApp;
}());
// アプリの起動
window.addEventListener("DOMContentLoaded", function () {
    new SimulationApp();
});
