let timer;
let timeLeft = 5;
console.log("JS Loaded");

const topics = document.querySelectorAll(".topics");
console.log(topics);

let questions = [];
let currentIndex = 0;
let score = 0;
let selectedCategory = null; // ⭐ NEW


topics.forEach(topic => {
    topic.addEventListener("click", () => {

        console.log("Selected");

        // highlight selected topic (optional nice UX)
        topics.forEach(t => t.classList.remove("active"));
        topic.classList.add("active");

        selectedCategory = topic.getAttribute("data-id");
    });
});


document.querySelector(".clickbutton").addEventListener("click", async () => {

    if (!selectedCategory) {
        alert("Please select a topic first!");
        return;
    }

    document.querySelector(".clickbutton").style.display = "none";

    document.querySelector(".topic-container").style.display = "none";

    document.querySelector(".quiz-container").style.display = "block";

    const url = `https://opentdb.com/api.php?amount=5&category=${selectedCategory}&type=multiple`;

    try {
        const res = await fetch(url);
        const data = await res.json();

        questions = data.results;
        currentIndex = 0;
        score = 0;

        showQuestion();

    } catch (err) {
        alert("Failed to load questions");
    }
});

document.getElementById("backBtn").addEventListener("click", () => {

    document.querySelector(".topic-container").style.display = "block";

    document.querySelector(".quiz-container").style.display = "none";

    document.querySelector(".clickbutton").style.display = "block";

    questions = [];
    currentIndex = 0;
    score = 0;

    document.getElementById("questionText").innerHTML = "";

    document.getElementById("options").innerHTML = "";

    clearInterval(timer);
});


function startTimer() {
    timeLeft = 10;
    document.getElementById("timer").innerText = "Time Left: " + timeLeft;

    timer = setInterval(() => {
        timeLeft--;

        const timerEl = document.getElementById("timer");

        if (timeLeft <= 2) {
            timerEl.style.color = "red";
        } else {
            timerEl.style.color = "white";
        }

        timerEl.innerText = "Time Left: " + timeLeft;

        if (timeLeft === 0) {
            clearInterval(timer);
            const allBtns = document.querySelectorAll(".option-btn");
            allBtns.forEach(b => b.disabled = true);
            nextQuestion();
        }
    }, 1000);
}

function showQuestion() {

    clearInterval(timer); 
    startTimer();         
    
    if (!questions || questions.length === 0) 
        {
        console.log("No questions received");
        return;
    }

    const q = questions[currentIndex];

    document.getElementById("questionText").innerHTML = q.question;

    const optionsDiv = document.getElementById("options");
    optionsDiv.innerHTML = "";

    let options = [...q.incorrect_answers, q.correct_answer];

    options.sort(() => Math.random() - 0.5);

    options.forEach(opt => {
        const btn = document.createElement("button");
        btn.innerHTML = opt;
        btn.classList.add("option-btn");

        btn.addEventListener("click", () => {
            clearInterval(timer);

            const allBtns = document.querySelectorAll(".option-btn");
            allBtns.forEach(b => b.disabled = true);

            if (opt === q.correct_answer) 
            {
                btn.style.backgroundColor = "green";
                score++;
            } 
            else 
            {
                btn.style.backgroundColor = "red";

                allBtns.forEach(b => {
                    if (b.innerHTML === q.correct_answer) {
                        b.style.backgroundColor = "green";
                    }
                });
            }

            setTimeout(() => {
                currentIndex++;

                if (currentIndex < questions.length) 
                {
                    showQuestion();
                } 
                else 
                {
                    showResult();
                }
            }, 2000);
        });

        optionsDiv.appendChild(btn);
    });
}


function showResult() {

    let message = "";

    if (score === questions.length) 
        message =  '<i class="fa-solid fa-trophy" style="color: gold;"></i>   Excellent';

    else if (score >= 3) 
        message = '<i class="fa-solid fa-thumbs-up" style="color: gold;"></i>   Good Job';
    
    else 
        message = '<i class="fa-solid fa-dumbbell" style="color: gold;"></i>   Keep Practicing';

    document.querySelector(".quiz-container").innerHTML = `
        <h2 style="color:white;"> <i class="fa-solid fa-circle-check" style="color: gold;"></i>   Quiz Completed</h2>

        <h1 style="font-size:40px; color:white;">
            ${score} / ${questions.length}
        </h1>

        <h3 style="color:white;">${message}</h3>

        <button onclick="location.reload()" class="option-btn">
            Play Again
        </button>
    `;
}