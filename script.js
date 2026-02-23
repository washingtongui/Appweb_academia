const treinos = [
    { dia: "Segunda", tipo: "musculacao", titulo: "Perna (Posterior)", exs: [{ nome: "Panturrilha em pé", dica: "Suba explosivo" }, { nome: "Stiff", dica: "Coluna reta" }, { nome: "Mesa Flexora", dica: "Quadril colado" }, { nome: "Cadeira Flexora", dica: "Segure 1s" }, { nome: "Cadeira Extensora", dica: "Leve" }, { nome: "Elevação Pélvica", dica: "Esmague" }] },
    { dia: "Terça", tipo: "corrida", titulo: "Corrida com a Tia", exs: [{ nome: "Aquecimento", dica: "5 min" }, { nome: "Corrida", dica: "Ritmo constante" }, { nome: "Alongamento", dica: "Pernas" }] },
    { dia: "Quarta", tipo: "musculacao", titulo: "Peito / Ombro / Bíceps", exs: [{ nome: "Supino Inc. Halter", dica: "45 graus" }, { nome: "Crucifixo", dica: "Abra bem" }, { nome: "Supino Máquina", dica: "Falha" }, { nome: "Elevação Lateral", dica: "Até o ombro" }, { nome: "Elevação Frontal", dica: "Sem balanço" }, { nome: "Desenvolvimento", dica: "Força" }, { nome: "Rosca Scott", dica: "Cuidado" }, { nome: "Rosca Martelo", dica: "Firme" }, { nome: "Punho Pronado", dica: "Antebraço" }] },
    { dia: "Quinta", tipo: "corrida", titulo: "Corrida com a Tia", exs: [{ nome: "Trote", dica: "10 min" }, { nome: "Corrida", dica: "Cadência" }, { nome: "Caminhada", dica: "Recuperação" }] },
    { dia: "Sexta", tipo: "musculacao", titulo: "Costas / Tríceps / Abs", exs: [{ nome: "Remada Baixa", dica: "Escápulas" }, { nome: "T-Bar", dica: "Lombar" }, { nome: "Serrote", dica: "No quadril" }, { nome: "Puxada Alta", dica: "Supinada" }, { nome: "Crucifixo Inv.", dica: "Ombro post." }, { nome: "Tríceps V", dica: "Cotovelos" }, { nome: "Tríceps Francês", dica: "Alongue" }, { nome: "Punho Supinado", dica: "Interno" }, { nome: "Abs Supra", dica: "Solte o ar" }] },
    { dia: "Sábado", tipo: "musculacao", titulo: "Perna (Quadríceps)", exs: [{ nome: "Pant. sentado", dica: "Topo" }, { nome: "Cadeira Adutora", dica: "Força" }, { nome: "Agachamento Smith", dica: "90 graus" }, { nome: "Leg Press 45", dica: "Lombar" }, { nome: "Cadeira Extensora", dica: "Morte" }, { nome: "Mesa Flexora", dica: "Leve" }, { nome: "Elevação Pernas", dica: "Inferior" }] },
    { dia: "Domingo", tipo: "descanso", titulo: "Descanso", exs: [{ nome: "Recuperação", dica: "Sono/Água" }] }
];

let checks = JSON.parse(localStorage.getItem('washington_checks')) || {};
let notas = JSON.parse(localStorage.getItem('washington_notas')) || {};
let abertos = {};
let diaAbertoIndex = null;

function getIntervaloSemana() {
    const hoje = new Date();
    const diaSemana = hoje.getDay(); // 0 (Dom) a 6 (Sab)
    const diffSeg = hoje.getDate() - (diaSemana === 0 ? 6 : diaSemana - 1);

    const segunda = new Date(hoje.setDate(diffSeg));
    const domingo = new Date(segunda);
    domingo.setDate(segunda.getDate() + 6);

    const f = (d) => d.toLocaleDateString('pt-br', { day: '2-digit', month: '2-digit' });
    return `${f(segunda)} - ${f(domingo)}`;
}

function renderDias() {
    const container = document.getElementById('lista-dias');
    if (!container) return;
    container.innerHTML = '';
    const hojeJS = new Date().getDay();
    const hojeAjustado = hojeJS === 0 ? 6 : hojeJS - 1;

    treinos.forEach((t, i) => {
        const card = document.createElement('div');
        const isHoje = i === hojeAjustado;
        card.className = `card ${isHoje ? 'hoje' : ''}`;
        card.innerHTML = `
            ${isHoje ? '<span class="selo-hoje">HOJE</span>' : ''}
            <h2>${t.dia}</h2><p>${t.titulo}</p>
        `;
        card.onclick = () => abrirDia(i);
        container.appendChild(card);
    });
}

function abrirDia(index) {
    diaAbertoIndex = index;
    const t = treinos[index];
    document.getElementById('tela-inicial').classList.add('hidden');
    document.getElementById('tela-detalhes').classList.remove('hidden');
    document.getElementById('titulo-dia').innerText = t.dia;

    const obsContainer = document.getElementById('campo-obs-container');
    const inputObs = document.getElementById('input-obs');

    if (t.dia === "Domingo") {
        obsContainer.classList.add('hidden');
    } else {
        obsContainer.classList.remove('hidden');
        inputObs.value = notas[t.dia] || "";
        inputObs.oninput = (e) => {
            notas[t.dia] = e.target.value;
            localStorage.setItem('washington_notas', JSON.stringify(notas));
        };
    }

    const lista = document.getElementById('lista-exercicios');
    lista.innerHTML = '';
    t.exs.forEach(ex => {
        const id = `${t.dia}-${ex.nome}`;
        let isDone = (t.dia === "Domingo") ? (checks[id] === true) : (checks[`${id}-s5`] === true);
        const div = document.createElement('div');
        div.className = `item-exercicio ${isDone ? 'check-done' : ''} ${abertos[id] ? 'expandido' : ''}`;

        let bolinhasHTML = '';
        if (t.dia !== "Domingo") {
            for (let s = 1; s <= 5; s++) {
                const sId = `${id}-s${s}`;
                bolinhasHTML += `<div class="bola ${checks[sId] ? 'check' : ''}" onclick="toggleSerie(event, '${sId}', '${id}', ${index})">${s}</div>`;
            }
        }

        div.innerHTML = `
            <div class="flex-row">
                <div class="info-clicavel" onclick="${t.dia !== "Domingo" ? `toggleExpandir('${id}', ${index})` : ''}">
                    <span class="nome-ex">${ex.nome}</span>
                    <span class="meta-ex">💡 ${ex.dica}</span>
                </div>
                <button class="check-btn ${t.dia === "Domingo" ? 'check-domingo' : ''}" onclick="toggleCheckDomingo(event, '${id}', ${index})">${isDone ? '✓' : ''}</button>
            </div>
            ${t.dia !== "Domingo" ? `<div class="series-container"><div class="bolinhas">${bolinhasHTML}</div></div>` : ''}
        `;
        lista.appendChild(div);
    });

    const btn = document.createElement('button');
    btn.className = 'btn-finalizar';
    btn.innerText = 'Gerar Relatório do Dia';
    btn.onclick = () => gerarPDF(index);
    lista.appendChild(btn);
}

function confirmarReset() {
    if (confirm(`Limpar dados de ${treinos[diaAbertoIndex].dia}?`)) {
        const diaNome = treinos[diaAbertoIndex].dia;
        delete notas[diaNome];
        for (let key in checks) if (key.startsWith(diaNome)) delete checks[key];
        localStorage.setItem('washington_checks', JSON.stringify(checks));
        localStorage.setItem('washington_notas', JSON.stringify(notas));
        abrirDia(diaAbertoIndex);
    }
}

function toggleExpandir(id, index) { abertos[id] = !abertos[id]; abrirDia(index); }
function toggleSerie(e, sId, exId, index) { e.stopPropagation(); checks[sId] = !checks[sId]; localStorage.setItem('washington_checks', JSON.stringify(checks)); abrirDia(index); }
function toggleCheckDomingo(e, id, index) { if (e.target.classList.contains('check-domingo')) { e.stopPropagation(); checks[id] = !checks[id]; localStorage.setItem('washington_checks', JSON.stringify(checks)); abrirDia(index); } }
function voltar() { document.getElementById('tela-detalhes').classList.add('hidden'); document.getElementById('tela-inicial').classList.remove('hidden'); renderDias(); }

async function gerarPDFSemanal() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const intervalo = getIntervaloSemana();

    doc.setFillColor(30, 41, 59); doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(139, 92, 246); doc.setFontSize(20); doc.setFont("helvetica", "bold");
    doc.text("RELATÓRIO SEMANAL ELITE", 20, 22);
    doc.setTextColor(255, 255, 255); doc.setFontSize(12); doc.text(`PERÍODO: ${intervalo}`, 20, 32);

    let y = 50;
    treinos.forEach((t) => {
        doc.setTextColor(139, 92, 246); doc.setFontSize(14); doc.text(t.dia.toUpperCase(), 20, y);
        y += 8;

        if (notas[t.dia]) {
            doc.setTextColor(80, 80, 80); doc.setFontSize(10); doc.setFont("helvetica", "italic");
            const splitNota = doc.splitTextToSize(`Nota: ${notas[t.dia]}`, 170);
            doc.text(splitNota, 20, y);
            y += (splitNota.length * 5) + 5;
        }

        t.exs.forEach(ex => {
            const id = `${t.dia}-${ex.nome}`;
            const ok = (t.dia === "Domingo") ? checks[id] : checks[`${id}-s5`];
            doc.setTextColor(ok ? 16 : 150, ok ? 185 : 150, ok ? 129 : 150);
            doc.setFontSize(10); doc.setFont("helvetica", "bold");
            doc.text(`${ok ? "[OK]" : "[  ]"} ${ex.nome}`, 25, y);
            y += 6;
            if (y > 280) { doc.addPage(); y = 20; }
        });
        y += 10;
        if (y > 280) { doc.addPage(); y = 20; }
    });
    doc.save(`Semanal_Washington_${intervalo.replace(/ \/ /g, '_')}.pdf`);
}

async function gerarPDF(index) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const t = treinos[index];
    const data = new Date().toLocaleDateString('pt-br');

    doc.setFillColor(30, 41, 59); doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(139, 92, 246); doc.setFontSize(22); doc.setFont("helvetica", "bold");
    doc.text("WASHINGTON ELITE", 20, 25);
    doc.setTextColor(255, 255, 255); doc.setFontSize(10); doc.text(`${t.dia.toUpperCase()} - ${data}`, 20, 32);

    let y = 55;
    if (t.dia !== "Domingo" && notas[t.dia]) {
        doc.setTextColor(139, 92, 246); doc.setFontSize(12); doc.text("NOTAS DO TREINO:", 20, y);
        y += 7; doc.setTextColor(50, 50, 50); doc.setFont("helvetica", "italic");
        const splitText = doc.splitTextToSize(notas[t.dia], 170);
        doc.text(splitText, 20, y);
        y += (splitText.length * 7) + 10;
    }

    t.exs.forEach((ex, i) => {
        const id = `${t.dia}-${ex.nome}`;
        doc.setFillColor(245, 245, 245); doc.rect(20, y - 5, 170, 20, 'F');
        doc.setTextColor(0, 0, 0); doc.setFont("helvetica", "bold"); doc.setFontSize(11);
        doc.text(`${i + 1}. ${ex.nome.toUpperCase()}`, 25, y + 3);

        if (t.dia !== "Domingo") {
            let xBola = 25;
            for (let s = 1; s <= 5; s++) {
                if (checks[`${id}-s${s}`]) {
                    doc.setFillColor(139, 92, 246); doc.circle(xBola, y + 10, 3, 'FD');
                } else {
                    doc.setDrawColor(180, 180, 180); doc.circle(xBola, y + 10, 3, 'D');
                }
                xBola += 12;
            }
        } else {
            doc.text(checks[id] ? "DESCANSO REALIZADO ✓" : "PENDENTE", 25, y + 10);
        }
        y += 25;
        if (y > 275) { doc.addPage(); y = 20; }
    });
    doc.save(`Treino_Washington_${t.dia}.pdf`);
}

document.getElementById('data-atual').innerText = new Date().toLocaleDateString('pt-br', { weekday: 'long', day: 'numeric', month: 'long' });
renderDias();