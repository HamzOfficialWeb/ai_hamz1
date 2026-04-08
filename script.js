// GANTI DENGAN API KEY KAMU
const API_KEY = "AIzaSyBgIpi3iRAzi6HVgN_I-gDr42sG_y2ANfc"; 

// Gunakan model 1.5-flash (paling cepat dan stabil untuk gratisan)
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;

const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

async function callGemini(prompt) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: prompt }]
                }]
            })
        });

        const data = await response.json();

        // Jika API membalas dengan error (misal: Key salah atau region tak didukung)
        if (data.error) {
            console.error("Detail Error:", data.error);
            return `Aduh Hamz, ada masalah: ${data.error.message}`;
        }

        // Ambil teks dari respon sukses
        if (data.candidates && data.candidates[0].content) {
            return data.candidates[0].content.parts[0].text;
        } else {
            return "Maaf Hamz, responnya kosong. Coba tanya lagi ya.";
        }

    } catch (e) {
        console.error("Gagal Fetch:", e);
        return "Koneksi terputus. Pastikan internet Hamz stabil!";
    }
}

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    // Sembunyikan welcome screen
    const welcome = document.querySelector('.welcome-screen');
    if(welcome) welcome.style.display = 'none';

    // Munculkan chat user
    appendMessage(text, 'user-message');
    userInput.value = '';
    userInput.style.height = 'auto';

    // Indikator loading
    const loadingDiv = appendMessage("Memikirkan jawaban...", 'ai-message');

    const lowerText = text.toLowerCase();

    // Logika Khusus (Hardcoded)
    if (lowerText.includes("siapa yang menciptakan kamu")) {
        updateAiMessage(loadingDiv, "Hamz, dia yang menciptakan ku.");
    } else if (lowerText.includes("siapa pacar si hamz") || lowerText.includes("siapa pacar pencipta kamu")) {
        updateAiMessage(loadingDiv, "Maidah dia pacar nya hamz.");
    } 
    // Logika Gambar (Simulasi Pollinations)
    else if (lowerText.startsWith("bikin gambar") || lowerText.startsWith("buatkan gambar")) {
        const promptImg = text.replace(/^(bikin gambar|buatkan gambar)\s*/i, "");
        const imgUrl = `https://pollinations.ai/p/${encodeURIComponent(promptImg)}?width=1080&height=1080&nologo=true`;
        updateAiMessage(loadingDiv, `Tentu Hamz, ini gambarnya:<br><img src="${imgUrl}" class="generated-img" style="width:100%; border-radius:10px; margin-top:10px;">`);
    }
    // Panggil API Gemini
    else {
        const aiRes = await callGemini(text);
        updateAiMessage(loadingDiv, aiRes);
    }
}

function appendMessage(text, className) {
    const div = document.createElement('div');
    div.className = `message ${className}`;
    div.innerHTML = text; 
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
    return div;
}

function updateAiMessage(div, text) {
    // Gunakan marked jika teks biasa, atau langsung innerHTML jika ada tag <img>
    if (text.includes("<img")) {
        div.innerHTML = text;
    } else {
        div.innerHTML = marked.parse(text);
    }
    chatBox.scrollTop = chatBox.scrollHeight;
}

sendBtn.addEventListener('click', sendMessage);
userInput.addEventListener('keypress', (e) => { 
    if(e.key === 'Enter' && !e.shiftKey) { 
        e.preventDefault(); 
        sendMessage(); 
    } 
});