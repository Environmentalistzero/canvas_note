/**
 * Simple XSS Protection / Sanitization
 */
export const sanitizeContent = (text) => {
    if (typeof text !== 'string') return text;
    // Basic escaping of HTML tags to prevent injection if rendered directly
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
};

/**
 * Validates if a string is a valid URL
 */
export const isValidUrl = (string) => {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
};

/**
 * Handles image file to Base64 conversion
 */
export const handleImageUpload = (file) => {
    return new Promise((resolve, reject) => {
        if (!file.type.startsWith('image/')) {
            reject(new Error('Dosya bir resim olmalıdır.'));
            return;
        }

        // Max 2MB limit for local storage performance
        if (file.size > 2 * 1024 * 1024) {
            reject(new Error('Dosya boyutu 2MB\'dan küçük olmalıdır.'));
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = (e) => reject(e);
        reader.readAsDataURL(file);
    });
};
