// ==========================================
// GET HTML ELEMENTS
// ==========================================

const timerDisplay = document.getElementById("timer");
const modeDisplay = document.getElementById("mode");

// WORK INPUTS
const workHours = document.getElementById("workHours");
const workMinutes = document.getElementById("workMinutes");
const workSeconds = document.getElementById("workSeconds");

// REST INPUTS
const restHours = document.getElementById("restHours");
const restMinutes = document.getElementById("restMinutes");
const restSeconds = document.getElementById("restSeconds");

// BUTTONS
const startButton = document.getElementById("startBtn");
const stopButton = document.getElementById("stopBtn");
const resetButton = document.getElementById("resetBtn");

// POPUP
const popupOverlay = document.getElementById("popupOverlay");
const closePopupButton = document.getElementById("closePopup");

const popupIcon = document.getElementById("popupIcon");
const popupTitle = document.getElementById("popupTitle");
const popupMessage = document.getElementById("popupMessage");
const popupQuote = document.getElementById("popupQuote");


// ==========================================
// TIMER VARIABLES
// ==========================================

let timeLeft = 0;

let timerInterval = null;

let currentMode = "work";

let isAlarmPlaying = false;

// This prevents an alarm callback from
// starting another interval after Reset/Stop.
let timerStopped = false;


// ==========================================
// AUDIO VARIABLES
// ==========================================

let audioContext = null;

let alarmOscillator = null;

let alarmGain = null;

let alarmTimeout = null;


// ==========================================
// AUDIO CONTEXT
// ==========================================

function getAudioContext() {

    if (!audioContext) {

        audioContext = new (
            window.AudioContext ||
            window.webkitAudioContext
        )();
    }

    if (audioContext.state === "suspended") {

        audioContext.resume();
    }

    return audioContext;
}


// ==========================================
// BUTTON SOUND
// ==========================================

function playButtonSound() {

    const audio = getAudioContext();

    const oscillator =
        audio.createOscillator();

    const gain =
        audio.createGain();

    oscillator.type = "sine";

    oscillator.frequency.value = 450;

    // Button sound
    gain.gain.setValueAtTime(
        0.22,
        audio.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audio.currentTime + 0.15
    );

    oscillator.connect(gain);

    gain.connect(audio.destination);

    oscillator.start();

    oscillator.stop(
        audio.currentTime + 0.15
    );
}


// ==========================================
// ALARM SOUND
// ==========================================

function playAlarm(callback) {

    const audio = getAudioContext();

    stopAlarm();

    isAlarmPlaying = true;

    alarmOscillator =
        audio.createOscillator();

    alarmGain =
        audio.createGain();

    alarmOscillator.type = "square";

    alarmOscillator.frequency.value = 850;

    // Slightly lower alarm volume
    alarmGain.gain.setValueAtTime(
        0.15,
        audio.currentTime
    );

    alarmOscillator.connect(alarmGain);

    alarmGain.connect(audio.destination);

    alarmOscillator.start();

    // Alarm lasts 1 second
    alarmOscillator.stop(
        audio.currentTime + 1
    );

    alarmTimeout = setTimeout(
        function () {

            alarmOscillator = null;

            alarmGain = null;

            alarmTimeout = null;

            isAlarmPlaying = false;

            // Only continue if timer wasn't stopped/reset
            if (!timerStopped && callback) {

                callback();
            }

        },
        1000
    );
}


// ==========================================
// STOP ALARM
// ==========================================

function stopAlarm() {

    if (alarmOscillator) {

        try {

            alarmOscillator.stop();

        } catch (error) {

            // Already stopped
        }

        alarmOscillator = null;
    }

    if (alarmTimeout !== null) {

        clearTimeout(alarmTimeout);

        alarmTimeout = null;
    }

    isAlarmPlaying = false;
}


// ==========================================
// GET WORK TIME
// ==========================================

function getWorkTime() {

    const hours =
        Number(workHours.value) || 0;

    const minutes =
        Number(workMinutes.value) || 0;

    const seconds =
        Number(workSeconds.value) || 0;

    return (
        hours * 3600 +
        minutes * 60 +
        seconds
    );
}


// ==========================================
// GET REST TIME
// ==========================================

function getRestTime() {

    const hours =
        Number(restHours.value) || 0;

    const minutes =
        Number(restMinutes.value) || 0;

    const seconds =
        Number(restSeconds.value) || 0;

    return (
        hours * 3600 +
        minutes * 60 +
        seconds
    );
}


// ==========================================
// NOTIFICATION PERMISSION
// ==========================================

async function requestNotificationPermission() {

    if (!("Notification" in window)) {

        return;
    }

    if (Notification.permission === "default") {

        try {

            await Notification.requestPermission();

        } catch (error) {

            console.log(
                "Notification permission error:",
                error
            );
        }
    }
}


// ==========================================
// SIMPLE SYSTEM NOTIFICATION
// ==========================================

function sendSystemNotification(title) {

    if (!("Notification" in window)) {

        return;
    }

    if (Notification.permission !== "granted") {

        return;
    }

    try {

        const notification =
            new Notification(
                title,
                {
                    tag: "interval-timer",

                    requireInteraction: true
                }
            );

        notification.onclick =
            function () {

                window.focus();

                notification.close();
            };

    } catch (error) {

        console.log(
            "Notification error:",
            error
        );
    }
}


// ==========================================
// REST CUSTOM POPUP
// ==========================================

function showRestPopup() {

    popupIcon.textContent = "🌿";

    popupTitle.textContent =
        "Aqsa, it's time to rest! 💜";

    popupMessage.textContent =
        "You did your work. Now give your brain and body a proper little break. Breathe, stretch, drink some water, and enjoy your rest.";

    popupQuote.textContent =
        "Rest is not wasted time. Your brain needs breaks to recharge, recover, and come back stronger.";

    popupOverlay.classList.add("show");
}


// ==========================================
// WORK CUSTOM POPUP
// ==========================================

function showWorkPopup() {

    popupIcon.textContent = "✨";

    popupTitle.textContent =
        "Aqsa, it's time to work! 🩵";

    popupMessage.textContent =
        "Your break is over. Take a deep breath, get comfortable, and let's make this next work session count!";

    popupQuote.textContent =
        "You don't have to do everything at once. Just focus on the next small step.";

    popupOverlay.classList.add("show");
}


// ==========================================
// CLOSE POPUP
// ==========================================

function closePopup() {

    popupOverlay.classList.remove("show");
}


closePopupButton.addEventListener(
    "click",
    function () {

        playButtonSound();

        closePopup();
    }
);


// ==========================================
// CLICK OUTSIDE POPUP
// ==========================================

popupOverlay.addEventListener(
    "click",
    function (event) {

        if (event.target === popupOverlay) {

            closePopup();
        }
    }
);


// ==========================================
// UPDATE TIMER DISPLAY
// ==========================================

function updateTimer() {

    const hours =
        Math.floor(timeLeft / 3600);

    const minutes =
        Math.floor(
            (timeLeft % 3600) / 60
        );

    const seconds =
        timeLeft % 60;

    timerDisplay.textContent =
        String(hours).padStart(2, "0") +
        ":" +
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0");
}


// ==========================================
// START COUNTDOWN
// ==========================================

function startCountdown() {

    if (timeLeft <= 0) {

        return;
    }

    updateTimer();

    timerInterval = setInterval(
        countdown,
        1000
    );
}


// ==========================================
// COUNTDOWN
// ==========================================

function countdown() {

    timeLeft--;

    updateTimer();

    if (timeLeft > 0) {

        return;
    }


    // Timer reached zero
    clearInterval(timerInterval);

    timerInterval = null;


    // ======================================
    // WORK → REST
    // ======================================

    if (currentMode === "work") {

        currentMode = "rest";

        modeDisplay.textContent =
            "Time to Rest 🌿";

        timeLeft = getRestTime();


        // Custom popup
        showRestPopup();


        // Simple system notification
        sendSystemNotification(
            "Time to rest."
        );


        // Alarm
        playAlarm(
            function () {

                if (timerStopped) {

                    return;
                }

                if (timeLeft <= 0) {

                    modeDisplay.textContent =
                        "Set a rest time";

                    return;
                }

                startCountdown();
            }
        );
    }


    // ======================================
    // REST → WORK
    // ======================================

    else {

        currentMode = "work";

        modeDisplay.textContent =
            "Time to Work ✨";

        timeLeft = getWorkTime();


        // Custom popup
        showWorkPopup();


        // Simple system notification
        sendSystemNotification(
            "Time to work."
        );


        // Alarm
        playAlarm(
            function () {

                if (timerStopped) {

                    return;
                }

                if (timeLeft <= 0) {

                    modeDisplay.textContent =
                        "Set a work time";

                    return;
                }

                startCountdown();
            }
        );
    }
}


// ==========================================
// START BUTTON
// ==========================================

startButton.addEventListener(
    "click",
    async function () {

        playButtonSound();

        // Timer is allowed to continue
        timerStopped = false;

        // Request notification permission
        await requestNotificationPermission();


        // Don't start another timer
        if (timerInterval !== null) {

            return;
        }


        // Don't start while alarm is playing
        if (isAlarmPlaying) {

            return;
        }


        // If timer is at zero,
        // start Work.
        if (timeLeft === 0) {

            timeLeft = getWorkTime();

            currentMode = "work";

            modeDisplay.textContent =
                "Work";
        }


        // No time entered
        if (timeLeft <= 0) {

            modeDisplay.textContent =
                "Please set a time first";

            return;
        }


        startCountdown();
    }
);


// ==========================================
// STOP BUTTON
// ==========================================
// STOP = PAUSE
// It does NOT reset the timer.

stopButton.addEventListener(
    "click",
    function () {

        playButtonSound();

        // Tell alarm callback not to
        // start another interval
        timerStopped = true;

        // Stop countdown
        clearInterval(timerInterval);

        timerInterval = null;

        // Stop alarm
        stopAlarm();

        // Close popup
        closePopup();

        modeDisplay.textContent =
            "Paused";
    }
);


// ==========================================
// RESET BUTTON
// ==========================================
// RESET = FULL RESET
// ==========================================

resetButton.addEventListener(
    "click",
    function () {

        playButtonSound();

        // Prevent any alarm callback
        // from restarting the timer
        timerStopped = true;

        // Stop countdown
        clearInterval(timerInterval);

        timerInterval = null;

        // Stop alarm
        stopAlarm();

        // Close popup
        closePopup();

        // Reset everything
        timeLeft = 0;

        currentMode = "work";

        timerDisplay.textContent =
            "00:00:00";

        modeDisplay.textContent =
            "Ready";
    }
);