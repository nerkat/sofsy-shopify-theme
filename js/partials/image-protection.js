function disableRightClick() {
    const allImages = document.querySelectorAll('img');
    const productMediaToggle = document.querySelector('.product__media-toggle');
    const fullAreaLink = document.querySelectorAll('.fullAreaLink');

    allImages.forEach((item)=>{
        item.oncontextmenu = (e)=>{
            e.preventDefault();
        };
    });

    if (productMediaToggle != null) {
        productMediaToggle.oncontextmenu = (e)=>{
            e.preventDefault();
        };
    }

    fullAreaLink.forEach((item)=>{
        item.oncontextmenu = (e)=>{
            e.preventDefault();
        };
    });
}

disableRightClick();
