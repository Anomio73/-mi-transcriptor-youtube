document.addEventListener('DOMContentLoaded', () => {
    const urlInput = document.getElementById('youtube-url');
    const transcribeBtn = document.getElementById('transcribe-btn');
    const resultSection = document.getElementById('result-section');
    const transcriptText = document.getElementById('transcript-text');
    const loader = document.getElementById('loader');
    const errorMsg = document.getElementById('error-msg');
    const videoLang = document.getElementById('video-lang');
    const wordCount = document.getElementById('word-count');
    const copyBtn = document.getElementById('copy-btn');

    const showLoader = (show) => {
        if (show) {
            loader.classList.remove('hidden');
            resultSection.classList.add('hidden');
            errorMsg.classList.add('hidden');
            transcribeBtn.disabled = true;
        } else {
            loader.classList.add('hidden');
            transcribeBtn.disabled = false;
        }
    };

    const showError = (msg) => {
        errorMsg.textContent = msg;
        errorMsg.classList.remove('hidden');
    };

    const handleTranscribe = async () => {
        const url = urlInput.value.trim();
        
        if (!url) {
            showError('Por favor, ingresa una URL de YouTube.');
            return;
        }

        showLoader(true);

        try {
            const response = await fetch('/transcribe', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ url }),
            });

            const data = await response.json();

            if (response.ok) {
                transcriptText.textContent = data.transcript;
                videoLang.textContent = `Idioma: ${data.language}`;
                
                const words = data.transcript.trim().split(/\s+/).length;
                wordCount.textContent = `${words} palabras`;
                
                resultSection.classList.remove('hidden');
                
                // Auto-scroll to results
                resultSection.scrollIntoView({ behavior: 'smooth' });
            } else {
                showError(data.error || 'Ocurrió un error al transcribir el video.');
            }
        } catch (error) {
            showError('Error de conexión con el servidor.');
            console.error(error);
        } finally {
            showLoader(false);
        }
    };

    transcribeBtn.addEventListener('click', handleTranscribe);

    urlInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleTranscribe();
        }
    });

    copyBtn.addEventListener('click', () => {
        const text = transcriptText.textContent;
        navigator.clipboard.writeText(text).then(() => {
            const originalText = copyBtn.textContent;
            copyBtn.textContent = '¡Copiado!';
            copyBtn.classList.add('active');
            
            setTimeout(() => {
                copyBtn.textContent = originalText;
                copyBtn.classList.remove('active');
            }, 2000);
        });
    });
});
