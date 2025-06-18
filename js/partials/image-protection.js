function disableRightClick() {
    let allImages = document.querySelectorAll('img')
    let productMediaToggle = document.querySelector('.product__media-toggle')
    let fullAreaLink = document.querySelectorAll('.fullAreaLink')

    allImages.forEach((item)=>{
        item.oncontextmenu = (e)=>{
            e.preventDefault()
        }
    })

    if(productMediaToggle != null) {
        productMediaToggle.oncontextmenu = (e)=>{
            e.preventDefault()
        }
    }
    
    fullAreaLink.forEach((item)=>{
        item.oncontextmenu = (e)=>{
            e.preventDefault()
        }
    })
}

disableRightClick();