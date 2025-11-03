// script.js
// Importar e configurar Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.3.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/11.3.1/firebase-analytics.js";
import { getFirestore, collection, addDoc, getDocs, query, where, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/11.3.1/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyDKPhxS9K2kGMs1FsOdpC7EFZLU3rYy9yY",
  authDomain: "agendamento-laboratorio-99a17.firebaseapp.com",
  projectId: "agendamento-laboratorio-99a17",
  storageBucket: "agendamento-laboratorio-99a17.firebasestorage.app",
  messagingSenderId: "842668745405",
  appId: "1:842668745405:web:fad46df55f4aa20e71cdd4"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);

// <-- MUDANÇA: Defini o nome da sua nova coleção aqui
const collectionName = "agendamentos_lab"; 

document.addEventListener("DOMContentLoaded", async () => {

    // --- INÍCIO DA SOLUÇÃO DO MODAL ---

    // 1. Pega os elementos do modal no HTML
    const modal = document.getElementById("regras-modal");
    const btnAceitar = document.getElementById("btn-aceitar-regras");

    // 2. Garante que o modal esteja visível ao carregar (seu CSS já faz isso)
    // Esta linha garante que, mesmo que haja outro script mudando, ele apareça.
    if (modal) {
        modal.style.display = "flex";
    }

    // 3. Adiciona a função de clique ao botão
    if (btnAceitar) {
        btnAceitar.addEventListener("click", () => {
            // 4. Esconde o modal
            if (modal) {
                modal.style.display = "none";
            }
        });
    }

    // --- FIM DA SOLUÇÃO DO MODAL ---


    // --- SEU CÓDIGO ORIGINAL CONTINUA ABAIXO ---
    const form = document.getElementById("agendamento-form");
    const horariosContainer = document.getElementById("horarios-container");
    const tabelaAgendamentos = document.getElementById("tabela-agendamentos");

 

    function obterProximoDiaUtil() {
        const hoje = new Date();
        let diaAgendamento = new Date(hoje);

        if (hoje.getHours() >= 17) {
            diaAgendamento.setDate(diaAgendamento.getDate() + 1);
        }

        while (diaAgendamento.getDay() === 6 || diaAgendamento.getDay() === 0) {
            diaAgendamento.setDate(diaAgendamento.getDate() + 1);
        }

        const ano = diaAgendamento.getFullYear();
        const mes = String(diaAgendamento.getMonth() + 1).padStart(2, "0");
        const dia = String(diaAgendamento.getDate()).padStart(2, "0");

        return `${ano}-${mes}-${dia}`;
    }

    async function carregarAgendamentos() {
        // <-- MUDANÇA: Lendo da nova coleção
        const querySnapshot = await getDocs(collection(db, collectionName)); 
        let agendamentos = [];
        querySnapshot.forEach((doc) => {
            agendamentos.push({ id: doc.id, ...doc.data() });
        });
        return agendamentos;
    }

    async function atualizarHorariosDisponiveis() {
    if (!horariosContainer) return; 
    horariosContainer.innerHTML = "";

    const horarios = ["Pc 01", "Pc 02 ", "Pc 03", "Pc 04", "Pc 05", "Pc 06", "Pc 07", "Pc 08", "Pc 09", "Pc 10", "Pc 11", "Pc 12", "Pc 13", "Pc 14", "Pc 15", "Pc 16", "Pc 17", "Pc 18", "Pc 19", "Pc 20"];
    const agendamentos = await carregarAgendamentos();
    const dataFormatada = obterProximoDiaUtil();

    const horariosOcupados = agendamentos
        .filter(a => a.data === dataFormatada) 
        .map(a => a.computador); 
    
    horarios.forEach((horario, index) => {
        // Criar um ID único para o checkbox
        const inputId = `pc-${index + 1}`;
        
        // 1. Cria o INPUT (Checkbox)
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.value = horario;
        checkbox.name = "horario"; 
        checkbox.id = inputId; // Define o ID
        
        // 2. Cria o LABEL
        const label = document.createElement("label");
        label.setAttribute('for', inputId); // ATRIBUI O 'FOR' AO ID DO INPUT
        label.textContent = horario;
        
        // 3. Define classes de estado e desabilita se ocupado
        if (horariosOcupados.includes(horario)) {
            checkbox.disabled = true;
            label.classList.add("horario-indisponivel");
        } else {
            label.classList.add("horario-disponivel");
        }
        
        // 4. ADICIONA INPUT E LABEL COMO IRMÃOS AO CONTAINER
        horariosContainer.appendChild(checkbox);
        horariosContainer.appendChild(label);
    });
}
    async function atualizarListaAgendamentos() {
        if (!tabelaAgendamentos) return;
        
        tabelaAgendamentos.innerHTML = "<tr><th>Aluno</th><th>Turma</th><th>Computador Agendado</th></tr>"; 
        
        const agendamentos = await carregarAgendamentos();
        
        const hoje = new Date().toISOString().split('T')[0]; 
        const agendamentosAtivos = agendamentos.filter(a => a.data >= hoje); 
    
        
        agendamentosAtivos.forEach(a => {
            const tr = document.createElement("tr");
            
            const tdAluno = document.createElement("td");
            tdAluno.textContent = a.aluno;
            tr.appendChild(tdAluno);
            
            const tdTurma = document.createElement("td");
            tdTurma.textContent = a.turma;
            tr.appendChild(tdTurma);
            
            const tdComputador = document.createElement("td");
            tdComputador.textContent = a.computador;
            tr.appendChild(tdComputador);
            
            tabelaAgendamentos.appendChild(tr);
        });
    }

    async function atualizarHistoricoAgendamentos() {
      const tabelaHistorico = document.getElementById("tabela-historico");
      if (!tabelaHistorico) return; 
      tabelaHistorico.innerHTML = "<tr><th>Professor</th><th>Item Agendado</th><th>Horários</th><th>Data</th></tr>"; 
      
      const agendamentos = await carregarAgendamentos(); 
      
        // NOTA: Esta função ainda procura 'professor' e 'projetor', 
        // que não existem mais em 'agendamentos_lab'. 
        // Você precisará ajustar a lógica abaixo se esta tabela for realmente usada.
      // ... O resto da lógica de histórico ...
    }
    
    // CORREÇÃO: Chamando a função diretamente em vez de aninhar outro listener
    atualizarHistoricoAgendamentos();

   if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
           
           const aluno = document.getElementById("aluno").value.trim(); 
const turma = document.getElementById("turma").value;
const computadoresSelecionados = Array.from(document.querySelectorAll("input[name='horario']:checked"))
    .map(cb => cb.value);
const dataFormatada = obterProximoDiaUtil();

// 1. VALIDAÇÃO: CAMPO NOME (Aluno)
if (!aluno) {
    Swal.fire({
        icon: 'warning',
        title: 'Nome Necessário',
        text: 'Por favor, digite o nome e sobrenome do aluno antes de agendar.',
    });
    return; // Sai da função, impedindo o agendamento.
}

// 2. VALIDAÇÃO: CAMPO TURMA E COMPUTADOR
if (!turma || computadoresSelecionados.length === 0) {
    Swal.fire({
        icon: 'warning',
        title: 'Seleção Incompleta',
        text: 'Por favor, selecione a Turma e pelo menos um computador.',
    });
    return;
}

// 3. VALIDAÇÃO: AGENDAMENTO ÚNICO DE COMPUTADOR (seu código original aqui)
if (computadoresSelecionados.length > 1) {
    Swal.fire({ // <-- Aqui usaremos SweetAlert no lugar do 'alert' nativo
        icon: 'error',
        title: 'Limite Atingido',
        text: 'Você pode agendar apenas UM computador por vez.',
    });
    // Se a validação falhar, desmarca os computadores extras
    document.querySelectorAll("input[name='horario']:checked").forEach((cb, index) => {
        if (index > 0) cb.checked = false;
    });
    return;
}

            // 2. VALIDAÇÃO: AGENDAMENTO ÚNICO DE COMPUTADOR
            if (computadoresSelecionados.length > 1) {
                alert("Você pode agendar apenas UM computador por vez.");
                document.querySelectorAll("input[name='horario']:checked").forEach((cb, index) => {
                    if (index > 0) cb.checked = false;
                });
                return; 
            }
            
            const computadorUnico = computadoresSelecionados[0];

            // 3. VALIDAÇÃO: AGENDAMENTO ÚNICO POR ALUNO (Consulta o Firebase)
            try {
                const q = query(
                    collection(db, collectionName), 
                    where("aluno", "==", aluno), 
                    where("turma", "==", turma),
                    where("data", "==", dataFormatada)
                );

                const snapshot = await getDocs(q);

                if (!snapshot.empty) {
                    alert(`O aluno ${aluno} (Turma ${turma}) JÁ TEM UM COMPUTADOR agendado para hoje.`);
                    return;
                }

            } catch (error) {
                console.error("Erro ao verificar agendamento existente:", error);
                alert("Ocorreu um erro na verificação. Tente novamente.");
                return;
            }


            // 4. SALVAMENTO NO BANCO
            try {
                await addDoc(collection(db, collectionName), { 
                    aluno: aluno,
                    turma: turma,
                    computador: computadorUnico, 
                    data: dataFormatada 
                });

                Swal.fire({
    icon: 'success',
    title: 'Agendado!',
    text: `Agendamento de ${computadorUnico} para ${aluno} realizado com sucesso!`,
    timer: 2500, // Fecha sozinho depois de 2.5 segundos
    showConfirmButton: false
});

            } catch (error) {
                 console.error("Erro ao salvar o agendamento:", error);
                 alert("Erro ao tentar agendar o computador. Consulte o console.");
                 return;
            }
            
            atualizarHorariosDisponiveis();
            atualizarListaAgendamentos();
            form.reset();
        });
        
        atualizarHorariosDisponiveis();
    }
    atualizarListaAgendamentos();


    async function limparAgendamentosDiarios() {
        const agora = new Date();

        // Executa a limpeza se for 17h ou mais tarde
        if (agora.getHours() >= 17) {
            const dataAtual = agora.toISOString().split('T')[0]; 
            const ultimaLimpeza = localStorage.getItem("ultimaLimpeza");

            // Roda a limpeza apenas UMA VEZ por dia, após as 17h
            if (ultimaLimpeza !== dataAtual) { 
                
                const querySnapshot = await getDocs(collection(db, collectionName)); 
                querySnapshot.forEach(async (docSnap) => {
                    await deleteDoc(doc(db, collectionName, docSnap.id)); 
                });

                atualizarListaAgendamentos();
                console.log("Agendamentos antigos limpos.");
                localStorage.setItem("ultimaLimpeza", dataAtual); 
            }
        }
    }

    // Verifica a limpeza ao carregar a página
    limparAgendamentosDiarios();
    // E continua verificando a cada minuto
    setInterval(limparAgendamentosDiarios, 60000); 
});

