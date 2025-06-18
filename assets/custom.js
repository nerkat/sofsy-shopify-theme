
$(document).ready(function(){
  if ("virtualKeyboard" in navigator) {
    navigator.virtualKeyboard.overlaysContent = false;
  }
  setTimeout(function() {
    document.querySelector('.halo-popup').classList.add('init');
  }, 1000)

  $('[data-open-popup]').on('click',function(event){
    let popup = $(this).attr('data-popup-target');
    $("html").addClass('overflow-hidden');
    $('.halo-popup['+ popup +']')?.addClass('is-show');
    
    setTimeout(function() {
      const searchInput = document.querySelector('.countrySwitcher__wrapperSearch__input');
      if (searchInput) {
        searchInput.focus();
      }
    }, 200);
  });


  $('.halo-popup-close').on('click',function(){
    $("html").removeClass('overflow-hidden');
    document.body.style.height = "auto";
    document.body.style.maxHeight = "unset"
    $(this).closest('.halo-popup')?.removeClass('is-show');
  });

  $(".countryListWrap .disclosure__item>a.link").on('click',function(){
    let val = $(this).attr('data-value');
    $(".sofsy-footer-localisation #FooterCountryList .link[data-value='"+ val +"']")[0]?.click();
  });

  $('.countrySwitcher__wrapperSearch__input').on('keyup', function() {
    var search_val = $(this).val().toLowerCase();
    if(search_val == '') {
      $('.disclosure__item').each(function() {
        $(this).show()
      })
      $('.halo-popup-content ul').addClass('-nofilter');
    } else {
      $('.halo-popup-content ul').removeClass('-nofilter');
      $('.disclosure__item').each(function() {
        if($(this).find('.link').text().toLowerCase().indexOf(search_val) != -1) {
          $(this).show()
        } else {
          $(this).hide()
        }
      })
    }
  })

});