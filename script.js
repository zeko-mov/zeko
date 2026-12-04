/* 
   NEXUS EGYPT - System Logic
   All functions are integrated to provide a realistic Smart City experience.
*/

document.addEventListener('DOMContentLoaded', () => {
    initWelcomeScreen();
    initClock();
    initCharts();
    initCyberLogs();
    initTrafficSimulation();
});

// --- 1. Welcome Screen Logic ---
function initWelcomeScreen() {
    const enterBtn = document.getElementById('enter-btn');
    const welcomeScreen = document.getElementById('welcome-screen');
    const appContainer = document.querySelector('.app-container');

    enterBtn.addEventListener('click', () => {
        playSound('click-sound');
        welcomeScreen.style.opacity = '0';
        setTimeout(() => {
            welcomeScreen.style.display = 'none';
            appContainer.style.opacity = '1';
        }, 800);
    });
}

// --- 2. Global Navigation & UI ---
function showSection(sectionId) {
    playSound('click-sound');
    // Update Sidebar
    document.querySelectorAll('.sidebar li').forEach(li => li.classList.remove('active'));
    event.currentTarget.classList.add('active');

    // Update Content
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
}

function initClock() {
    setInterval(() => {
        const now = new Date();
        document.getElementById('current-date').innerText = now.toLocaleString('ar-EG');
    }, 1000);
}

// Theme Toggle
document.getElementById('mode-switch').addEventListener('change', function() {
    document.body.classList.toggle('light-mode');
    const icon = document.getElementById('theme-icon');
    const text = document.getElementById('theme-text');
    if(this.checked) {
        icon.classList.replace('fa-moon', 'fa-sun');
        text.innerText = 'الوضع النهاري';
    } else {
        icon.classList.replace('fa-sun', 'fa-moon');
        text.innerText = 'الوضع الليلي';
    }
});

function playSound(id) {
    const sound = document.getElementById(id);
    if(sound) {
        sound.currentTime = 0;
        sound.play().catch(e => console.log("Sound blocked by browser"));
    }
}

// --- 3. Dashboard & Charts ---
let mainChart, energyChart;

function initCharts() {
    // Main Dashboard Chart
    const ctxMain = document.getElementById('mainChart').getContext('2d');
    mainChart = new Chart(ctxMain, {
        type: 'line',
        data: {
            labels: ['8am', '10am', '12pm', '2pm', '4pm', '6pm'],
            datasets: [{
                label: 'كفاءة النظام العامة %',
                data: [85, 88, 92, 80, 95, 90],
                borderColor: '#00f2ff',
                tension: 0.4,
                fill: true,
                backgroundColor: 'rgba(0, 242, 255, 0.1)'
            }]
        },
        options: { responsive: true, plugins: { legend: { labels: { color: '#fff' } } }, scales: { y: { ticks: { color: '#fff' } }, x: { ticks: { color: '#fff' } } } }
    });

    // Energy Chart
    const ctxEnergy = document.getElementById('energyChart').getContext('2d');
    energyChart = new Chart(ctxEnergy, {
        type: 'bar',
        data: {
            labels: ['القطاع A', 'القطاع B', 'القطاع C', 'القطاع D'],
            datasets: [{
                label: 'استهلاك الطاقة (MW)',
                data: [120, 150, 80, 100],
                backgroundColor: '#0066ff'
            }]
        },
        options: { responsive: true, plugins: { legend: { labels: { color: '#fff' } } } }
    });
}

// --- 4. Interactive City ---
function cityInfo(name, status, energy) {
    playSound('click-sound');
    const panel = document.getElementById('city-details');
    panel.innerHTML = `<strong>المبنى:</strong> ${name}<br><strong>الحالة:</strong> ${status}<br><strong>${energy}</strong>`;
    panel.style.borderLeft = '5px solid #00f2ff';
}

// --- 5. Traffic System ---
let isTrafficOptimized = false;
function initTrafficSimulation() {
    const cars = document.querySelectorAll('.car');
    setInterval(() => {
        cars.forEach((car, index) => {
            let speed = isTrafficOptimized ? 1 : 3; // Faster when optimized
            let pos = Math.random() * 100;
            car.style.left = pos + '%';
            car.style.transition = `all ${speed}s linear`;
        });
    }, 2000);
}

function toggleTrafficMode() {
    playSound('click-sound');
    isTrafficOptimized = !isTrafficOptimized;
    const status = document.querySelector('#traffic-status span');
    const density = document.getElementById('traffic-density');
    const wait = document.getElementById('wait-time');

    if(isTrafficOptimized) {
        status.innerText = 'وضع تخفيف الازدحام (مفعل)';
        status.style.color = '#00f2ff';
        density.innerText = '20%';
        wait.innerText = '45 ثانية';
    } else {
        status.innerText = 'عادي';
        status.style.color = '#fff';
        density.innerText = '40%';
        wait.innerText = '120 ثانية';
    }
}

// --- 6. Energy Center ---
let isEnergySaving = false;
function toggleEnergySaving() {
    playSound('click-sound');
    isEnergySaving = !isEnergySaving;
    const pre = document.getElementById('pre-energy').innerText;
    const post = document.getElementById('post-energy');
    const dashEnergy = document.getElementById('energy-val');

    if(isEnergySaving) {
        let reduced = Math.floor(parseInt(pre) * 0.7);
        post.innerText = reduced + ' MW';
        dashEnergy.innerText = reduced + ' MW';
        dashEnergy.style.color = '#00f2ff';
    } else {
        post.innerText = '0 MW';
        dashEnergy.innerText = '450 MW';
        dashEnergy.style.color = '#fff';
    }
}

// --- 7. Environment Center ---
function improveEnvironment() {
    playSound('click-sound');
    document.getElementById('env-temp').innerText = '21°C';
    document.getElementById('env-pollute').innerText = 'منخفض جداً';
    document.getElementById('env-aqi').innerText = '98%';
    document.getElementById('air-val').innerText = 'مثالي';
}

// --- 8. AI Assistant (The Brain) ---
function sendMessage() {
    const input = document.getElementById('user-input');
    const windowChat = document.getElementById('chat-window');
    const text = input.value.trim();

    if(!text) return;

    // User Message
    windowChat.innerHTML += `<div class="user-msg">${text}</div>`;
    input.value = '';

    // Bot Logic
    setTimeout(() => {
        let response = "عذراً، هذا الأمر غير مبرمج حالياً. جرب سؤالى عن (حالة المدينة، المرور، الطاقة، أو الأمن السيبراني).";
        
        if(text.includes('حالة المدينة')) response = "النظام يعمل بكفاءة 92%. جميع القطاعات مستقرة، وهناك تحسن في جودة الهواء بنسبة 5%.";
        else if(text.includes('المرور')) response = "المرور مستقر حالياً، ولكن يُنصح بتفعيل وضع تخفيف الازدحام في القطاع B.";
        else if(text.includes('طاقة')) response = "استهلاك الطاقة الحالي 450 MW. يمكنك تقليله بتفعيل وضع التوفير من مركز الطاقة.";
        else if(text.includes('أمن') || text.includes('سيبراني')) response = "الشبكة محمية بجدار ناري من المستوى الرابع. لا توجد اختراقات نشطة حالياً.";
        else if(text.includes('شكرا')) response = "العفو! أنا هنا دائماً لخدمة NEXUS EGYPT.";

        windowChat.innerHTML += `<div class="bot-msg">${response}</div>`;
        windowChat.scrollTop = windowChat.scrollHeight;
    }, 600);
}

// --- 9. Emergency Center ---
function triggerEmergency(type) {
    playSound('click-sound');
    const log = document.getElementById('emergency-log');
    const time = new Date().toLocaleTimeString();
    log.innerHTML = `<p style="color: red">[${time}] تنبيه: ${type} - جاري إرسال فرق الاستجابة السريعة...</p>` + log.innerHTML;
}

// --- 10. Cybersecurity Center ---
function initCyberLogs() {
    const logs = document.getElementById('cyber-logs');
    const messages = ["جاري فحص الحزم...", "اتصال آمن من IP: 192.168.1.1", "تحديث جدار الحماية...", "فحص المنافذ (Ports) مكتمل"];
    
    setInterval(() => {
        const msg = messages[Math.floor(Math.random() * messages.length)];
        logs.innerHTML = `<p>[${new Date().toLocaleTimeString()}] ${msg}</p>` + logs.innerHTML;
        if(logs.childNodes.length > 10) logs.removeChild(logs.lastChild);
    }, 4000);
}

function simulateAttack() {
    playSound('click-sound');
    const logs = document.getElementById('cyber-logs');
    const status = document.getElementById('net-status');
    
    status.innerText = 'تحت الهجوم!';
    status.style.color = 'red';
    logs.innerHTML = `<p style="color: red">[ALERT] محاولة اختراق مكتشفة من مصدر مجهول!</p>` + logs.innerHTML;
    
    setTimeout(() => {
        logs.innerHTML = `<p style="color: yellow">[INFO] جاري تفعيل بروتوكول الحماية...</p>` + logs.innerHTML;
    }, 1500);
    
    setTimeout(() => {
        status.innerText = 'آمنة';
        status.style.color = '#0f0';
        logs.innerHTML = `<p style="color: #0f0">[SUCCESS] تم صد الهجوم بنجاح وحظر عنوان IP المهاجم.</p>` + logs.innerHTML;
    }, 3000);
}

// --- 11. Tech Academy (Quiz System) ---
const quizData = [
    { q: "ما هو الـ IoT؟", a: ["إنترنت الأشياء", "برنامج حماية", "لغة برمجة"], correct: 0 },
    { q: "أي من هذه التقنيات تسرع معالجة البيانات في مكان حدوثها؟", a: ["السحابة", "الحوسبة الطرفية Edge", "الراوتر"], correct: 1 },
    { q: "ما الهدف من المدينة الذكية؟", a: ["زيادة استهلاك الطاقة", "تحسين جودة الحياة والكفاءة", "إلغاء استخدام الإنترنت"], correct: 1 }
];

let currentQuestion = 0;
let score = 0;

function startQuiz() {
    playSound('click-sound');
    loadQuestion();
}

function loadQuestion() {
    const qBox = document.getElementById('question');
    const oBox = document.getElementById('options');
    const data = quizData[currentQuestion];

    qBox.innerText = data.q;
    oBox.innerHTML = '';
    data.a.forEach((opt, index) => {
        oBox.innerHTML += `<button class="btn-action" onclick="checkAnswer(${index})">${opt}</button>`;
    });
}

function checkAnswer(idx) {
    playSound('click-sound');
    if(idx === quizData[currentQuestion].correct) score++;
    
    currentQuestion++;
    if(currentQuestion < quizData.length) {
        loadQuestion();
    } else {
        showResult();
    }
}

function showResult() {
    document.getElementById('quiz-container').style.display = 'none';
    const res = document.getElementById('result-screen');
    res.style.display = 'block';
    res.innerHTML = `<h2>انتهى الاختبار!</h2><p>درجتك هي: ${score} من ${quizData.length}</p>
                    <button class="btn-action" onclick="location.reload()">إعادة المحاولة</button>`;
}