const weeks = [
    { title:'Módulo 1 – Fundamentos', course:'Treinamento: <a href="https://scratch.mit.edu" target="_blank">Scratch</a>', challenge:'Criar um mini jogo com pontuação', tasks:['Instalar Python e Godot','Variáveis','Condições','Laços','Mini jogo'] },
    { title:'Módulo 2 – Python + Pygame', course:'Treinamento: <a href="https://br.learncafe.com/cursos/curso-de-pygame-1-desenvolvendo-jogos-com-python" target="_blank">Pygame</a>', challenge:'Criar um Pong completo', tasks:['Instalar Pygame','Criar janela','Movimento','Colisão','Projeto Pong'] },
    { title:'Módulo 3 – Godot', course:'Treinamento: <a href="https://docs.godotengine.org/pt_BR/stable/" target="_blank">Godot</a>', challenge:'Criar jogo com inimigos', tasks:['Instalar Godot','Cenas','Movimento','Inimigos','Mini jogo'] }
];

let currentWeek = Number(localStorage.getItem('currentWeek')) || 0;
let timerInterval; 
let timeLeft = 1800;
const startDate = new Date('2026-02-02');

function renderWeek() {
    const week = weeks[currentWeek];
    document.getElementById('weekTitle').innerText = week.title;
    document.getElementById('course').innerHTML = week.course;
    document.getElementById('challenge').innerText = week.challenge;

    const start = new Date(startDate);
    start.setDate(startDate.getDate() + currentWeek * 7);
    const end = new Date(start); 
    end.setDate(start.getDate() + 6);
    document.getElementById('dateRange').innerText = `📅 ${start.toLocaleDateString()} → ${end.toLocaleDateString()}`;

    const list = document.getElementById('taskList'); 
    list.innerHTML = '';
    let completed = 0; 
    let firstIncomplete = null;

    week.tasks.forEach((task, i) => {
        const id = `w${currentWeek}-t${i}`;
        const checked = localStorage.getItem(id) === 'true';
        if(checked) completed++;
        if(!checked && firstIncomplete === null) firstIncomplete = task;
        
        const li = document.createElement('li');
        if(checked) li.classList.add('done');
        
        const cb = document.createElement('input'); 
        cb.type = 'checkbox'; 
        cb.checked = checked;
        cb.onchange = () => {
            localStorage.setItem(id, cb.checked);
            if(cb.checked) document.getElementById('completeSound').play();
            renderWeek();
        };
        
        li.appendChild(cb); 
        li.appendChild(document.createTextNode(task)); 
        list.appendChild(li);
    });

    const progress = Math.round(completed / week.tasks.length * 100);
    document.getElementById('progressBar').style.width = progress + '%';
    document.getElementById('suggestion').innerText = firstIncomplete ? `⏰ EXECUTAR AGORA: ${firstIncomplete}` : '🚀 MÓDULO CONCLUÍDO';

    if(progress === 100) { 
        localStorage.setItem(`weekDone${currentWeek}`, true); 
    }

    document.getElementById('prevBtn').disabled = currentWeek === 0;
    document.getElementById('nextBtn').disabled = !localStorage.getItem(`weekDone${currentWeek}`);

    localStorage.setItem('currentWeek', currentWeek);
    renderHistory(); 
    renderAchievements();
}

function nextWeek(){ 
    if(localStorage.getItem(`weekDone${currentWeek}`) && currentWeek < weeks.length - 1){ 
        currentWeek++; 
        renderWeek(); 
    } 
}

function prevWeek(){ 
    if(currentWeek > 0){ 
        currentWeek--; 
        renderWeek(); 
    } 
}

function renderHistory(){
    const h = document.getElementById('history'); 
    h.innerHTML = '';
    weeks.forEach((w, i) => { 
        if(localStorage.getItem(`weekDone${i}`)){ 
            const li = document.createElement('li'); 
            li.textContent = `✔ ${w.title}`; 
            h.appendChild(li); 
        }
    });
}

function renderAchievements(){
    const a = document.getElementById('achievements'); 
    a.innerHTML = '';
    const done = weeks.filter((_, i) => localStorage.getItem(`weekDone${i}`)).length;
    if(done >= 1) a.innerHTML += '<span class="badge">🏅 PRIMEIRO MÓDULO</span>';
    if(done >= 3) a.innerHTML += '<span class="badge">🔥 3 MÓDULOS</span>';
    if(done >= 5) a.innerHTML += '<span class="badge">🚀 VETERANO</span>';
}

function exportProgress(){
    const data = JSON.stringify(localStorage);
    const blob = new Blob([data], {type: 'application/json'});
    const a = document.createElement('a'); 
    a.href = URL.createObjectURL(blob); 
    a.download = 'progresso.json'; 
    a.click();
}

function importProgress(e){
    const reader = new FileReader();
    reader.onload = () => { 
        const data = JSON.parse(reader.result); 
        Object.keys(data).forEach(k => localStorage.setItem(k, data[k])); 
        location.reload(); 
    };
    reader.readAsText(e.target.files[0]);
}

function startTimer(){ 
    if(timerInterval) return; 
    timerInterval = setInterval(() => { 
        timeLeft--; 
        updateTimer(); 
        if(timeLeft <= 0){ 
            clearInterval(timerInterval); 
            timerInterval = null; 
            alert('MISSÃO DE FOCO CONCLUÍDA'); 
        } 
    }, 1000); 
}

function resetTimer(){ 
    clearInterval(timerInterval); 
    timerInterval = null; 
    timeLeft = 1800; 
    updateTimer(); 
}

function updateTimer(){ 
    const m = String(Math.floor(timeLeft / 60)).padStart(2, '0'); 
    const s = String(timeLeft % 60).padStart(2, '0'); 
    document.getElementById('timerDisplay').innerText = `${m}:${s}`; 
}

const dias = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const hoje = new Date();
document.getElementById('today').innerText = `Sistema ativo · ${dias[hoje.getDay()]}`;

// Inicialização
renderWeek(); 
updateTimer();