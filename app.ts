// 粒子のクラス定義
class SoluteParticle {
    x: number;
    y: number;
    vx: number; // X方向の速度
    vy: number; // Y方向の速度
    radius: number = 6;
    color: string = "#ef4444"; // 溶質（赤色の粒子）

    constructor(canvasWidth: number, canvasHeight: number) {
        // 最初はビーカーの上部（投入される場所）に配置
        this.x = canvasWidth / 2 + (Math.random() - 0.5) * 40;
        this.y = 50 + (Math.random() - 0.5) * 40;
        // 初期速度（ゆっくり沈降するイメージ）
        this.vx = (Math.random() - 0.5) * 1;
        this.vy = Math.random() * 2 + 1;
    }

    // 粒子の状態更新（溶媒中の移動）
    update(width: number, height: number, isStirring: boolean) {
        // かき混ぜている時はランダムな動き（ブラウン運動・拡散）を強化
        const randomForce = isStirring ? 5 : 0.5;
        this.vx += (Math.random() - 0.5) * randomForce;
        this.vy += (Math.random() - 0.5) * randomForce;

        // 摩擦（溶媒の抵抗）による減速
        this.vx *= 0.95;
        this.vy *= 0.95;

        // 位置の更新
        this.x += this.vx;
        this.y += this.vy;

        // 壁での跳ね返り判定
        if (this.x - this.radius < 0 || this.x + this.radius > width) this.vx *= -1;
        if (this.y - this.radius < 0 || this.y + this.radius > height) this.vy *= -1;

        // 画面外に出てしまわないよう制限
        this.x = Math.max(this.radius, Math.min(width - this.radius, this.x));
        this.y = Math.max(this.radius, Math.min(height - this.radius, this.y));
    }

    // 描画
    draw(ctx: CanvasRenderingContext2D) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.closePath();
    }
}

// メインのアプリケーション管理クラス
class SimulationApp {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private particles: SoluteParticle[] = [];
    private isStirring: boolean = false;
    private stirTimeout: number | null = null;

    constructor() {
        this.canvas = document.getElementById("experimentCanvas") as HTMLCanvasElement;
        this.ctx = this.canvas.getContext("2d")!;
        
        this.initEventListeners();
        this.animate();
    }

    private initEventListeners() {
        document.getElementById("addSoluteBtn")?.addEventListener("click", () => this.addSolute());
        document.getElementById("stirBtn")?.addEventListener("click", () => this.stir());
        document.getElementById("resetBtn")?.addEventListener("click", () => this.reset());
    }

    // 溶質を追加（1回につき20粒子）
    private addSolute() {
        for (let i = 0; i < 20; i++) {
            this.particles.push(new SoluteParticle(this.canvas.width, this.canvas.height));
        }
        this.updateStatus();
    }

    // かき混ぜる
    private stir() {
        this.isStirring = true;
        if (this.stirTimeout) clearTimeout(this.stirTimeout);
        
        // 2秒間激しく動かす
        this.stirTimeout = window.setTimeout(() => {
            this.isStirring = false;
        }, 2000);
    }

    // リセット
    private reset() {
        this.particles = [];
        this.isStirring = false;
        if (this.stirTimeout) clearTimeout(this.stirTimeout);
        this.updateStatus();
    }

    // UIテキストの更新
    private updateStatus() {
        const textEl = document.getElementById("statusText")!;
        if (this.particles.length === 0) {
            textEl.innerText = "状態: 溶媒（水）のみ";
        } else {
            textEl.innerText = `状態: 溶液（溶質粒子数: ${this.particles.length}個）`;
        }
    }

    // メインループ（描画アニメーション）
    private animate = () => {
        // 1. 画面のクリア（溶媒の色で塗りつぶす）
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // かき混ぜ中のエフェクト（背景色を少し揺らす）
        this.ctx.fillStyle = this.isStirring ? "#bae6fd" : "#e0f2fe";
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // 2. 各粒子の更新と描画
        this.particles.forEach(particle => {
            particle.update(this.canvas.width, this.canvas.height, this.isStirring);
            particle.draw(this.ctx);
        });

        requestAnimationFrame(this.animate);
    }
}

// アプリの起動
window.addEventListener("DOMContentLoaded", () => {
    new SimulationApp();
});