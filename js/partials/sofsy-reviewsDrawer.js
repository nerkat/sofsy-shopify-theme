const container = document.querySelector('#ReviewsWidget .ElementsWidget__inner');

  function relocateElements () {
    moveHeaderElements();
    moveReviewElements();
  }

  function moveHeaderElements () {
    const widgetHeader = container.querySelector('.ElementsWidget__header');
    const avgRatingElement = widgetHeader.querySelector('.header__inner .header__group .R-TextHeading');
    if (avgRatingElement === null) return
    const avgRating = avgRatingElement.textContent;
    const totalReviewsElement = widgetHeader.querySelector('.R-TextBody');
    const totalReviews = parseInt(totalReviewsElement.textContent.match(/\d+/g));

    avgRatingElement.style.display = 'none';
    const newSpan = document.createElement('span');
    newSpan.classList.add('avg-rating');
    const message = totalReviews > 1 ? 'reviews' : 'review';
    totalReviewsElement.innerText = `${totalReviews} ${message}`;
    newSpan.innerHTML = `<strong>${avgRating} / 5.0</strong>`;
    totalReviewsElement.insertAdjacentElement('afterbegin', newSpan);
  }

  function moveReviewElements () {
    const reviews = container.querySelectorAll('.ElementsWidget__list .R-ContentList-container .R-ContentList .R-ContentList__item');

    reviews.forEach(review => {
      const authorDetailsElement = review.querySelector('.item__meta .c-meta__authorDetails');
      const starsElement = review.querySelector('.item__review .R-RatingStars .R-RatingStars');
      const dateElement = review.querySelector('.item__review .R-flex-row .u-marginBottom--sm.u-flexGrow .R-TextBody');

      authorDetailsElement.insertAdjacentElement('afterbegin', starsElement);
      authorDetailsElement.insertAdjacentElement('beforeend', dateElement);
    });
  }

  if (container) {
    document.addEventListener('DOMContentLoaded', relocateElements);
  }
