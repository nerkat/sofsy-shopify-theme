// after page finished loading - remove the class 'pre-load' from the body tag
document.addEventListener('DOMContentLoaded', () => {
    document.body.classList.remove('pre-load');
});
