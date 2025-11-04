const url = 'https://us-central1-sofsy-skin-picker-custom-app.cloudfunctions.net/app/upload'; // firebase

document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('fileInput').addEventListener('change', function() {
        document.getElementById('uploadButton').click();
    });

    document.getElementById('fileUploadForm-app-ext').addEventListener('submit', function(event) {
        event.preventDefault();
        const fileInput = document.getElementById('fileInput').files[0]; // Get the file
        const emailInput = document.getElementById('ContactForm-email').value;
        if (fileInput && emailInput) {
            uploadFile(fileInput, emailInput);
        } else {
            document.getElementById('responseMessage').innerHTML = 'Please select a file.';
        }
    });
});

function uploadFile(file, email) {
    const event = new CustomEvent('ext-fileUpload-start', {});
    document.dispatchEvent(event);

    const secretKey = 'YOUR_SECRET_KEY';
    const timestamp = Math.floor(Date.now() / 1000);

    createHmacSignatureFromFile(file, secretKey, timestamp)
        .then(function(signature) {
            const headers = {
                'x-timestamp': timestamp,
                'x-signature': signature,
            };

            const formData = new FormData();
            formData.append('file', file);
            formData.append('email', email);

            fetch(url, {
                method: 'POST',
                body: formData,
                headers,
            })
                .then(function(response) {
                    return response.json();
                })
                .then(function(data) {
                    // fire custom event with the data.webViewLink
                    const event = new CustomEvent('ext-fileUploaded', {detail: data.webViewLink});
                    document.dispatchEvent(event);
                    document.getElementById('responseMessage').innerHTML = data.message + ': ' + data.webViewLink;
                })
                .catch(function(error) {
                    const event = new CustomEvent('ext-fileUploaded-fail', {detail: data.error});
                    document.dispatchEvent(event);
                    console.error('Error:', error);
                });
        });
}

function createHmacSignatureFromFile(file, secretKey, timestamp) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = function(event) {
            const fileContent = event.target.result.split(',')[1];
            const hmac = CryptoJS.HmacSHA256(timestamp.toString() + fileContent, secretKey);
            const signature = hmac.toString(CryptoJS.enc.Hex);

            resolve(signature);
        };
        reader.onerror = function(event) {
            reject(event.target.error);
        };
        reader.readAsDataURL(file);
    });
}
