import {waitForElm} from './waitForElm.js';

const closeButton = document.querySelector('#close-button');
const chatButtons = document.querySelectorAll('[data-gorgias-chat-open]');

function positionCloseButton() {
    const chatWindow = document.querySelector('#chat-window');

    // remove 'closeButton' out of dom flow, place it in the body
    document.body.appendChild(closeButton);
    // get the top position of the chat window
    const chatWindowTop = chatWindow.getBoundingClientRect().top;
    // get the right positon of the chat window
    const chatWindowRight = chatWindow.getBoundingClientRect().left + chatWindow.getBoundingClientRect().width;
    // position the close button
    closeButton.style.top = `${chatWindowTop + 27}px`;
    closeButton.style.left = `${chatWindowRight - 50}px`;
    closeButton.style.display = 'block';
}


function setFont() {
    setTimeout(() => {
        const gorgiasIframe = document.querySelector('#gorgias-chat-container iframe');
        const innerDoc = gorgiasIframe.contentDocument || gorgiasIframe.contentWindow.document;
        const styleElement = innerDoc.createElement('style');
        styleElement.type = 'text/css';
        styleElement.innerHTML = `:not(.fas) { font-family: 'Helvetica Neue', sans-serif !important; }`;
        innerDoc.head.appendChild(styleElement);
        console.log('font set');
    }, 300);
}

function openChat() {
    if (GorgiasChat.isOpen()) {
        GorgiasChat.close();
        closeButton.style.display = 'none';
    } else {
        window.GorgiasChat.open();
        setFont();
        // if on prodcut page (check url for '/products/')
        if (window.location.href.indexOf('/products/') > -1) {
            // get the product name from doc title
            const productName = document.title.split(' | ')[0];
            // set the current input to the product name
            window.GorgiasChat.setCurrentInput(`I'm interested in ${productName}`);
        }

        closeButton.style.display = 'block';
    }
}


chatButtons.forEach((chatButton) => {
    chatButton.addEventListener('click', () => {
        openChat();
    });
});

document.querySelectorAll('a[href="#chatWidget"]').forEach((chatButton) => {
    chatButton.addEventListener('click', (e) => {
        e.preventDefault();
        openChat();
    });
});

document.addEventListener('sectionReloadFinished', () => {
    document.querySelectorAll('a[href="#chatWidget"]').forEach((chatButton) => {
        chatButton.addEventListener('click', (e) => {
            e.preventDefault();
            openChat();
        });
    });

    document.querySelectorAll('.size-chart-buttons [data-gorgias-chat-open]').forEach((chatButton) => {
        chatButton.classList.add('show');

        chatButton.addEventListener('click', () => {
            openChat();
        });
    });

    if (window.GorgiasChat.isOpen()) {
        positionCloseButton();
    }
});

if (closeButton) {
    closeButton.addEventListener('click', () => {
        window.GorgiasChat.close();
        closeButton.style.display = 'none';
    });
}

// wait for the chat window to load, then position the close button
waitForElm('#chat-window').then(() => {
    if (window.GorgiasChat.isOpen()) {
        positionCloseButton();
    }
});

// on window resize, reposition the close button
window.addEventListener('resize', () => {
    if (window.GorgiasChat.isOpen()) {
        positionCloseButton();
    }
});

window.addEventListener('gorgias-widget-loaded', function() {
    // set all chat buttons to display block
    chatButtons.forEach((chatButton) => {
        chatButton.classList.add('show');
    });
});
