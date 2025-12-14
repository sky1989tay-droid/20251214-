document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const imageUpload = document.getElementById('imageUpload');
    const fileNameDisplay = document.getElementById('fileName');
    const captionHeightInput = document.getElementById('captionHeight');
    const fontSizeInput = document.getElementById('fontSize');
    const fontFamilyInput = document.getElementById('fontFamily');
    const fontColorInput = document.getElementById('fontColor');
    const outlineColorInput = document.getElementById('outlineColor');
    const captionTextInput = document.getElementById('captionText');
    const generateBtn = document.getElementById('generateBtn');
    const saveBtn = document.getElementById('saveBtn');
    const canvas = document.getElementById('canvas');
    const ctx = canvas.getContext('2d');
    const placeholderText = document.getElementById('placeholderText');

    // State
    let currentImage = null;

    // Constants
    const PADDING_X = 16;
    const PADDING_Y = 12;
    const SPLIT_GAP = 2; // Gap between lines
    const BG_COLOR = 'rgba(0, 0, 0, 0.6)';

    // Event Listeners
    imageUpload.addEventListener('change', handleImageUpload);
    generateBtn.addEventListener('click', draw);
    saveBtn.addEventListener('click', saveImage);

    // Real-time updates for settings if image exists
    const inputs = [captionHeightInput, fontSizeInput, fontFamilyInput, fontColorInput, outlineColorInput, captionTextInput];
    inputs.forEach(input => {
        input.addEventListener('input', () => {
            if (currentImage) draw();
        });
    });

    function handleImageUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        fileNameDisplay.textContent = file.name;

        const reader = new FileReader();
        reader.onload = function(event) {
            const img = new Image();
            img.onload = function() {
                currentImage = img;
                // Initialize canvas size
                canvas.width = img.width;
                canvas.height = img.height;
                // Initial draw
                draw();
                canvas.style.display = 'block';
                placeholderText.style.display = 'none';
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }

    function draw() {
        if (!currentImage) {
            alert('请先选择一张图片');
            return;
        }

        // 1. Setup Canvas
        canvas.width = currentImage.width;
        canvas.height = currentImage.height;
        
        // 2. Draw Original Image
        ctx.drawImage(currentImage, 0, 0);

        // 3. Get Configuration
        const captionHeight = parseInt(captionHeightInput.value) || 100;
        const fontSize = parseInt(fontSizeInput.value) || 30;
        const fontFamily = fontFamilyInput.value;
        const fontColor = fontColorInput.value;
        const outlineColor = outlineColorInput.value;
        const rawText = captionTextInput.value;

        // 4. Process Text
        // Split by newline, preserve empty lines in the middle, trim trailing newlines?
        // PRD: "Filter trailing extra newlines but retain empty lines"
        let lines = rawText.split('\n');
        while (lines.length > 0 && lines[lines.length - 1].trim() === '') {
            lines.pop();
        }
        if (lines.length === 0) return; // Nothing to draw (or maybe just draw image?)

        // 5. Calculate Layout
        // The caption area is at the bottom.
        // Total height available for strips = captionHeight - (PADDING_Y * 2)
        // We also have gaps between lines.
        // Total gaps height = (lines.length - 1) * SPLIT_GAP
        // Height available for strips = Total Height - Gaps
        // Stripe Height = Height available / lines.length

        const totalContentHeight = captionHeight - (PADDING_Y * 2);
        const totalGapsHeight = Math.max(0, (lines.length - 1) * SPLIT_GAP);
        const availableHeightForStrips = totalContentHeight - totalGapsHeight;
        
        if (availableHeightForStrips <= 0) {
            console.warn('Caption height too small for text');
            return;
        }

        const stripeHeight = Math.floor(availableHeightForStrips / lines.length);
        
        // Start Y position for the caption block
        const startY = canvas.height - captionHeight + PADDING_Y;

        // 6. Draw Strips and Text
        ctx.font = `${fontSize}px ${fontFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = Math.max(2, Math.ceil(fontSize / 10));
        ctx.lineJoin = 'round';

        lines.forEach((line, index) => {
            // Calculate Y position for this strip
            // strip y = startY + index * (stripeHeight + gap)
            const stripY = startY + index * (stripeHeight + SPLIT_GAP);
            
            // Draw Background Strip
            ctx.fillStyle = BG_COLOR;
            // x, y, width, height
            ctx.fillRect(0, stripY, canvas.width, stripeHeight);

            // Draw Text
            // Center of the strip
            const textX = canvas.width / 2;
            const textY = stripY + (stripeHeight / 2);

            if (line.trim() !== '') {
                // Stroke
                ctx.strokeStyle = outlineColor;
                ctx.strokeText(line, textX, textY);
                
                // Fill
                ctx.fillStyle = fontColor;
                ctx.fillText(line, textX, textY);
            }
        });
    }

    function saveImage() {
        if (!currentImage) return;

        // Create a link to download
        const link = document.createElement('a');
        // Get filename
        const originalName = fileNameDisplay.textContent || 'image';
        const namePart = originalName.substring(0, originalName.lastIndexOf('.')) || originalName;
        link.download = `${namePart}_subtitle.png`;
        
        link.href = canvas.toDataURL('image/png');
        link.click();
    }
});
