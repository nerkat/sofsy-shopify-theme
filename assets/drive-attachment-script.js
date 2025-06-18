var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
const url = "https://us-central1-sofsy-skin-picker-custom-app.cloudfunctions.net/app/upload";
document.addEventListener("DOMContentLoaded", function() {
  document.getElementById("fileInput").addEventListener("change", function() {
    document.getElementById("uploadButton").click();
  });
  document.getElementById("fileUploadForm-app-ext").addEventListener("submit", function(event) {
    event.preventDefault();
    var fileInput = document.getElementById("fileInput").files[0];
    var emailInput = document.getElementById("ContactForm-email").value;
    if (fileInput && emailInput) {
      uploadFile(fileInput, emailInput);
    } else {
      document.getElementById("responseMessage").innerHTML = "Please select a file.";
    }
  });
});
function uploadFile(file, email) {
  var event = new CustomEvent("ext-fileUpload-start", {});
  document.dispatchEvent(event);
  var secretKey = "YOUR_SECRET_KEY";
  var timestamp = Math.floor(Date.now() / 1e3);
  createHmacSignatureFromFile(file, secretKey, timestamp).then(function(signature) {
    const headers = {
      "x-timestamp": timestamp,
      "x-signature": signature
    };
    var formData = new FormData();
    formData.append("file", file);
    formData.append("email", email);
    fetch(url, {
      method: "POST",
      body: formData,
      headers
    }).then(function(response) {
      return response.json();
    }).then(function(data2) {
      var event2 = new CustomEvent("ext-fileUploaded", { detail: data2.webViewLink });
      document.dispatchEvent(event2);
      document.getElementById("responseMessage").innerHTML = data2.message + ": " + data2.webViewLink;
    }).catch(function(error) {
      var event2 = new CustomEvent("ext-fileUploaded-fail", { detail: data.error });
      document.dispatchEvent(event2);
      console.error("Error:", error);
    });
  });
}
__name(uploadFile, "uploadFile");
function createHmacSignatureFromFile(file, secretKey, timestamp) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = function(event) {
      const fileContent = event.target.result.split(",")[1];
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
__name(createHmacSignatureFromFile, "createHmacSignatureFromFile");
//# sourceMappingURL=drive-attachment-script.js.map
