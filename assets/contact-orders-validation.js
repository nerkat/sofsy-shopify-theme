
document.addEventListener('DOMContentLoaded', function() {
    const ordersInput = document.querySelector('#ContactForm-orderName')
    const allOrdersContainer = document.querySelector('.customer_orders')
    const allOrders = document.querySelectorAll('.customer_order')

    function toggleOrders(value) {
      for(const order of allOrders) {
        let orderTitle = order.dataset.title
        if(orderTitle.includes(value)) {
          order.classList.remove('hidden')
          allOrdersContainer.classList.remove('hidden');
        } else {
          order.classList.add('hidden')
          allOrdersContainer.classList.add('hidden')
        }
      }
    }

    ordersInput.addEventListener('input', function(e) {
      if(e.target.value.length > 0) {
        setTimeout(toggleOrders(e.target.value), 100)
      } else {
        allOrdersContainer.classList.add('hidden')
      }
    })

    allOrders.forEach(order => {
      order.addEventListener('click', (e) => {
        ordersInput.value = order.dataset.title
        allOrdersContainer.classList.add('hidden')
      })
    })
  })