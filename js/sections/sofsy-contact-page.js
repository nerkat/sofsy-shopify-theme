function setActiveFromUrl() {

    var hash = window.location.hash.replace('#', '');
    var select = document.querySelector('select#topic');
    const order = document.querySelector('#ContactForm-order-number');

    if (!select || !order) return;

    select.selectedIndex = 0;
    for (var i = 0; i < select.options.length; i++) {
        if (select.options[i].value == hash) {
            select.selectedIndex = i;
            break;
        }
    }

    const productSelect = document.querySelector('[data-all-products-input]');
    if (hash == 'careers') {
        productSelect.classList.add('hidden');
        order.setAttribute('placeholder', 'Subject')
        order.nextElementSibling.textContent = 'Subject'
    } else {
        productSelect.classList.remove('hidden');
        order.setAttribute('placeholder', 'Order Number')
        order.nextElementSibling.textContent = 'Order Number'
    }
}

// run the function on page load
document.addEventListener("DOMContentLoaded", function () {

    initFileUpload();

    setActiveFromUrl();

    var savedFormHeight = localStorage.getItem('formHeight');
    if (savedFormHeight) {
        const contactForm = document.querySelector('#ContactForm');
        if (contactForm) {
            contactForm.style.height = savedFormHeight + 'px';
        }
    }
});

function initFileUpload() {
    const attachmentsButton = document.querySelector('.attachments-button');
    const submitButton = document.querySelector('[js-contact-btn]');
    const attachmentInput = document.getElementById('contact-attachments');
    const fileInput = document.getElementById('fileInput');

    attachmentsButton.addEventListener('click', function (e) {
        e.preventDefault();
        // click fileInput
        fileInput.click();

    });


    // register to 'change' event on file input
    fileInput.addEventListener('change', function () {
        const file = fileInput.files[0];
        if (file.size > 10 * 1024 * 1024) { // Check if the file size is more than 5MB
            alert("File size should not exceed 10MB."); // Inform the user
            fileInput.value = ''; // Reset the file input
            return; // Stop further processing
        } else {
        }
    });


    // register to 'ext-fileUpload-start' event
    document.addEventListener('ext-fileUpload-start', function (event) {
        // show loading spinner
        attachmentsButton.classList.add('loading');
        // disable submit button
        submitButton.disabled = true;
    });

    // register to 'ext-fileUploaded' event
    document.addEventListener('ext-fileUploaded', function (event) {
        // update the attachment input value
        attachmentInput.value = event.detail;
        // hide loading spinner
        attachmentsButton.classList.remove('loading');
        // enable submit button
        submitButton.disabled = false;

    });
}

// run the function on hash change
window.addEventListener('popstate', function (event) {
    setActiveFromUrl();
});


// for all textareas, update character count on keyup
document.querySelectorAll('[data-character-limit]').forEach(function (select) {
    select.addEventListener('keyup', function (event) {
        const charactersLimit = event.target.getAttribute('data-character-limit');
        event.target.parentElement.querySelector('.characters-count .characters').innerHTML = charactersLimit - event.target.value.length;
    });
});

document.querySelectorAll('.customer_order').forEach(function (orderNumber) {
    orderNumber.addEventListener('click', function (event) {
        const savedOrderNumberTextLength = event.target.textContent.length;
        const orderNumberInput = document.querySelector('.order-number-field input');
        const charactersLimit = orderNumberInput.getAttribute('data-character-limit');

        orderNumberInput.parentElement.querySelector('.characters-count .characters').innerHTML = charactersLimit - savedOrderNumberTextLength;
    });
});
const topicInput = document.querySelector('#topic');

const emailInput = document.querySelector('#ContactForm-email');

function toggleAdditionalTopicFields() {
    const orderNumberInput = document.querySelector('.order-number-field');
    const productSelect = document.querySelector('[data-all-products-input]');
    const customSubjectLine = document.querySelector('.subject-line-field');

    productSelect.classList.add('hidden');
    customSubjectLine.classList.add('hidden');
    orderNumberInput.classList.add('hidden');

    switch (topicInput.value) {
        case 'order status':
            orderNumberInput.classList.remove('hidden');
            break;
        case 'sizing':
        case 'product':
        case 'ordering and shipping':
            productSelect.classList.remove('hidden');
            break;
        case 'feedback':
            customSubjectLine.classList.remove('hidden');
            break;
    }
}

document.addEventListener("DOMContentLoaded", function () {
    toggleAdditionalTopicFields();
});

toggleAdditionalTopicFields();

emailInput.addEventListener('keydown', enableAttachmentsButton);

topicInput.addEventListener('change', toggleAdditionalTopicFields);

function enableAttachmentsButton(e) {
    const attachmentsButton = document.querySelector('.attachments-button');
    if (e.target.validity.valid) {
        attachmentsButton.disabled = false;
    }
    else {
        attachmentsButton.disabled = true;
    }
}

const contactForm = document.querySelector('#ContactForm');
if (contactForm) {
    contactForm.addEventListener('submit', function (event) {
        localStorage.setItem('formHeight', this.offsetHeight);
    });
}
