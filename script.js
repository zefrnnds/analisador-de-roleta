class Roleta {
  constructor() {
    this.V = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);
    this.L1 = 5;
    this.L2 = 8;
    this.R = 50;
    this.reset();
  }

  reset() {
    this.h = [];
    this.aD = {"1":0, "2":0, "3":0};
    this.aC = {"C1":0, "C2":0, "C3":0};
    this.b = {"1":false, "2":false, "3":false, "C1":false, "C2":false, "C3":false};
    this.s = [];
    this.sR = new Set();
    this.p = {a:0, pa:0, e:0};
  }

  cor(n) {
    if (n === 0) return "VERDE";
    return this.V.has(n) ? "VERMELHO" : "PRETO";
  }

  duz(n) {
    if (n === 0) return null;
    if (n <= 12) return "1";
    if (n <= 24) return "2";
    return "3";
  }

  col(n) {
    if (n === 0) return null;
    const r = n % 3;
    return r === 1 ? "C1" : r === 2 ? "C2" : "C3";
  }

  add(n) {
    if (this.h.length >= this.R) this.reset();
    this.h.unshift(n);
    this.atuAus(n);
    this.criar();
    this.atuSin(n);
    this.ui(n);
  }

  atuAus(n) {
    const d = this.duz(n);
    const c = this.col(n);

    for (let k in this.aD) {
      if (d === k) {
        this.aD[k] = 0;
        this.b[k] = false;
      } else {
        this.aD[k]++;
        if (this.aD[k] >= this.L2) this.b[k] = true;
      }
    }

    for (let k in this.aC) {
      if (c === k) {
        this.aC[k] = 0;
        this.b[k] = false;
      } else {
        this.aC[k]++;
        if (this.aC[k] >= this.L2) this.b[k] = true;
      }
    }
  }

  criar() {
    for (let k in this.aD) {
      if (this.aD[k] >= this.L1 && !this.b[k] && !this.s.find(x => x.t === "D" && x.v === k)) {
        this.s.push({t: "D", v: k, st: "⏳ AGUARDANDO", g: this.aD[k]});
      }
    }
    for (let k in this.aC) {
      if (this.aC[k] >= this.L1 && !this.b[k] && !this.s.find(x => x.t === "C" && x.v === k)) {
        this.s.push({t: "C", v: k, st: "⏳ AGUARDANDO", g: this.aC[k]});
      }
    }
  }

  atuSin(n) {
    const nova = [];
    for (let x of this.s) {
      const ch = `${x.t}_${x.v}`;
      let ac = false;
      if (x.t === "D" && this.duz(n) === x.v) ac = true;
      if (x.t === "C" && this.col(n) === x.v) ac = true;

      if (!this.sR.has(ch)) {
        if (ac) {
          const g = x.t === "D" ? this.aD[x.v] : this.aC[x.v];
          if (g >= this.L1 && g < this.L2) {
            this.p.pa++;
            x.st = "✅ ACERTO PARCIAL";
          } else {
            this.p.a++;
            x.st = "✅ ACERTOU";
          }
          this.sR.add(ch);
        } else if (this.b[x.v]) {
          this.p.e++;
          x.st = "❌ ERROU (BLOQUEIO)";
          this.sR.add(ch);
        } else {
          x.g = x.t === "D" ? this.aD[x.v] : this.aC[x.v];
          nova.push(x);
        }
      }
    }
    this.s = nova;
  }

  cores() {
    if (this.h.length < 5) return null;
    const c = this.cor(this.h[0]);
    if (c === "VERDE") return null;
    let r = 1;
    for (let i = 1; i < Math.min(15, this.h.length); i++) {
      if (this.cor(this.h[i]) === c) r++;
      else break;
    }
    return r >= 5 ? {r, c, t: c === "VERMELHO" ? "PRETO" : "VERMELHO"} : null;
  }

  ui(n) {
    // Sinais
    const sig = document.getElementById("sinais");
    if (this.s.length === 0) {
      sig.innerHTML = '<p class="sem-sinal">✅ Sem sinais no momento</p>';
    } else {
      sig.innerHTML = this.s.map(x => {
        const nm = x.t === "D" ? `${x.v}ª DÚZIA` : x.v === "C1" ? "COLUNA 1" : x.v === "C2" ? "COLUNA 2" : "COLUNA 3";
        const cl = x.st.includes("✅") ? "sinal-acerto" : x.st.includes("❌") ? "sinal-erro" : "sinal-aguardando";
        return `<div class="sinal-item ${cl}">
          <div class="sinal-nome">${nm}</div>
          <div class="sinal-status">${x.st}</div>
          <div class="sinal-giros">${x.g} giros ausente</div>
        </div>`;
      }).join("");
    }

    // Alerta Cores
    const al = document.getElementById("alerta");
    const cr = this.cores();
    if (cr) {
      al.innerHTML = `🚨 ${cr.r}x ${cr.c} → TENDÊNCIA ${cr.t}`;
      al.style.display = "block";
    } else {
      al.style.display = "none";
    }

    // Performance
    const tot = this.p.a + this.p.pa + this.p.e;
    const ast = tot ? ((this.p.a + this.p.pa) / tot * 100).toFixed(1) : "0.0";
    document.getElementById("perf").innerHTML = `
      <div class="perf-item">✅ Acertos<strong>${this.p.a}</strong></div>
      <div class="perf-item">⚠️ Parciais<strong>${this.p.pa}</strong></div>
      <div class="perf-item">❌ Erros<strong>${this.p.e}</strong></div>
      <div class="perf-item">🎯 Assert.<strong>${ast}%</strong></div>`;

    // Ausência
    const aus = ["1", "2", "3", "C1", "C2", "C3"];
    const nom = {"1": "1ª D", "2": "2ª D", "3": "3ª D", "C1": "C1", "C2": "C2", "C3": "C3"};
    const arr = {...this.aD, ...this.aC};
    document.getElementById("aus").innerHTML = aus.map(k => {
      const v = arr[k];
      const bl = this.b[k];
      const cl = bl ? "aus-bloqueada" : v >= this.L1 ? "aus-alerta" : "aus-normal";
      const ic = bl ? "🚫" : v >= this.L1 ? "⚠️" : "✓";
      return `<div class="aus-item ${cl}">${ic} ${nom[k]}: ${v}</div>`;
    }).join("");

    // Últimos
    document.getElementById("ult").innerHTML = this.h.slice(0, 10).map(x => {
      const c = this.cor(x);
      const cl = c === "VERMELHO" ? "num-v" : c === "PRETO" ? "num-b" : "num-g";
      return `<span class="${cl}">${x}</span>`;
    }).join(" • ");

    // Último número
    const cor = this.cor(n);
    const cls = cor === "VERMELHO" ? "num-v" : cor === "PRETO" ? "num-b" : "num-g";
    document.getElementById("ultimo").innerHTML = `
      <span>Último:</span> <strong class="${cls}">${n}</strong> <span>(${cor})</span>`;
  }
}

const r = new Roleta();

function add() {
  const i = document.getElementById("inp");
  const n = parseInt(i.value);
  if (isNaN(n) || n < 0 || n > 36) {
    alert("Digite um número válido (0-36)");
    return;
  }
  r.add(n);
  i.value = "";
  i.focus();
}

function reset() {
  r.reset();
  document.getElementById("sinais").innerHTML = '<p class="sem-sinal">✅ Sem sinais no momento</p>';
  document.getElementById("alerta").style.display = "none";
  document.getElementById("perf").innerHTML = "";
  document.getElementById("aus").innerHTML = "";
  document.getElementById("ult").innerHTML = "";
  document.getElementById("ultimo").innerHTML = "";
  document.getElementById("inp").value = "";
  document.getElementById("inp").focus();
}

document.getElementById("inp").addEventListener("keypress", e => {
  if (e.key === "Enter") add();
});