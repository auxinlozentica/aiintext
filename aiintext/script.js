const designForm = document.getElementById('design-form');
const promptInput = document.getElementById('prompt-input');
const generateButton = document.getElementById('generate-button');
const viewerContainer = document.getElementById('viewer-container');
const statusText = document.getElementById('status-text');

designForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const prompt = promptInput.value.trim();
    if (!prompt) return;

    generateButton.disabled = true;
    statusText.textContent = 'Contacting AI... This can take a minute or two.';
    statusText.style.display = 'block';
    
    const existingViewer = viewerContainer.querySelector('model-viewer');
    if (existingViewer) existingViewer.remove();

    try {
        const response = await fetch('/.netlify/functions/generate-3d', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt: prompt }),
        });

        // Try to read the response as JSON.
        let data;
        try {
            data = await response.json();
        } catch (jsonError) {
            // This catches the "Unexpected end of JSON input" error specifically.
            throw new Error("The backend sent an empty or invalid response. Check the Netlify function logs.");
        }

        if (!response.ok) {
            // If the response is not successful, use the error message from the JSON.
            throw new Error(data.error || 'An unknown error occurred.');
        }

        const modelUrl = data.modelUrl;

        if (modelUrl) {
            statusText.style.display = 'none';
            const modelViewer = document.createElement('model-viewer');
            modelViewer.src = modelUrl;
            modelViewer.setAttribute('camera-controls', 'true');
            modelViewer.setAttribute('auto-rotate', 'true');
            modelViewer.setAttribute('ar', 'true');
            modelViewer.setAttribute('shadow-intensity', '1');
            viewerContainer.appendChild(modelViewer);
        } else {
            throw new Error('The AI did not return a valid model URL. Please try a different prompt.');
        }

    } catch (error) {
        statusText.textContent = `Error: ${error.message}`;
        statusText.style.display = 'block';
    } finally {
        generateButton.disabled = false;
    }
});
