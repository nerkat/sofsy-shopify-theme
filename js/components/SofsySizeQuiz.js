/* eslint-disable max-len */
/* eslint-disable require-jsdoc */

class SofsySizeQuiz {
    constructor() {
        this.initAll();
    }

    initAll() {
        this.sofsySizeQuizElm = [...document.querySelectorAll('.sofsy-size-quiz')];
        this.sofsySizeQuizElm.forEach((el) => this.init(el));
    }

    init(containerEl) {
        
        const sizeQuiz = () => {

            let data = sizeChartDataWomen;
    

            const sizeQuizButton = document.querySelector('.sofsy-size-quiz__button');
            const sizeQuizResult = document.getElementById('sofsy-size-quiz-result');

            sizeQuizButton.addEventListener('click', event => {
                event.preventDefault();
                calculateRecommendation();
            });

            const changeGender = () => {
                const genderOptions = document.querySelectorAll('[data-quiz-gender]');
    
                genderOptions.forEach((item, index) => {
                    item.addEventListener('click', event => {
                        event.preventDefault();
    
                        const thisGender = event.target.dataset.quizGender;
    
                        toggleGender(thisGender);
                        
                    });
                });
    
                const toggleGender = (gender) => {
                    if (gender !== 'men') {
                        data = sizeChartDataWomen
                    } else {
                        data = sizeChartDataMen
                    }

                };
            };

            const calculateRecommendation = (units) => {

                const inputHeightElm = document.getElementById('sofsy-size-quiz-height');
                const inputWeightElm = document.getElementById('sofsy-size-quiz-weight');

                const inputHeight = inputHeightElm.value;
                const inputWeight = inputWeightElm.value;

                const resultWeight = data.find(({ weight_metric }) => weight_metric >= inputWeight );
                const resultHeight = data.find(({ height_metric }) => height_metric >= inputHeight );

                if (resultWeight !== undefined && resultHeight !== undefined) {
                    if (resultWeight.size === resultHeight.size) {
                        sizeQuizResult.innerHTML = 'Your recommended size is ' + resultWeight.size;
                    } else {
                        sizeQuizResult.innerHTML = 'Your recommended size based on weight is ' + resultWeight.size + ' and ' + resultHeight.size + ' based on your height';
                    }
                } else {
                    if (resultWeight !== undefined) {
                        sizeQuizResult.innerHTML = 'Your recommended size based on your weight ' + resultWeight.size;
                    } else if (resultHeight !== undefined) {
                        sizeQuizResult.innerHTML = 'Your recommended size based on your height ' + resultHeight.size;
                    } else {
                        sizeQuizResult.innerHTML = 'Unfortunately, we have found no matches for you, please refer to our sizing table or contact concierge for guidance';
                    }
                }
            };

            changeGender();
        }

        sizeQuiz();
        
    }
}

const sofsySizeQuiz = new SofsySizeQuiz();

export default sofsySizeQuiz;