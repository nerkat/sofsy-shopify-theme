const cookies_bar = document.querySelector('.cookies-bar-container')
const cookies_popup = document.querySelector('.cookies-popup-container')
const cookiesSettingsSaved = window.sessionStorage.getItem('cookiesSettingsSaved')

function openCookiesBar() {
    cookies_bar.classList.toggle('active')
}

function closeCookiesBar() {
    cookies_bar.classList.remove('active')
    cookies_popup.classList.remove('active')
    window.sessionStorage.setItem('cookiesSettingsSaved', true)
}

function openCookiesPopup() {
    cookies_popup.classList.add('active')
}

function closeCookiesPopup() {
    cookies_popup.classList.remove('active')
}

if(!cookiesSettingsSaved) {    
    setTimeout(() => {
        openCookiesBar()
    }, 3000)
}